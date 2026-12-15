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

  // 3. Ana 3 sütunlu yapıyı tespit edip sağ tarafı tamamen video oynatıcıya ver
  const catLabel = Array.from(document.querySelectorAll('*')).find(el => el.textContent.trim() === 'KATEGORİLER');
  if (catLabel) {
    // KATEGORİLER yazısından yukarı çıkarak 3 sütunu yan yana tutan ana kapsayıcıyı bul
    let col1 = catLabel.parentElement;
    while (col1 && col1.parentElement && col1.parentElement.children.length < 3) {
      col1 = col1.parentElement;
    }
    const mainWrapper = col1 ? col1.parentElement : null;
    if (mainWrapper && mainWrapper.children.length >= 3) {
      mainWrapper.style.width = '100%';
      mainWrapper.style.maxWidth = '100%';
      mainWrapper.style.display = 'flex';
      mainWrapper.style.gap = '12px';
      mainWrapper.style.paddingRight = '16px';
      mainWrapper.style.boxSizing = 'border-box';

      // 1. Sütun (Kategoriler) ve 2. Sütun (Kanallar) sabit genişlikte kalsın
      mainWrapper.children[0].style.width = '220px';
      mainWrapper.children[0].style.flexShrink = '0';
      mainWrapper.children[1].style.width = '300px';
      mainWrapper.children[1].style.flexShrink = '0';

      // 3. Sütun (Video Oynatıcı) kalan tüm sağ alanı doldursun
      const playerCol = mainWrapper.children[2];
      playerCol.style.flex = '1';
      playerCol.style.width = 'auto';
      playerCol.style.maxWidth = 'none';
    }
  }

  // Video elementinin kendi genişliğini de %100 yap
  const videoEl = document.querySelector('video');
  if (videoEl) {
    videoEl.style.width = '100%';
    if (videoEl.parentElement) videoEl.parentElement.style.width = '100%';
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
