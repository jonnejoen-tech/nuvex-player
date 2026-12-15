window.pywebview={api:{get_db:async()=>JSON.parse(localStorage.getItem("nv_db")||"{\"profiles\":[],\"active\":null,\"favorites\":[],\"recent\":[],\"settings\":{\"autoPlay\":false,\"hideLogos\":false,\"hideAdult\":true,\"autoUpdate\":false}}"),save_settings:async(s)=>{let d=await pywebview.api.get_db();d.settings=s;localStorage.setItem("nv_db",JSON.stringify(d));return d},add_m3u_url_profile:async(t,u)=>{let d=await pywebview.api.get_db(),id="p_"+Date.now();d.profiles.push({id,title:t||"M3U Liste",type:"url",url:u});d.active=id;localStorage.setItem("nv_db",JSON.stringify(d));return d},add_xtream_profile:async(t,h,u,p)=>{let d=await pywebview.api.get_db(),id="p_"+Date.now(),url=h.replace(/\/+$/,"")+"/get.php?username="+encodeURIComponent(u)+"&password="+encodeURIComponent(p)+"&type=m3u_plus&output=ts";d.profiles.push({id,title:t||"Xtream",type:"xtream",url});d.active=id;localStorage.setItem("nv_db",JSON.stringify(d));return d},load_profile_content:async(pid)=>{let d=await pywebview.api.get_db(),p=d.profiles.find(x=>x.id===pid);if(!p)return[];let r=await fetch("/api/proxy?url="+encodeURIComponent(p.url)),txt=await r.text(),lines=txt.split(/\r?\n/),out=[],cur=null;for(let l of lines){l=l.trim();if(l.startsWith("#EXTINF:")){let nm=l.match(/,(.*)$/),lg=l.match(/tvg-logo="([^"]*)"/i),gr=l.match(/group-title="([^"]*)"/i),title=nm?nm[1].trim():"Kanal",grp=gr?gr[1].trim():"Genel";cur={id:"c_"+out.length,name:title,title,logo:lg?lg[1]:"",group:grp,category:grp,type:"live",url:""}}else if(l&&!l.startsWith("#")&&cur){cur.url=l;out.push(cur);cur=null}}return out},toggle_fav:async(i)=>{let d=await pywebview.api.get_db();d.favorites.push(i);localStorage.setItem("nv_db",JSON.stringify(d));return d},add_recent:async(i)=>{let d=await pywebview.api.get_db();d.recent=[i,...d.recent].slice(0,20);localStorage.setItem("nv_db",JSON.stringify(d));return d}}};window.addEventListener("DOMContentLoaded",()=>{setTimeout(()=>window.dispatchEvent(new Event("pywebviewready")),100);let m=Array.from(document.querySelectorAll("div")).find(e=>e.textContent.includes("Yeni Sürüm Mevcut!")&&e.querySelector("button"));if(m)m.style.display="none";});

window.addEventListener("DOMContentLoaded",()=>{if(!document.getElementById("nv-top-tools")){let bar=document.createElement("div");bar.id="nv-top-tools";bar.style.cssText="position:fixed;top:10px;left:50%;transform:translateX(-50%);z-index:9999;display:flex;align-items:center;gap:8px;background:#0f172a;padding:4px 10px;border-radius:8px;border:1px solid #1e293b;";bar.innerHTML=`<select id="profSelWeb" onchange="if(typeof selectProfile===\"function\")selectProfile(this.value)" style="background:#1e293b;color:#fff;border:1px solid #334155;padding:5px 8px;border-radius:6px;font-size:12px;min-width:140px;"><option value="">Liste Yok</option></select><button onclick="if(typeof openModal===\"function\")openModal();else document.getElementById(\"addModal\").style.display=\"flex\"" style="background:#16a34a;color:#fff;border:none;padding:6px 12px;border-radius:6px;font-size:12px;font-weight:bold;cursor:pointer;">+ Liste Ekle</button><button onclick="if(typeof refreshCurrent===\"function\")refreshCurrent();else location.reload()" title="Yenile" style="background:#1e293b;color:#fff;border:1px solid #334155;padding:5px 9px;border-radius:6px;font-size:12px;cursor:pointer;">🔄</button><button onclick="let sm=document.getElementById(\"settingsModal\")||document.getElementById(\"setModal\");if(sm)sm.style.display=\"flex\";else if(typeof openSettings===\"function\")openSettings()" title="Ayarlar" style="background:#1e293b;color:#fff;border:1px solid #334155;padding:5px 9px;border-radius:6px;font-size:12px;cursor:pointer;">⚙</button>`;document.body.appendChild(bar);setInterval(()=>{let d=JSON.parse(localStorage.getItem("nv_db")||"{\"profiles\":[]}");let s=document.getElementById("profSelWeb");if(s&&d.profiles.length!==s.options.length||(s.options[0]&&s.options[0].value===""&&d.profiles.length>0)){s.innerHTML=d.profiles.length?d.profiles.map(p=>`<option value="${p.id}" ${p.id===d.active?"selected":""}>${p.title}</option>`).join(""):"<option value=\"\">Liste Yok</option>";}},800);}});

