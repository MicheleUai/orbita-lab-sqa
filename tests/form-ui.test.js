import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import test from 'node:test';
import { validateWaitlist } from '../public/validation.js';
import { createLeadSubmission } from '../public/lead-submission.js';
import { createMockApi, DEMO_VALUES } from '../public/mock-api.js';

// Minimal DOM contract double; real browser layout is verified separately.
async function mount() {
  let focused;
  const nodes = new Map();
  function node(id) {
    if (!nodes.has(id)) {
      const listeners = {};
      const attributes = {};
      nodes.set(id, {
        value: '',
        checked: false,
        disabled: false,
        hidden: true,
        textContent: '',
        addEventListener: (event, fn) => {
          listeners[event] = fn;
        },
        emit: async (event, data = {}) =>
          listeners[event]?.({ preventDefault() {}, ...data }),
        setAttribute: (name, value) => {
          attributes[name] = value;
        },
        getAttribute: (name) => attributes[name],
        focus: () => {
          focused = id;
        },
        querySelectorAll: () => [],
      });
    }
    return nodes.get(id);
  }
  const keys = ['name', 'whatsapp', 'email', 'city', 'consent'];
  const form = node('#waitlist-form');
  form.elements = { namedItem: (key) => node('#' + key) };
  form.reset = () => {
    keys.forEach((key) => {
      node('#' + key).value = '';
      node('#' + key).checked = false;
    });
    node('#scenario').value = 'automatic';
  };
  form.reset();
  const document = {
    querySelector: node,
    addEventListener: node('document').addEventListener,
  };
  const source = (
    await readFile(new URL('../public/script.js', import.meta.url), 'utf8')
  ).replace(/^import .*;\r?\n/gm, '');
  const api = createMockApi({ wait: async () => {} });
  runInNewContext(source, {
    document,
    validateWaitlist,
    DEMO_VALUES,
    createLeadSubmission: (options) =>
      createLeadSubmission({ ...options, api }),
    FormData: class {
      *[Symbol.iterator]() {
        for (const key of keys) yield [key, node('#' + key).value];
      }
    },
  });
  return { node, focus: () => focused, form };
}

test('empty form focuses first invalid input and exposes all errors', async () => {
  const { node, form, focus } = await mount();
  await form.emit('submit');
  assert.equal(focus(), '#name');
  for (const key of ['name', 'whatsapp', 'email', 'city', 'consent']) {
    assert.equal(node('#' + key).getAttribute('aria-invalid'), 'true');
    assert.ok(node('#' + key + '-error').textContent);
  }
});

test('fixture, success, duplicate, reset and every scenario traverse actual controller', async () => {
  const { node, form } = await mount();
  const fill = async () => {
    await node('#fill-demo').emit('click');
    assert.equal(node('#consent').checked, false);
    node('#consent').checked = true;
  };
  await fill();
  await form.emit('submit');
  assert.match(node('#form-status').textContent, /cadastro fictício aceito/);
  await form.emit('submit');
  assert.match(node('#form-status').textContent, /já existe/);
  for (const [scenario, message] of [
    ['invalid', /dados recusados/],
    ['network', /falha de rede/],
    ['rateLimited', /limite de tentativas/],
  ]) {
    await node('#reset-demo').emit('click');
    await fill();
    node('#scenario').value = scenario;
    await form.emit('submit');
    assert.match(node('#form-status').textContent, message);
    assert.equal(node('#waitlist-button').disabled, false);
    assert.equal(form.getAttribute('aria-busy'), 'false');
  }
});

test('menu and Escape maintain accessible expanded state and restore focus', async () => {
  const { node, focus } = await mount();
  await node('.menu-button').emit('click');
  assert.equal(node('.mobile-nav').hidden, false);
  assert.equal(node('.menu-button').getAttribute('aria-expanded'), 'true');
  await node('document').emit('keydown', { key: 'Escape' });
  assert.equal(node('.mobile-nav').hidden, true);
  assert.equal(focus(), '.menu-button');
});
