/* Touch navigation and phone-sized project explanations. */
(() => {
  const mobile = matchMedia(compactViewportQuery);
  const header = document.querySelector('.site-header');
  const toggle = header.querySelector('.mobile-menu-toggle');
  const nav = header.querySelector('nav');
  const scroller = document.querySelector('.homepage');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const setMenu = (open) => {
    header.classList.toggle('is-menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  };
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (event) => { if (event.target.closest('a')) setMenu(false); });
  document.addEventListener('pointerdown', (event) => { if (!header.contains(event.target)) setMenu(false); });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && header.classList.contains('is-menu-open')) { setMenu(false); toggle.focus({ preventScroll: true }); }
  });
  mobile.addEventListener('change', () => setMenu(false));
  const hint = document.querySelector('.toolkit-explore-note');
  const defaultHint = hint.textContent;
  const diagrams = [...document.querySelectorAll('.lora-network-lines, .navigation-field > svg')].map(svg => ({ svg, original: svg.getAttribute('preserveAspectRatio') }));
  const syncPhoneHints = () => {
    hint.textContent = mobile.matches ? 'Select a tool · Tap the circle for details' : defaultHint;
    diagrams.forEach(({ svg, original }) => {
      if (mobile.matches) svg.setAttribute('preserveAspectRatio', 'none');
      else if (original) svg.setAttribute('preserveAspectRatio', original);
      else svg.removeAttribute('preserveAspectRatio');
    });
  };
  mobile.addEventListener('change', syncPhoneHints);
  syncPhoneHints();
  // Radio signal animations should not keep working offscreen on a phone.
  const animatedDiagrams = [...document.querySelectorAll('svg')]
    .filter(svg => svg.querySelector('animate, animateMotion, animateTransform'));
  const diagramVisibility = new Map();
  const syncDiagramMotion = () => animatedDiagrams.forEach(svg => {
    const pause = reduced.matches || (mobile.matches && (document.hidden || !diagramVisibility.get(svg)));
    if (pause) svg.pauseAnimations?.();
    else svg.unpauseAnimations?.();
  });
  const diagramObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => diagramVisibility.set(entry.target,entry.isIntersecting));
    syncDiagramMotion();
  }, {root:scroller,threshold:0.01});
  animatedDiagrams.forEach(svg => diagramObserver.observe(svg));
  mobile.addEventListener('change',syncDiagramMotion);
  reduced.addEventListener('change',syncDiagramMotion);
  document.addEventListener('visibilitychange',syncDiagramMotion);
  syncDiagramMotion();
  new MutationObserver(() => { if (!document.querySelector('.stage').classList.contains('is-site-ready')) setMenu(false); })
    .observe(document.querySelector('.stage'), { attributes: true, attributeFilter: ['class'] });

  const dialog = document.createElement('dialog');
  dialog.className = 'mobile-project-dialog';
  dialog.setAttribute('aria-labelledby', 'mobile-project-title');
  dialog.innerHTML = '<div class="mobile-project-toolbar"><span class="mobile-project-label"></span><button class="mobile-project-close" type="button" aria-label="Close project explanation">&times;</button></div><div class="mobile-project-content"></div>';
  document.querySelector('.stage').append(dialog);
  let opener;
  let savedTop = 0;
  let closing = false;
  const close = async () => {
    if (!dialog.open || closing) return;
    closing = true;
    if (!reduced.matches) await dialog.animate([{ opacity: 1, transform: 'translateY(0) scale(1)' }, { opacity: 0, transform: 'translateY(12px) scale(.97)' }], { duration: 200, easing: 'ease-in', fill: 'both' }).finished.catch(() => {});
    dialog.close();
  };
  dialog.querySelector('button').addEventListener('click', close);
  mobile.addEventListener('change', () => { if (!mobile.matches) close(); });
  dialog.addEventListener('cancel', (event) => { event.preventDefault(); close(); });
  dialog.addEventListener('click', (event) => {
    const r = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom)) close();
  });
  dialog.addEventListener('close', () => {
    dialog.getAnimations().forEach(animation => animation.cancel());
    scroller.classList.remove('is-mobile-dialog-open');
    opener?.setAttribute('aria-expanded', 'false');
    opener?.focus({ preventScroll: true });
    scroller.scrollTop = savedTop;
    closing = false;
  });
  document.addEventListener('click', (event) => {
    const button = event.target.closest('.project-detail-toggle');
    if (!mobile.matches || !button || button.closest('.project-deck-dialog')) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const source = button.closest('.project-system-shell').querySelector('.project-detail-content');
    const content = dialog.querySelector('.mobile-project-content');
    content.innerHTML = source.innerHTML;
    const kicker = content.querySelector('.project-detail-kicker');
    dialog.querySelector('.mobile-project-label').textContent = kicker?.textContent || 'Project overview';
    kicker?.remove();
    content.querySelector('h4').id = 'mobile-project-title';
    opener = button;
    savedTop = scroller.scrollTop;
    scroller.classList.add('is-mobile-dialog-open');
    opener.setAttribute('aria-expanded', 'true');
    dialog.showModal();
    dialog.scrollTop = 0;
    scroller.scrollTop = savedTop;
    if (!reduced.matches) dialog.animate([{ opacity: 0, transform: 'translateY(12px) scale(.97)' }, { opacity: 1, transform: 'translateY(0) scale(1)' }], { duration: 280, easing: 'cubic-bezier(.22,1,.36,1)' });
  }, true);
})();
