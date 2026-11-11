const root = document.documentElement;
const themeButton = document.querySelector('[data-theme-toggle]');
const themeMeta = document.querySelector('meta[name="theme-color"]');
const savedTheme = localStorage.getItem('jj-theme');
const preferredTheme = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';

function setTheme(theme) {
  root.dataset.theme = theme;
  localStorage.setItem('jj-theme', theme);
  themeButton.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`);
  themeMeta.setAttribute('content', theme === 'dark' ? '#0c0b0a' : '#eeeae3');
}

setTheme(savedTheme || preferredTheme);
themeButton.addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));

const header = document.querySelector('[data-header]');
const scrollProgress = document.querySelector('[data-scroll-progress]');
const updateHeader = () => {
  header.classList.toggle('scrolled', window.scrollY > 24);
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? Math.min(window.scrollY / scrollable, 1) : 0;
  scrollProgress.style.transform = `scaleX(${progress})`;
};
updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });

const menuButton = document.querySelector('[data-menu-toggle]');
const mobileMenu = document.querySelector('[data-mobile-menu]');

function closeMenu() {
  mobileMenu.classList.remove('open');
  document.body.classList.remove('menu-open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open menu');
}

menuButton.addEventListener('click', () => {
  const open = !mobileMenu.classList.contains('open');
  mobileMenu.classList.toggle('open', open);
  document.body.classList.toggle('menu-open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
});

mobileMenu.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
window.addEventListener('resize', () => { if (window.innerWidth > 1050) closeMenu(); });

const reveals = document.querySelectorAll('.reveal');
reveals.forEach((element, index) => {
  element.style.setProperty('--reveal-delay', `${Math.min(index % 4, 3) * 55}ms`);
});
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -50px' });
  reveals.forEach(element => observer.observe(element));
} else {
  reveals.forEach(element => element.classList.add('visible'));
}

document.querySelectorAll('details').forEach(details => {
  details.addEventListener('toggle', () => {
    if (!details.open) return;
    document.querySelectorAll('details[open]').forEach(other => {
      if (other !== details) other.open = false;
    });
  });
});

const sectionLinks = document.querySelectorAll('.desktop-nav a, .mobile-menu a');
const sections = document.querySelectorAll('main > section[id]');
if ('IntersectionObserver' in window) {
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      sectionLinks.forEach(link => {
        const active = link.getAttribute('href') === `#${entry.target.id}`;
        link.classList.toggle('active', active);
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-38% 0px -52%', threshold: 0 });
  sections.forEach(section => sectionObserver.observe(section));
}

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const transitionSections = document.querySelectorAll('main > section:not(.hero)');
transitionSections.forEach(section => section.classList.add('section-transition'));
if (!reducedMotion && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('motion-ready');
  const transitionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('section-entered');
      transitionObserver.unobserve(entry.target);
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -8%' });
  transitionSections.forEach(section => transitionObserver.observe(section));
} else {
  transitionSections.forEach(section => section.classList.add('section-entered'));
}

if (!reducedMotion && window.matchMedia('(pointer: fine)').matches) {
  const cursorAura = document.createElement('span');
  cursorAura.className = 'cursor-aura';
  cursorAura.setAttribute('aria-hidden', 'true');
  document.body.append(cursorAura);
  let cursorFrame = 0;
  window.addEventListener('pointermove', event => {
    if (cursorFrame) cancelAnimationFrame(cursorFrame);
    cursorFrame = requestAnimationFrame(() => {
      cursorAura.style.setProperty('--cursor-x', `${event.clientX}px`);
      cursorAura.style.setProperty('--cursor-y', `${event.clientY}px`);
      cursorAura.classList.add('visible');
      cursorFrame = 0;
    });
  }, { passive: true });
  document.documentElement.addEventListener('mouseleave', () => cursorAura.classList.remove('visible'));

  document.querySelectorAll('.project-visual').forEach(visual => {
    visual.addEventListener('pointermove', event => {
      const rect = visual.getBoundingClientRect();
      const localX = event.clientX - rect.left;
      const localY = event.clientY - rect.top;
      const x = (localX / rect.width - 0.5) * 10;
      const y = (localY / rect.height - 0.5) * 10;
      visual.style.setProperty('--image-x', `${x}px`);
      visual.style.setProperty('--image-y', `${y}px`);
    });
    visual.addEventListener('pointerleave', () => {
      visual.style.setProperty('--image-x', '0px');
      visual.style.setProperty('--image-y', '0px');
    });
  });

  document.querySelectorAll('.tool-group, .creative-band, .interest-grid article, .timeline-content, .report-grid section').forEach(card => {
    card.classList.add('spotlight-card');
    const updateSpotlight = event => {
      const rect = card.getBoundingClientRect();
      const localX = event.clientX - rect.left;
      const localY = event.clientY - rect.top;
      const tiltY = ((localX / rect.width) - 0.5) * 1.3;
      const tiltX = -((localY / rect.height) - 0.5) * 1.3;
      card.style.setProperty('--spot-x', `${localX}px`);
      card.style.setProperty('--spot-y', `${localY}px`);
      card.style.setProperty('--tilt-x', `${tiltX}deg`);
      card.style.setProperty('--tilt-y', `${tiltY}deg`);
      card.classList.add('spotlight-active');
    };
    card.addEventListener('pointerenter', updateSpotlight);
    card.addEventListener('pointermove', updateSpotlight);
    card.addEventListener('pointerleave', () => {
      card.classList.remove('spotlight-active');
      card.style.setProperty('--tilt-x', '0deg');
      card.style.setProperty('--tilt-y', '0deg');
    });
  });
}

document.querySelector('[data-contact-form]').addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const subject = `${data.get('reason')} — portfolio enquiry`;
  const body = `Hi Jagadjith,\n\n${data.get('message')}\n\nFrom: ${data.get('name')}\nEmail: ${data.get('email')}`;
  window.location.href = `mailto:jagadjithu@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});

document.querySelector('[data-year]').textContent = new Date().getFullYear();
