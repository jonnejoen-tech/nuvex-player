window.addEventListener('DOMContentLoaded', () => {
  // Üst çubuk EPG hizalaması
  const epgEl = Array.from(document.querySelectorAll('div, span')).find(el => el.textContent.trim().startsWith('EPG:'));
  if (epgEl && epgEl.parentElement) {
    epgEl.parentElement.style.display = 'flex';
    epgEl.parentElement.style.alignItems = 'center';
    epgEl.parentElement.style.gap = '10px';
  }

  // Gereksiz masaüstü güncelleme penceresini gizle
  const updateModal = Array.from(document.querySelectorAll('div')).find(el => el.textContent.includes('Yeni Sürüm Mevcut!') && el.querySelector('button'));
  if (updateModal) updateModal.style.display = 'none';

  // HTTP yayınları Vercel Proxy üzerinden geçir
  const origFetch = window.fetch;
  window.fetch = function(input, init) {
    if (typeof input === 'string' && input.startsWith('http://')) {
      input = '/api/proxy?url=' + encodeURIComponent(input);
    }
    return origFetch(input, init);
  };

  // Klavye Kısayolları (Space: Oynat/Duraklat, F: Tam Ekran, M: Sessiz)
  document.addEventListener('keydown', (e) => {
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
    const video = document.querySelector('video');
    if (!video) return;

    if (e.code === 'Space') {
      e.preventDefault();
      video.paused ? video.play() : video.pause();
    } else if (e.key.toLowerCase() === 'f') {
      document.fullscreenElement ? document.exitFullscreen() : video.requestFullscreen().catch(() => {});
    } else if (e.key.toLowerCase() === 'm') {
      video.muted = !video.muted;
    } else if (e.code === 'ArrowUp') {
      e.preventDefault();
      video.volume = Math.min(1, video.volume + 0.1);
    } else if (e.code === 'ArrowDown') {
      e.preventDefault();
      video.volume = Math.max(0, video.volume - 0.1);
    }
  });
});
