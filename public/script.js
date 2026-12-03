import { validateWaitlist } from './validation.js';
import { createLeadSubmission } from './lead-submission.js';
import { DEMO_VALUES } from './mock-api.js';

const menuButton = document.querySelector('.menu-button');
const mobileNav = document.querySelector('.mobile-nav');
function closeMenu() {
  mobileNav.hidden = true;
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Abrir menu');
}
menuButton.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  mobileNav.hidden = isOpen;
  menuButton.setAttribute('aria-expanded', String(!isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Abrir menu' : 'Fechar menu');
});
mobileNav
  .querySelectorAll('a')
  .forEach((link) => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !mobileNav.hidden) {
    closeMenu();
    menuButton.focus();
  }
});

const form = document.querySelector('#waitlist-form');
const status = document.querySelector('#form-status');
const button = document.querySelector('#waitlist-button');
const scenario = document.querySelector('#scenario');
const fixtureButton = document.querySelector('#fill-demo');
const resetButton = document.querySelector('#reset-demo');
const fields = ['name', 'whatsapp', 'email', 'city', 'consent'];
const messages = {
  success:
    'Simulação: cadastro fictício aceito em memória. Nenhuma inscrição real foi realizada.',
  duplicate:
    'Simulação: este cadastro fictício já existe. Reinicie a demonstração para repetir.',
  invalid:
    'Simulação: dados recusados. Use somente os dados fictícios fornecidos e confirme o consentimento.',
  network: 'Simulação: falha de rede. Nada foi enviado; tente novamente.',
  rateLimited:
    'Simulação: limite de tentativas. Aguarde 60 segundos ou reinicie a demonstração.',
  unconfirmed:
    'Simulação: resposta não reconhecida. Nenhum sucesso confirmado.',
};
const { submitLead, reset } = createLeadSubmission({
  onLoading(loading) {
    for (const control of [
      button,
      scenario,
      fixtureButton,
      resetButton,
      ...fields.map((key) => form.elements.namedItem(key)),
    ])
      control.disabled = loading;
    form.setAttribute('aria-busy', String(loading));
    button.textContent = loading ? 'Simulando…' : 'Simular entrada na lista';
    if (loading)
      status.textContent = 'Processando somente na memória desta página.';
  },
});
function showError(key, message = '') {
  form.elements
    .namedItem(key)
    .setAttribute('aria-invalid', String(Boolean(message)));
  document.querySelector('#' + key + '-error').textContent = message;
}
fixtureButton.addEventListener('click', () => {
  for (const key of fields) {
    const input = form.elements.namedItem(key);
    if (key === 'consent') input.checked = false;
    else input.value = DEMO_VALUES[key];
    showError(key);
  }
  status.textContent =
    'Exemplo preenchido. Leia o aviso e confirme o consentimento fictício.';
});
resetButton.addEventListener('click', () => {
  if (!reset()) return;
  form.reset();
  fields.forEach((key) => showError(key));
  status.textContent = 'Estado temporário e limite de tentativas reiniciados.';
});
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (button.disabled) return;
  const values = Object.fromEntries(new FormData(form));
  values.consent = form.elements.namedItem('consent').checked;
  const errors = validateWaitlist(values);
  fields.forEach((key) => showError(key, errors[key]));
  const firstInvalid = fields.find((key) => errors[key]);
  if (firstInvalid) {
    status.textContent = 'Revise os campos indicados. Nenhum dado foi enviado.';
    form.elements.namedItem(firstInvalid).focus();
    return;
  }
  const result = await submitLead(values, scenario.value);
  if (result === 'pending') return;
  status.textContent = messages[result] ?? messages.unconfirmed;
  status.focus();
});
fields.forEach((key) =>
  form.elements.namedItem(key).addEventListener('input', () => {
    showError(key);
    status.textContent = '';
  }),
);
form.noValidate = true;
button.disabled = false;
