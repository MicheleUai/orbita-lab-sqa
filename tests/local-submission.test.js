import assert from 'node:assert/strict';
import test from 'node:test';
import { createLeadSubmission } from '../public/lead-submission.js';
import { createMockApi, DEMO_VALUES } from '../public/mock-api.js';

const values = { ...DEMO_VALUES, consent: true };
test('adapter maps every scenario and restores loading', async () => {
  for (const [scenario, expected] of [
    ['automatic', 'success'],
    ['duplicate', 'duplicate'],
    ['invalid', 'invalid'],
    ['network', 'network'],
    ['rateLimited', 'rateLimited'],
  ]) {
    const loading = [];
    const client = createLeadSubmission({
      api: createMockApi({ wait: async () => {} }),
      onLoading: (state) => loading.push(state),
    });
    assert.equal(await client.submitLead(values, scenario), expected);
    assert.deepEqual(loading, [true, false]);
  }
});
test('no success for unexpected or malformed responses', async () => {
  for (const response of [
    undefined,
    null,
    {},
    { status: 200 },
    { status: 201, code: 'OTHER' },
    { status: 409, code: 'OTHER' },
    { status: 500 },
  ]) {
    const client = createLeadSubmission({
      api: { register: async () => response },
    });
    assert.notEqual(await client.submitLead(values), 'success');
  }
});
test('adapter blocks parallel submissions and recovers from failure', async () => {
  const deferred = Promise.withResolvers();
  let calls = 0;
  const client = createLeadSubmission({
    api: {
      register: () =>
        ++calls === 1
          ? deferred.promise
          : { status: 201, code: 'SIMULATED_CREATED' },
      reset: () => true,
    },
  });
  const first = client.submitLead(values);
  assert.equal(await client.submitLead(values), 'pending');
  assert.equal(client.reset(), false);
  deferred.reject(new TypeError('simulated'));
  assert.equal(await first, 'network');
  assert.equal(await client.submitLead(values), 'success');
  assert.equal(calls, 2);
  assert.equal(client.reset(), true);
});
