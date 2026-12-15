window.addEventListener('DOMContentLoaded', () => {
  // Sağ üstteki eksik butonları görünür yap veya ekle
  const header = document.querySelector('header, nav, .top-bar') || document.body;
  if (!document.getElementById('nuvex-quick-bar')) {
    const bar = document.createElement('div');
    bar.id = 'nuvex-quick-bar';
    bar.style.cssText = 'position:fixed;top:12px;right:240px;z-index:9999;display:flex;gap:8px;';
    bar.innerHTML = `
      <button id="btn-force-add" style="background:#2563eb;color:#fff;border:none;padding:6px 12px;border-radius:6px;font-weight:bold;cursor:pointer;">+ Liste Ekle</button>
      <button onclick="location.reload()" style="background:#1e293b;color:#fff;border:1px solid #334155;padding:6px 10px;border-radius:6px;cursor:pointer;">🔄</button>
    `;
    document.body.appendChild(bar);
    document.getElementById('btn-force-add').onclick = () => {
      const modal = Array.from(document.querySelectorAll('div')).find(el => el.textContent.includes('Yeni IPTV Listesi'));
      if (modal) modal.style.display = 'flex';
      else if (typeof openAddModal === 'function') openAddModal();
    };
  }

  // HTTP yayınları otomatik Vercel Proxy üzerinden geçir
  const origFetch = window.fetch;
  window.fetch = function(input, init) {
    if (typeof input === 'string' && input.startsWith('http://')) {
      input = '/api/proxy?url=' + encodeURIComponent(input);
    }
    return origFetch(input, init);
  };
});