window.addEventListener("DOMContentLoaded", () => {
  const old = document.getElementById("nv-top-tools");
  if (old) old.remove();

  const bar = document.createElement("div");
  bar.id = "nv-top-tools";
  bar.style.cssText = "position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:9999;display:flex;align-items:center;gap:10px;";

  const sel = document.createElement("select");
  sel.id = "profSelWeb";
  sel.style.cssText = "background:#1e293b;color:#fff;border:1px solid #334155;height:30px;padding:0 10px;border-radius:8px;font-size:12px;min-width:140px;";
  sel.innerHTML = '<option value="">Liste Yok</option>';
  sel.onchange = () => { if (typeof selectProfile === "function") selectProfile(sel.value); };

  const btnAdd = document.createElement("button");
  btnAdd.textContent = "+ Liste Ekle";
  btnAdd.style.cssText = "background:#16a34a;color:#fff;border:none;font-size:12px;font-weight:bold;cursor:pointer;";
  btnAdd.onclick = () => {
    const m = document.getElementById("addModal");
    if (m) m.style.display = "flex";
    else if (typeof openModal === "function") openModal();
  };

  const btnRef = document.createElement("button");
  btnRef.textContent = "🔄";
  btnRef.style.cssText = "background:#1e293b;color:#fff;border:1px solid #334155;cursor:pointer;";
  btnRef.onclick = () => { if (typeof refreshCurrent === "function") refreshCurrent(); else location.reload(); };

  const btnSet = document.createElement("button");
  btnSet.textContent = "⚙";
  btnSet.style.cssText = "background:#1e293b;color:#fff;border:1px solid #334155;cursor:pointer;";
  btnSet.onclick = () => {
    const sm = document.getElementById("settingsModal") || document.getElementById("setModal");
    if (sm) sm.style.display = "flex";
    else if (typeof openSettings === "function") openSettings();
  };

  bar.append(sel, btnAdd, btnRef, btnSet);
  document.body.appendChild(bar);

  setInterval(() => {
    const d = JSON.parse(localStorage.getItem("nv_db") || '{"profiles":[]}');
    if (d.profiles.length !== sel.options.length || (sel.options[0] && sel.options[0].value === "" && d.profiles.length > 0)) {
      sel.innerHTML = d.profiles.length
        ? d.profiles.map(p => `<option value="${p.id}" ${p.id === d.active ? "selected" : ""}>${p.title}</option>`).join("")
        : '<option value="">Liste Yok</option>';
    }
  }, 600);
});

window.addEventListener("DOMContentLoaded", () => {
  const dictTrToEn = {
    "Canlı TV": "Live TV",
    "Filmler": "Movies",
    "Diziler": "Series",
    "Favoriler": "Favorites",
    "Son İzlenenler": "Recent",
    "Liste Yok": "No Playlist",
    "+ Liste Ekle": "+ Add Playlist",
    "KATEGORİLER": "CATEGORIES",
    "Yayın seçilmedi": "No stream selected",
    "Kaydet": "Record",
    "Tam Ekran": "Fullscreen",
    "Tümü (0)": "All (0)",
    "İçerik bulunamadı": "No content found"
  };

  const dictEnToTr = Object.fromEntries(Object.entries(dictTrToEn).map(([k, v]) => [v, k]));

  function applyLanguage(isEnglish) {
    const map = isEnglish ? dictTrToEn : dictEnToTr;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    let node;
    while ((node = walker.nextNode())) {
      const trimmed = node.nodeValue.trim();
      if (map[trimmed]) {
        node.nodeValue = node.nodeValue.replace(trimmed, map[trimmed]);
      }
    }

    document.querySelectorAll("input[placeholder]").forEach(inp => {
      if (isEnglish && inp.placeholder === "Kanal veya film ara...") inp.placeholder = "Search channel or movie...";
      else if (!isEnglish && inp.placeholder === "Search channel or movie...") inp.placeholder = "Kanal veya film ara...";
    });
  }

  // Sağ üstteki dil butonunu (TR/EN) izle ve sayfadaki tüm metinleri senkronize et
  setInterval(() => {
    const langBtn = Array.from(document.querySelectorAll("button")).find(b => b.textContent.trim().endsWith("EN") || b.textContent.trim().endsWith("TR"));
    if (langBtn) {
      const isEnglish = langBtn.textContent.trim().endsWith("EN");
      if (window._lastLangState !== isEnglish) {
        window._lastLangState = isEnglish;
        applyLanguage(isEnglish);
      }
    }
  }, 300);
});

