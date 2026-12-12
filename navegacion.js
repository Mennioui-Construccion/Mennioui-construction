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
const quoteStatus = quoteForm.querySelector('.quote-status');
const quoteSubmit = quoteForm.querySelector('button[type="submit"]');
const quoteEmail = quoteForm.querySelector('.quote-email');
const quoteRecipient = quoteEmail.href;

quoteEmail.addEventListener('click', () => {
  const fields = new FormData(quoteForm);
  const body = [
    'Nombre: ' + fields.get('Nombre'),
    'Empresa: ' + (fields.get('Empresa') || '—'),
    'Correo electrónico: ' + fields.get('email'),
    '',
    'Solicitud:',
    fields.get('Solicitud'),
  ].join('\r\n');
  quoteEmail.href = quoteRecipient + '?subject=' +
    encodeURIComponent('Solicitud de presupuesto') + '&body=' + encodeURIComponent(body);
});

quoteForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (quoteSubmit.disabled) return;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  quoteSubmit.disabled = true;
  quoteStatus.textContent = 'Enviando solicitud…';

  try {
    const endpoint = new URL(quoteForm.action);
    endpoint.pathname = '/ajax' + endpoint.pathname;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(quoteForm))),
      signal: controller.signal,
    });
    const result = await response.json();
    const accepted = result.success === true || result.success === 'true';
    if (!response.ok || !accepted || /activat|confirm/i.test(String(result.message))) {
      throw new Error('Delivery not confirmed');
    }
    quoteStatus.textContent = 'Solicitud enviada.';
    quoteForm.reset();
  } catch {
    quoteStatus.textContent = 'No hemos podido confirmar el envío. Puedes usar «Enviar por correo» con los datos que ya has escrito.';
  } finally {
    clearTimeout(timeout);
    quoteSubmit.disabled = false;
  }
});
