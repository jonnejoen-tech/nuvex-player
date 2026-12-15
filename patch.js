window.addEventListener('DOMContentLoaded', () => {
  const oldBar = document.getElementById('nuvex-quick-bar');
  if (oldBar) oldBar.remove();

  const bar = document.createElement('div');
  bar.id = 'nuvex-quick-bar';
  bar.style.cssText = 'position:fixed;top:11px;left:430px;z-index:9999;display:flex;align-items:center;gap:8px;';
  bar.innerHTML = `
    <button id="btn-force-add" style="background:#2563eb;color:#fff;border:none;padding:6px 12px;border-radius:6px;font-size:12px;font-weight:bold;cursor:pointer;white-space:nowrap;">+ Liste Ekle</button>
    <button onclick="location.reload()" title="Yenile" style="background:#1e293b;color:#fff;border:1px solid #334155;padding:5px 9px;border-radius:6px;font-size:12px;cursor:pointer;">🔄</button>
    <button id="btn-force-settings" title="Ayarlar" style="background:#1e293b;color:#fff;border:1px solid #334155;padding:5px 9px;border-radius:6px;font-size:12px;cursor:pointer;">⚙</button>
  `;
  document.body.appendChild(bar);

  document.getElementById('btn-force-add').onclick = () => {
    const modal = Array.from(document.querySelectorAll('div')).find(el => el.textContent.includes('Yeni IPTV Listesi'));
    if (modal) modal.style.display = 'flex';
    else if (typeof openAddModal === 'function') openAddModal();
  };

  document.getElementById('btn-force-settings').onclick = () => {
    const modal = Array.from(document.querySelectorAll('div')).find(el => el.textContent.includes('Nuvex Player Ayarları'));
    if (modal) modal.style.display = 'flex';
    else if (typeof openSettingsModal === 'function') openSettingsModal();
  };

  const origFetch = window.fetch;
  window.fetch = function(input, init) {
    if (typeof input === 'string' && input.startsWith('http://')) {
      input = '/api/proxy?url=' + encodeURIComponent(input);
    }
    return origFetch(input, init);
  };
});
