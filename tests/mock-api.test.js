import assert from 'node:assert/strict';
import test from 'node:test';
import { createMockApi, DEMO_VALUES } from '../public/mock-api.js';

const values = { ...DEMO_VALUES, consent: true };
const create = (options = {}) =>
  createMockApi({ wait: async () => {}, ...options });

test('automatic: creates once and rejects duplicate without storing user data', async () => {
  const api = create();
  assert.deepEqual(await api.register(values), {
    status: 201,
    code: 'SIMULATED_CREATED',
  });
  assert.deepEqual(await api.register(values), {
    status: 409,
    code: 'DUPLICATE',
  });
  assert.equal(api.reset(), true);
  assert.equal((await api.register(values)).status, 201);
});

test('each forced scenario has its own deterministic contract', async () => {
  for (const [scenario, status, code] of [
    ['duplicate', 409, 'DUPLICATE'],
    ['invalid', 422, 'INVALID_DATA'],
    ['rateLimited', 429, 'RATE_LIMITED'],
  ]) {
    const api = create();
    const response = await api.register(values, scenario);
    assert.equal(response.status, status);
    assert.equal(response.code, code);
    assert.equal(
      (await api.register(values)).status,
      201,
      'failure must not register a lead',
    );
  }
  const api = create();
  await assert.rejects(api.register(values, 'network'), TypeError);
  assert.equal((await api.register(values)).status, 201);
});

test('validates independently and rejects non-fixture personal data', async () => {
  for (const input of [
    undefined,
    {},
    { ...values, consent: false },
    { ...values, name: 'Outro Exemplo' },
    { ...values, email: 'outro@example.invalid' },
  ]) {
    assert.equal((await create().register(input)).status, 422);
  }
  assert.equal((await create().register(values, 'unknown')).status, 422);
});

test('real local rate limit includes failures and expires at exact boundary', async () => {
  let clock = 1000;
  const api = create({ now: () => clock });
  for (let i = 0; i < 3; i++)
    assert.equal((await api.register({})).status, 422);
  assert.deepEqual(await api.register(values), {
    status: 429,
    code: 'RATE_LIMITED',
    retryAfter: 60,
  });
  clock += 59999;
  assert.equal((await api.register(values)).retryAfter, 1);
  clock += 1;
  assert.equal((await api.register(values)).status, 201);
});

test('simultaneous requests and reset cannot bypass an in-flight operation', async () => {
  const deferred = Promise.withResolvers();
  const api = create({ wait: () => deferred.promise });
  const input = { ...values };
  const first = api.register(input);
  input.email = 'changed@example.invalid';
  assert.deepEqual(await api.register(values), { status: 409, code: 'BUSY' });
  assert.equal(api.reset(), false);
  deferred.resolve();
  assert.equal(
    (await first).status,
    201,
    'request snapshots values before async delay',
  );
});

test('instances are isolated and reload equivalent starts empty', async () => {
  assert.equal((await create().register(values)).status, 201);
  assert.equal((await create().register(values)).status, 201);
});

test('all scenarios execute with network APIs forbidden', async (context) => {
  const request = context.mock.method(globalThis, 'fetch', () =>
    assert.fail('network forbidden'),
  );
  for (const scenario of [
    'automatic',
    'duplicate',
    'invalid',
    'network',
    'rateLimited',
  ]) {
    try {
      await create().register(values, scenario);
    } catch (error) {
      assert.ok(error instanceof TypeError);
    }
  }
  assert.equal(request.mock.callCount(), 0);
});
