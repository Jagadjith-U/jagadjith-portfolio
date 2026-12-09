(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const colours = [[66,174,190],[160,103,61],[70,145,105],[73,105,161]];
  const inheritedPalette = window.portfolioPageTransition?.getPalette();
  const start = performance.now() - (inheritedPalette?.elapsed || 0);
  let timer;
  const update = () => {
    const phase = (performance.now() - start) / 6200;
    const index = Math.floor(phase) % colours.length;
    const t = Math.min(1,Math.max(0,((phase % 1) - .72) / .28));
    const mix = t * t * (3 - 2 * t);
    const next = colours[(index + 1) % colours.length];
    document.documentElement.style.setProperty('--accent',colours[index].map((value,i) => Math.round(value + (next[i] - value) * mix)).join(' '));
  };
  const sync = () => {
    clearInterval(timer);
    if (!document.hidden && !reduced.matches) { update(); timer = setInterval(update,100); }
  };
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',sync);
  sync();
  window.portfolioPageTransition?.setPaletteSource(() => ({
    elapsed: performance.now() - start,
    rgb: document.documentElement.style.getPropertyValue('--accent').trim() || '66 174 190',
  }));
})();
