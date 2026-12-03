export function validateWaitlist(values) {
  const errors = {};
  const name = String(values.name ?? '').trim();
  const whatsapp = String(values.whatsapp ?? '').trim();
  const email = String(values.email ?? '').trim();
  const city = String(values.city ?? '').trim();

  if (
    name.length > 120 ||
    !/^\p{L}[\p{L}\p{M}'’.-]*(?:\s+[\p{L}\p{M}'’.-]+)+$/u.test(name)
  ) {
    errors.name = 'Informe seu nome e sobrenome.';
  }
  const digits = whatsapp.replace(/\D/g, '');
  const national =
    digits.length === 13 && digits.startsWith('55') ? digits.slice(2) : digits;
  if (
    !/^[+\d\s().-]+$/.test(whatsapp) ||
    whatsapp.length > 25 ||
    !/^[1-9]{2}9\d{8}$/.test(national)
  ) {
    errors.whatsapp = 'Informe um celular brasileiro com DDD e 9 dígitos.';
  }
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Informe um e-mail válido, como nome@exemplo.com.';
  }
  if (
    city.length < 2 ||
    city.length > 100 ||
    !/\p{L}/u.test(city) ||
    /[<>\r\n]/.test(city)
  ) {
    errors.city = 'Informe o nome da sua cidade.';
  }
  if (values.consent !== true) {
    errors.consent = 'Marque o consentimento para continuar.';
  }
  return errors;
}
