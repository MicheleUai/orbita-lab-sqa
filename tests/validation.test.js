import assert from 'node:assert/strict';
import test from 'node:test';
import { validateWaitlist } from '../public/validation.js';

const valid = {
  name: 'João da Silva',
  whatsapp: '(31) 99999-9999',
  email: 'pessoa@example.com',
  city: 'Belo Horizonte',
  consent: true,
};

test('aceita dados válidos com acentos e celular nacional ou internacional', () => {
  assert.deepEqual(validateWaitlist(valid), {});
  assert.deepEqual(
    validateWaitlist({
      ...valid,
      name: '  Ana D’Ávila  ',
      whatsapp: '+55 31 99999-9999',
    }),
    {},
  );
});
test('rejeita todos os campos vazios e consentimento ausente', () => {
  assert.deepEqual(Object.keys(validateWaitlist({})), [
    'name',
    'whatsapp',
    'email',
    'city',
    'consent',
  ]);
});
test('rejeita nome sem sobrenome, email inválido e cidade vazia', () => {
  for (const [key, value] of [
    ['name', 'João'],
    ['name', '123 456'],
    ['email', 'a@@b.com'],
    ['email', 'a b@c.com'],
    ['city', '  '],
    ['city', '<script>'],
  ]) {
    assert.ok(validateWaitlist({ ...valid, [key]: value })[key]);
  }
});
test('rejeita celulares incompletos, fixos e com letras', () => {
  for (const whatsapp of [
    '999999999',
    '(31) 3333-4444',
    '0031999999999',
    'abc31999999999',
    '+1 212 555 1234',
  ]) {
    assert.ok(validateWaitlist({ ...valid, whatsapp }).whatsapp);
  }
});
test('exige consentimento booleano explícito', () => {
  for (const consent of [false, undefined, 'false', 'on', 1]) {
    assert.ok(validateWaitlist({ ...valid, consent }).consent);
  }
});
test('impõe limites e não modifica o objeto recebido', () => {
  for (const [key, length] of [
    ['name', 121],
    ['whatsapp', 26],
    ['email', 255],
    ['city', 101],
  ]) {
    assert.ok(validateWaitlist({ ...valid, [key]: 'a'.repeat(length) })[key]);
  }
  assert.deepEqual(validateWaitlist(Object.freeze({ ...valid })), {});
});
