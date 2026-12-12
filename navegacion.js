const menuButton = document.querySelector('.menu-toggle');
const menu = document.querySelector('#menu');

menuButton.hidden = false;

function closeMenu() {
  menuButton.setAttribute('aria-expanded', 'false');
}

menuButton.addEventListener('click', () => {
  const expanded = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!expanded));
});

menu.addEventListener('click', (event) => {
  if (!event.target.closest('a') || menuButton.offsetWidth === 0) return;
  closeMenu();
  const section = document.querySelector(event.target.closest('a').hash);
  section.tabIndex = -1;
  section.focus({ preventScroll: true });
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || menuButton.getAttribute('aria-expanded') !== 'true') return;
  closeMenu();
  menuButton.focus();
});

const quoteTrigger = document.querySelector('#abrir-presupuesto');
const quoteDialog = document.querySelector('#presupuesto');

quoteTrigger.addEventListener('click', (event) => {
  if (typeof quoteDialog.showModal !== 'function') return;
  event.preventDefault();
  quoteDialog.showModal();
});

const quoteForm = quoteDialog.querySelector('.quote-form');
const quoteRecipient = document.querySelector('.contact-link[href^="mailto:"]').pathname;

quoteForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const fields = new FormData(quoteForm);
  const subject = 'Solicitud de presupuesto';
  const body = [
    'Nombre: ' + fields.get('Nombre'),
    'Empresa: ' + (fields.get('Empresa') || '—'),
    'Correo electrónico: ' + fields.get('email'),
    '',
    'Solicitud:',
    fields.get('Solicitud'),
  ].join('\r\n');

  if (event.submitter?.value === 'gmail') {
    const compose = new URL('https://mail.google.com/mail/');
    compose.search = new URLSearchParams({ view: 'cm', fs: '1', to: quoteRecipient, su: subject, body });
    window.location.assign(compose.href);
    return;
  }

  window.location.assign('mailto:' + quoteRecipient + '?subject=' +
    encodeURIComponent(subject) + '&body=' + encodeURIComponent(body));
});

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const heroVideo = document.querySelector('.hero-media video');

heroVideo.addEventListener('playing', () => {
  heroVideo.classList.add('is-playing');
  setTimeout(() => heroVideo.pause(), 4800);
}, { once: true });
heroVideo.addEventListener('error', () => heroVideo.classList.remove('is-playing'));

if (!reducedMotion.matches && !navigator.connection?.saveData) {
  heroVideo.src = heroVideo.dataset.src;
  heroVideo.play().catch(() => {});
}

const shortClips = document.querySelector('.short-clips');
const clips = [...shortClips.querySelectorAll('video')];
const clipsToggle = shortClips.querySelector('button');
let clipsEnabled = !reducedMotion.matches;

function syncClipsToggle() {
  const playing = clips.some((clip) => !clip.paused);
  clipsToggle.setAttribute('aria-label', playing ? 'Pausar vídeos' : 'Reproducir vídeos');
  clipsToggle.firstElementChild.textContent = playing ? 'Ⅱ' : '▶';
}

function playClips() {
  clips.forEach((clip) => {
    if (!clip.getAttribute('src')) clip.src = clip.dataset.src;
    clip.play().catch(syncClipsToggle);
  });
}

clips.forEach((clip) => {
  clip.addEventListener('playing', syncClipsToggle);
  clip.addEventListener('pause', syncClipsToggle);
});

clipsToggle.hidden = false;
clipsToggle.addEventListener('click', () => {
  clipsEnabled = clips.every((clip) => clip.paused);
  if (clipsEnabled) playClips();
  else clips.forEach((clip) => clip.pause());
});

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && clipsEnabled) playClips();
    else clips.forEach((clip) => clip.pause());
  }, { threshold: .15 });
  observer.observe(shortClips);
} else if (clipsEnabled) {
  playClips();
}
