window.addEventListener('DOMContentLoaded', () => {
  // 1. Önceki kopya buton çubuğunu kaldır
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

  // 3. Sayfadaki tüm kapsayıcıları tam genişliğe aç ve 3. sütunu (oynatıcıyı) sağa kadar uzat
  const videoEl = document.querySelector('video');
  if (videoEl) {
    let el = videoEl.parentElement;
    while (el && el !== document.body) {
      el.style.maxWidth = 'none';
      if (getComputedStyle(el).display.includes('grid')) {
        el.style.gridTemplateColumns = '220px 300px 1fr';
        el.style.width = '100%';
      } else if (getComputedStyle(el).display.includes('flex') && el.children.length >= 3) {
        el.style.width = '100%';
        const lastChild = el.children[el.children.length - 1];
        lastChild.style.flex = '1 1 auto';
        lastChild.style.width = '100%';
        lastChild.style.maxWidth = 'none';
      } else if (el.parentElement === document.body || el.id === 'app' || el.id === 'root') {
        el.style.width = '100%';
      }
      el = el.parentElement;
    }
    videoEl.style.width = '100%';
  }

  // 4. Web sürümünde gereksiz olan "Yeni Sürüm Mevcut!" penceresini gizle
  const updateModal = Array.from(document.querySelectorAll('div')).find(el => el.textContent.includes('Yeni Sürüm Mevcut!') && el.querySelector('button'));
  if (updateModal) {
    updateModal.style.display = 'none';
    if (updateModal.parentElement && updateModal.parentElement.className.includes('fixed')) {
      updateModal.parentElement.style.display = 'none';
    }
  }

  // 5. HTTP yayınları otomatik Vercel Proxy üzerinden geçir
  const origFetch = window.fetch;
  window.fetch = function(input, init) {
    if (typeof input === 'string' && input.startsWith('http://')) {
      input = '/api/proxy?url=' + encodeURIComponent(input);
    }
    return origFetch(input, init);
  };
});