(function() {
  const trToEn = [
    ["Canlı TV", "Live TV"],
    ["Filmler", "Movies"],
    ["Diziler", "Series"],
    ["Favoriler", "Favorites"],
    ["Son İzlenenler", "Recent"],
    ["Liste Yok", "No Playlist"],
    ["+ Liste Ekle", "+ Add Playlist"],
    ["KATEGORİLER", "CATEGORIES"],
    ["Yayın seçilmedi", "No stream selected"],
    ["Kaydet", "Record"],
    ["Tam Ekran", "Fullscreen"],
    ["Tümü", "All"],
    ["İçerik bulunamadı", "No content found"],
    ["Yeni IPTV Listesi", "New IPTV Playlist"],
    ["Liste Türü", "Playlist Type"],
    ["Liste Adı", "Playlist Name"],
    ["Kaydet ve Listeyi Yükle", "Save & Load Playlist"],
    ["İptal", "Cancel"],
    ["Nuvex Player Ayarları", "Nuvex Player Settings"],
    ["Kapat", "Close"],
    ["Kaydet", "Save"]
  ];

  function translateAll(toEn) {
    const pairs = toEn ? trToEn : trToEn.map(([tr, en]) => [en, tr]);

    // 1. Tüm metin düğümlerini (ikonların yanındaki boşluklu metinler dahil) çevir
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    let node;
    while ((node = walker.nextNode())) {
      let val = node.nodeValue;
      for (const [src, dst] of pairs) {
        if (val.includes(src)) {
          val = val.replace(src, dst);
        }
      }
      if (val !== node.nodeValue) node.nodeValue = val;
    }

    // 2. Select içindeki <option> elemanlarını çevir
    document.querySelectorAll("option").forEach(opt => {
      for (const [src, dst] of pairs) {
        if (opt.textContent.trim() === src) opt.textContent = dst;
      }
    });

    // 3. Input placeholder metinlerini çevir
    document.querySelectorAll("input[placeholder]").forEach(inp => {
      if (toEn && inp.placeholder.includes("Kanal veya film")) inp.placeholder = "Search channel or movie...";
      else if (!toEn && inp.placeholder.includes("Search channel")) inp.placeholder = "Kanal veya film ara...";
    });
  }

  // Dil butonunu sürekli kontrol et ve tüm sayfayı senkronize tut
  setInterval(() => {
    const langBtn = Array.from(document.querySelectorAll("button")).find(b => {
      const t = b.textContent.trim();
      return t.endsWith("EN") || t.endsWith("TR");
    });
    if (langBtn) {
      const isEn = langBtn.textContent.trim().endsWith("EN");
      translateAll(isEn);
    }

    // + Liste Ekle ve Ayarlar butonlarının modal pencereleri her durumda en üstte açmasını garantile
    const topTools = document.getElementById("nv-top-tools");
    if (topTools) {
      const btns = topTools.querySelectorAll("button");
      if (btns[0]) {
        btns[0].onclick = () => {
          const m = document.getElementById("addModal") || Array.from(document.querySelectorAll("div")).find(d => d.textContent.includes("M3U URL") && d.querySelector("input"));
          if (m) {
            m.style.setProperty("display", "flex", "important");
            m.style.setProperty("z-index", "99999", "important");
          }
        };
      }
      if (btns[2]) {
        btns[2].onclick = () => {
          const sm = document.getElementById("settingsModal") || document.getElementById("setModal") || Array.from(document.querySelectorAll("div")).find(d => d.textContent.includes("Otomatik") && d.querySelector("input[type='checkbox']"));
          if (sm) {
            sm.style.setProperty("display", "flex", "important");
            sm.style.setProperty("z-index", "99999", "important");
          }
        };
      }
    }
  }, 400);
})();

