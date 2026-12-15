// 1. PyWebView Masaüstü API'sini Web Tarayıcısı (LocalStorage + Vercel Proxy) İçin Taklit Et
(function() {
  const STORAGE_KEY = 'nuvex_web_db';
  const defaultDb = {
    profiles: [],
    active: null,
    favorites: [],
    recent: [],
    settings: { autoPlay: false, hideLogos: false, hideAdult: true, autoUpdate: false }
  };

  function getDb() {
    try {
      return Object.assign({}, defaultDb, JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'));
    } catch { return defaultDb; }
  }

  function saveDb(db) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    return db;
  }

  // M3U metnini kanal/film/dizi listesine dönüştüren ayrıştırıcı (Parser)
  function parseM3U(text) {
    const lines = text.split(/\r?\n/);
    const items = [];
    let current = null;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (line.startsWith('#EXTINF:')) {
        const nameMatch = line.match(/,(.*)$/);
        const logoMatch = line.match(/tvg-logo="([^"]*)"/i);
        const groupMatch = line.match(/group-title="([^"]*)"/i);
        current = {
          id: 'ch_' + items.length + '_' + Date.now(),
          name: nameMatch ? nameMatch[1].trim() : 'Kanal ' + (items.length + 1),
          logo: logoMatch ? logoMatch[1] : '',
          group: groupMatch ? groupMatch[1] : 'Genel',
          type: 'live',
          url: ''
        };
      } else if (line && !line.startsWith('#') && current) {
        current.url = line;
        const lowerUrl = line.toLowerCase();
        if (lowerUrl.match(/\.(mp4|mkv|avi)$/)) current.type = 'vod';
        items.push(current);
        current = null;
      }
    }
    return items;
  }

  // Eğer masaüstü PyWebView yoksa Web API Köprüsünü devreye al
  if (!window.pywebview) {
    window.pywebview = {
      api: {
        get_db: async () => getDb(),
        save_settings: async (s) => { const d = getDb(); d.settings = s; return saveDb(d); },
        
        add_m3u_url_profile: async (title, url) => {
          const d = getDb();
          const id = 'prof_' + Date.now();
          d.profiles.push({ id, title: title || 'M3U Listem', type: 'm3u_url', url });
          d.active = id;
          return saveDb(d);
        },

        add_xtream_profile: async (title, host, user, pass) => {
          const d = getDb();
          const id = 'prof_' + Date.now();
          const cleanHost = host.replace(/\/+$/, '');
          const url = `${cleanHost}/get.php?username=${encodeURIComponent(user)}&password=${encodeURIComponent(pass)}&type=m3u_plus&output=ts`;
          d.profiles.push({ id, title: title || 'Xtream Hesabım', type: 'xtream', host: cleanHost, user, pass, url });
          d.active = id;
          return saveDb(d);
        },

        add_m3u_file_profile: async (title) => {
          return new Promise((resolve) => {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = '.m3u,.m3u8,.txt';
            input.onchange = (e) => {
              const file = e.target.files[0];
              if (!file) return resolve(getDb());
              const reader = new FileReader();
              reader.onload = (ev) => {
                const d = getDb();
                const id = 'prof_' + Date.now();
                localStorage.setItem('nuvex_raw_' + id, ev.target.result);
                d.profiles.push({ id, title: title || file.name, type: 'm3u_file' });
                d.active = id;
                resolve(saveDb(d));
              };
              reader.readAsText(file);
            };
            input.click();
          });
        },

        delete_profile: async (pid) => {
          const d = getDb();
          d.profiles = d.profiles.filter(p => p.id !== pid);
          if (d.active === pid) d.active = d.profiles[0]?.id || null;
          localStorage.removeItem('nuvex_raw_' + pid);
          return saveDb(d);
        },

        load_profile_content: async (pid, force) => {
          const d = getDb();
          const prof = d.profiles.find(p => p.id === pid);
          if (!prof) return [];

          if (prof.type === 'm3u_file') {
            const raw = localStorage.getItem('nuvex_raw_' + pid) || '';
            return parseM3U(raw);
          }

          try {
            // CORS ve HTTP engellerini aşmak için her zaman Vercel Proxy üzerinden çek
            const fetchUrl = `/api/proxy?url=${encodeURIComponent(prof.url)}`;
            const res = await fetch(fetchUrl);
            if (!res.ok) throw new Error('Liste indirilemedi: ' + res.status);
            const text = await res.text();
            return parseM3U(text);
          } catch (err) {
            alert('Liste yüklenirken hata oluştu: ' + err.message);
            return [];
          }
        },

        toggle_fav: async (item) => {
          const d = getDb();
          const idx = d.favorites.findIndex(f => f.url === item.url);
          if (idx > -1) d.favorites.splice(idx, 1);
          else d.favorites.push(item);
          return saveDb(d);
        },

        add_recent: async (item) => {
          const d = getDb();
          d.recent = [item, ...d.recent.filter(r => r.url !== item.url)].slice(0, 30);
          return saveDb(d);
        }
      }
    };

    // Sayfa yüklendiğinde uygulamanın beklediği 'pywebviewready' olayını tetikle
    window.addEventListener('DOMContentLoaded', () => {
      setTimeout(() => window.dispatchEvent(new Event('pywebviewready')), 100);
    });
  }
})();

// 2. Arayüz İyileştirmeleri, HTTP Video Proxy ve Klavye Kısayolları
window.addEventListener('DOMContentLoaded', () => {
  // EPG Hizalaması
  const epgEl = Array.from(document.querySelectorAll('div, span')).find(el => el.textContent.trim().startsWith('EPG:'));
  if (epgEl && epgEl.parentElement) {
    epgEl.parentElement.style.display = 'flex';
    epgEl.parentElement.style.alignItems = 'center';
    epgEl.parentElement.style.gap = '10px';
  }

  // Gereksiz güncelleme penceresini gizle
  const updateModal = Array.from(document.querySelectorAll('div')).find(el => el.textContent.includes('Yeni Sürüm Mevcut!') && el.querySelector('button'));
  if (updateModal) updateModal.style.display = 'none';

  // HTTP yayınları otomatik Vercel Proxy üzerinden geçir
  const origFetch = window.fetch;
  window.fetch = function(input, init) {
    if (typeof input === 'string' && input.startsWith('http://')) {
      input = '/api/proxy?url=' + encodeURIComponent(input);
    }
    return origFetch(input, init);
  };

  // Video etiketine doğrudan http:// atanırsa proxy'ye yönlendir
  const videoEl = document.getElementById('player') || document.querySelector('video');
  if (videoEl) {
    const observer = new MutationObserver(() => {
      if (videoEl.src && videoEl.src.startsWith('http://')) {
        videoEl.src = '/api/proxy?url=' + encodeURIComponent(videoEl.src);
      }
    });
    observer.observe(videoEl, { attributes: true, attributeFilter: ['src'] });
  }

  // Klavye Kısayolları
  document.addEventListener('keydown', (e) => {
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
    if (!videoEl) return;

    if (e.code === 'Space') {
      e.preventDefault();
      videoEl.paused ? videoEl.play() : videoEl.pause();
    } else if (e.key.toLowerCase() === 'f') {
      document.fullscreenElement ? document.exitFullscreen() : videoEl.requestFullscreen().catch(() => {});
    } else if (e.key.toLowerCase() === 'm') {
      videoEl.muted = !videoEl.muted;
    }
  });
});
