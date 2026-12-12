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

const quoteDialog = document.querySelector('#presupuesto');
const quoteForm = quoteDialog.querySelector('.quote-form');
const quoteTitle = quoteDialog.querySelector('h2');
const quoteSubmit = quoteForm.querySelector('button[type="submit"]');
const quoteStatus = quoteForm.querySelector('.quote-status');

document.querySelectorAll('[data-quote]').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (typeof quoteDialog.showModal !== 'function') return;
    event.preventDefault();
    const service = link.dataset.quote;
    quoteForm.elements.namedItem('Servicio').value = service;
    quoteTitle.textContent = service ? 'Presupuesto de ' + service.toLowerCase() : 'Solicitar presupuesto';
    if (!quoteSubmit.disabled) quoteStatus.textContent = "";
    quoteDialog.showModal();
  });
});

quoteForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (quoteSubmit.disabled) return;

  const fields = new FormData(quoteForm);
  const service = fields.get('Servicio');
  fields.set('_subject', service ? 'Presupuesto de ' + service.toLowerCase() : 'Solicitud de presupuesto · Mennioui');
  quoteSubmit.disabled = true;
  quoteSubmit.textContent = 'Enviando…';
  quoteStatus.textContent = 'Enviando solicitud…';

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(quoteForm.action, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: fields,
      signal: controller.signal,
    });
    const result = await response.json();
    if (!response.ok || result.ok !== true) throw new Error('Submission not confirmed');

    const activeService = quoteForm.elements.namedItem('Servicio').value;
    quoteForm.reset();
    quoteForm.elements.namedItem('Servicio').value = activeService;
    quoteStatus.textContent = 'Solicitud recibida. Nos pondremos en contacto contigo por correo electrónico.';
  } catch {
    quoteStatus.textContent = 'No hemos podido confirmar el envío. Puedes volver a intentarlo o contactar por WhatsApp.';
  } finally {
    clearTimeout(timeout);
    quoteSubmit.disabled = false;
    quoteSubmit.textContent = 'Enviar';
  }
});

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const heroVideo = document.querySelector('.hero-media video');
heroVideo.addEventListener('playing', () => heroVideo.classList.add('is-playing'));
['pause', 'error'].forEach((event) => {
  heroVideo.addEventListener(event, () => heroVideo.classList.remove('is-playing'));
});

function syncHeroMotion() {
  heroVideo.autoplay = !reducedMotion.matches;
  if (reducedMotion.matches) heroVideo.pause();
  else heroVideo.play().catch(() => {});
}

syncHeroMotion();
reducedMotion.addEventListener('change', syncHeroMotion);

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
