(() => {
  const root = document.documentElement;
  const page = location.pathname.endsWith('personal-stats.html') ? 'stats' : 'portfolio';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const incoming = sessionStorage.getItem('portfolio-page-entry') === page
    || (page === 'portfolio' && ['contact','home'].includes(sessionStorage.getItem('portfolio-stats-return')));
  let leaving = false;
  let paletteSource;
  let fallback;
  let savedPalette;
  try { savedPalette = JSON.parse(sessionStorage.getItem('portfolio-shared-palette')); } catch {}
  function getPalette() {
    if (!incoming || !savedPalette || !Number.isFinite(savedPalette.elapsed)) return null;
    return { elapsed: savedPalette.elapsed + Math.max(0, Date.now() - savedPalette.at), rgb: savedPalette.rgb };
  }
  if (incoming && savedPalette?.rgb) root.style.setProperty('--accent', savedPalette.rgb);

  if (incoming) {
    root.classList.add('is-page-entering');
    sessionStorage.removeItem('portfolio-page-entry');
    fallback = setTimeout(() => root.classList.remove('is-page-entering', 'is-page-leaving'), 10000);
  }

  function reveal() {
    clearTimeout(fallback);
    leaving = false;
    root.classList.remove('is-page-entering', 'is-page-leaving');
  }

  window.portfolioPageTransition = { reveal, getPalette, setPaletteSource: source => { paletteSource = source; } };
  document.addEventListener('click', async (event) => {
    const link = event.target.closest('a[data-page-transition]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (leaving) return;
    leaving = true;
    sessionStorage.setItem('portfolio-stats-return', link.dataset.returnSection === 'home' ? 'home' : 'contact');
    sessionStorage.setItem('portfolio-page-entry', link.dataset.pageTransition);
    const palette = paletteSource?.();
    if (palette) sessionStorage.setItem('portfolio-shared-palette', JSON.stringify({ ...palette, at: Date.now() }));
    root.classList.add('is-page-leaving');
    if (!reduced.matches) {
      await new Promise(resolve => setTimeout(resolve, 220));
    }
    if (link.dataset.pageTransition === 'portfolio' && link.dataset.returnSection !== 'home' && history.length > 1 && document.referrer) {
      const previous = new URL(document.referrer);
      if (previous.origin === location.origin && !previous.pathname.endsWith('personal-stats.html')) {
        history.back();
        return;
      }
    }
    location.assign(link.href);
  });

  window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    sessionStorage.removeItem('portfolio-page-entry');
    requestAnimationFrame(() => requestAnimationFrame(reveal));
  });
  if (page === 'stats') {
    document.addEventListener('DOMContentLoaded', () => {
      (document.fonts?.ready || Promise.resolve()).then(() => requestAnimationFrame(reveal));
    }, { once: true });
  }
})();
