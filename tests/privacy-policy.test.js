import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
const landing = await readFile(
  new URL('../public/index.html', import.meta.url),
  'utf8',
);
const policy = await readFile(
  new URL('../public/politica-de-privacidade.html', import.meta.url),
  'utf8',
);
test('consent remains required, associated and initially unchecked', () => {
  const input = landing.match(/<input\b[^>]*id="consent"[^>]*>/)?.[0];
  assert.ok(input);
  assert.match(input, /required/);
  assert.match(input, /aria-labelledby="consent-copy"/);
  assert.doesNotMatch(input, /\schecked(?:\s|=|>)/);
  assert.match(landing, /href="politica-de-privacidade.html"/);
});
test('privacy notice describes fictional data, transient memory and no real contact', () => {
  assert.match(policy, /marca fictícia/);
  assert.match(policy, /Não informe dados pessoais/);
  assert.match(policy, /Recarregar ou reiniciar apaga/);
  assert.match(policy, /não autoriza\s+contato/);
  assert.doesNotMatch(policy, /<script/);
});