(function() {
  // Uzun cümleler önce gelmeli ki "Ayarları Kaydet", "Save Settings" olsun ("Record" ile karışmasın)
  const dict = [
    ["Ayarları Kaydet", "Save Settings"],
    ["Kaydet ve Listeyi Yükle", "Save & Load Playlist"],
    ["KAYITLI IPTV LİSTELERİ", "SAVED IPTV PLAYLISTS"],
    ["YAZILIM GÜNCELLEME (V1.0.0)", "SOFTWARE UPDATE (V1.0.0)"],
    ["Her açılışta güncellemeleri otomatik kontrol et", "Automatically check for updates on startup"],
    ["Güncelleme JSON URL (örn: https://.../version.json)", "Update JSON URL (e.g., https://.../version.json)"],
    ["Denetle", "Check"],
    ["KAYIT (DVR) AYARLARI", "RECORDING (DVR) SETTINGS"],
    ["Varsayılan:", "Default:"],
    ["Seç", "Browse"],
    ["Format: .MP4 (Evrensel & Az Yer)", "Format: .MP4 (Universal & Compact)"],
    ["Süre: Sınırsız (Manuel)", "Duration: Unlimited (Manual)"],
    ["OYNATICI & GİZLİLİK", "PLAYER & PRIVACY"],
    ["Açılışta son izlenen yayını başlat", "Resume last watched stream on startup"],
    ["Kanal logolarını gizle (Daha hızlı liste)", "Hide channel logos (Faster playlist)"],
    ["Yetişkin (+18 / Adult) içerikleri gizle", "Hide adult (+18) content"],
    ["Geçmişi & Önbelleği Temizle", "Clear History & Cache"],
    ["Favorileri Sıfırla", "Reset Favorites"],
    ["Ayarları Record", "Save Settings"],
    ["Favoritesi Sıfırla", "Reset Favorites"],
    ["Canlı TV", "Live TV"],
    ["Filmler", "Movies"],
    ["Diziler", "Series"],
    ["Favoriler", "Favorites"],
    ["Son İzlenenler", "Recent"],
    ["Liste Yok", "No Playlist"],
    ["+ Liste Ekle", "+ Add Playlist"],
    ["KATEGORİLER", "CATEGORIES"],
    ["Yayın seçilmedi", "No stream selected"],
    ["Tam Ekran", "Fullscreen"],
    ["Tümü", "All"],
    ["İçerik bulunamadı", "No content found"],
    ["Yeni IPTV Listesi", "New IPTV Playlist"],
    ["Liste Türü", "Playlist Type"],
    ["Liste Adı", "Playlist Name"],
    ["İptal", "Cancel"],
    ["Nuvex Player Ayarları", "Nuvex Player Settings"],
    ["Kapat", "Close"],
    ["Kaydet", "Record"]
  ];

  function syncLang(toEn) {
    const pairs = toEn ? dict : dict.map(([tr, en]) => [en, tr]);

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    let node;
    while ((node = walker.nextNode())) {
      let val = node.nodeValue;
      for (const [src, dst] of pairs) {
        if (val.includes(src)) {
          val = val.replace(src, dst);
        }
      }
      if (val !== node.nodeValue) node.nodeValue = val;
    }

    document.querySelectorAll("option").forEach(opt => {
      for (const [src, dst] of pairs) {
        if (opt.textContent.includes(src)) {
          opt.textContent = opt.textContent.replace(src, dst);
        }
      }
    });

    document.querySelectorAll("input[placeholder]").forEach(inp => {
      for (const [src, dst] of pairs) {
        if (inp.placeholder.includes(src)) {
          inp.placeholder = inp.placeholder.replace(src, dst);
        }
      }
      if (toEn && inp.placeholder.includes("Kanal veya film")) inp.placeholder = "Search channel or movie...";
      else if (!toEn && inp.placeholder.includes("Search channel")) inp.placeholder = "Kanal veya film ara...";
    });
  }

  setInterval(() => {
    const langBtn = Array.from(document.querySelectorAll("button")).find(b => {
      const t = b.textContent.trim();
      return t.endsWith("EN") || t.endsWith("TR");
    });
    if (langBtn) {
      syncLang(langBtn.textContent.trim().endsWith("EN"));
    }
  }, 350);
})();

