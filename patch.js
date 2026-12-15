window.addEventListener('DOMContentLoaded', () => {
  // 1. Önceki kopya buton çubuğunu kaldır (orijinal butonlar zaten üstte göründü)
  const oldBar = document.getElementById('nuvex-quick-bar');
  if (oldBar) oldBar.remove();

  // 2. Üst çubuktaki orijinal butonların ve EPG kutusunun sıkışmasını önle
  const epgEl = Array.from(document.querySelectorAll('div, span')).find(el => el.textContent.trim().startsWith('EPG:'));
  if (epgEl && epgEl.parentElement) {
    const rightGroup = epgEl.parentElement;
    rightGroup.style.display = 'flex';
    rightGroup.style.alignItems = 'center';
    rightGroup.style.gap = '10px';
    rightGroup.style.position = 'static';
    if (rightGroup.parentElement) {
      rightGroup.parentElement.style.display = 'flex';
      rightGroup.parentElement.style.alignItems = 'center';
      rightGroup.parentElement.style.gap = '12px';
    }
  }

  // 3. Web sürümünde gereksiz olan "Yeni Sürüm Mevcut!" penceresini gizle
  const updateModal = Array.from(document.querySelectorAll('div')).find(el => el.textContent.includes('Yeni Sürüm Mevcut!') && el.querySelector('button'));
  if (updateModal) {
    updateModal.style.display = 'none';
    if (updateModal.parentElement && updateModal.parentElement.className.includes('fixed')) {
      updateModal.parentElement.style.display = 'none';
    }
  }

  // 4. HTTP yayınları otomatik Vercel Proxy üzerinden geçir
  const origFetch = window.fetch;
  window.fetch = function(input, init) {
    if (typeof input === 'string' && input.startsWith('http://')) {
      input = '/api/proxy?url=' + encodeURIComponent(input);
    }
    return origFetch(input, init);
  };
});