(function() {
  const extraPairs = [
    ["Kayıtlı IPTV Listeleri", "Saved IPTV Playlists"],
    ["Yazılım Güncelleme (v1.0.0)", "Software Update (v1.0.0)"],
    ["Yazılım Güncelleme (V1.0.0)", "Software Update (V1.0.0)"],
    ["Kayıt (DVR) Ayarları", "Recording (DVR) Settings"],
    ["Oynatıcı & Gizlilik", "Player & Privacy"],
    ["Xtream Codes Giriş", "Xtream Codes Login"],
    ["M3U URL Bağlantısı", "M3U URL Link"],
    ["Yerel M3U Dosyası", "Local M3U File"],
    ["Sunucu Adresi (Host)", "Server Address (Host)"],
    ["Kullanıcı Adı", "Username"],
    ["Şifre", "Password"],
    ["M3U / M3U8 Bağlantı Adresi", "M3U / M3U8 Stream URL"],
    ["Dosya Seç", "Choose File"]
  ];

  setInterval(() => {
    const langBtn = Array.from(document.querySelectorAll("button")).find(b => {
      const t = b.textContent.trim();
      return t.endsWith("EN") || t.endsWith("TR");
    });
    if (!langBtn) return;
    const toEn = langBtn.textContent.trim().endsWith("EN");
    const pairs = toEn ? extraPairs : extraPairs.map(([tr, en]) => [en, tr]);

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    let node;
    while ((node = walker.nextNode())) {
      let val = node.nodeValue;
      for (const [src, dst] of pairs) {
        if (val.toLowerCase().includes(src.toLowerCase())) {
          val = val.replace(new RegExp(src.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), dst);
        }
      }
      if (val !== node.nodeValue) node.nodeValue = val;
    }

    document.querySelectorAll("option").forEach(opt => {
      for (const [src, dst] of pairs) {
        if (opt.textContent.toLowerCase().includes(src.toLowerCase())) {
          opt.textContent = opt.textContent.replace(new RegExp(src.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), dst);
        }
      }
    });
  }, 400);
})();

(function() {
  const modalPairs = [
    ["+ New IPTV Playlist / Hesabı Ekle", "+ Add New IPTV Playlist / Account"],
    ["+ Yeni IPTV Listesi / Hesabı Ekle", "+ Add New IPTV Playlist / Account"],
    ["Playlist Name (örn: Ev IPTV)", "Playlist Name (e.g., Home IPTV)"],
    ["Liste Adı (örn: Ev IPTV)", "Playlist Name (e.g., Home IPTV)"],
    ["Sunucu URL (örn: http://sunucu.com:8080)", "Server URL (e.g., http://server.com:8080)"],
    ["M3U / M3U8 URL (örn: http://.../liste.m3u)", "M3U / M3U8 URL (e.g., http://.../list.m3u)"],
    ["Kullanıcı Adı", "Username"],
    ["Şifre", "Password"],
    ["M3U / M3U8 Bağlantısı (URL)", "M3U / M3U8 Link (URL)"],
    ["Yerel M3U Dosyası Seç (.m3u / .m3u8)", "Select Local M3U File (.m3u / .m3u8)"]
  ];

  setInterval(() => {
    const langBtn = Array.from(document.querySelectorAll("button")).find(b => {
      const t = b.textContent.trim();
      return t.endsWith("EN") || t.endsWith("TR");
    });
    if (!langBtn) return;
    const toEn = langBtn.textContent.trim().endsWith("EN");
    const pairs = toEn ? modalPairs : modalPairs.map(([tr, en]) => [en, tr]);

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    let node;
    while ((node = walker.nextNode())) {
      let val = node.nodeValue;
      for (const [src, dst] of pairs) {
        if (val.includes(src)) val = val.replace(src, dst);
      }
      if (val !== node.nodeValue) node.nodeValue = val;
    }

    document.querySelectorAll("option").forEach(opt => {
      for (const [src, dst] of pairs) {
        if (opt.textContent.includes(src)) opt.textContent = opt.textContent.replace(src, dst);
      }
    });

    document.querySelectorAll("input[placeholder]").forEach(inp => {
      for (const [src, dst] of pairs) {
        if (inp.placeholder.includes(src)) inp.placeholder = inp.placeholder.replace(src, dst);
      }
    });
  }, 350);
})();
