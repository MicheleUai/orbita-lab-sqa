import { validateWaitlist } from './validation.js';

export const DEMO_VALUES = Object.freeze({
  name: 'Pessoa Exemplo',
  whatsapp: '(31) 90000-0000',
  email: 'pessoa@example.invalid',
  city: 'Cidade Exemplo',
  consent: false,
});
export const SCENARIOS = Object.freeze([
  'automatic',
  'duplicate',
  'invalid',
  'network',
  'rateLimited',
]);

// In-process API: no HTTP transport, keys or persistent storage.
export function createMockApi({
  now = () => Date.now(),
  wait = () => new Promise((resolve) => setTimeout(resolve, 300)),
  limit = 3,
  windowMs = 60000,
} = {}) {
  let registered = false;
  let attempts = [];
  let pending = false;
  async function register(values, scenario = 'automatic') {
    if (pending) return { status: 409, code: 'BUSY' };
    const snapshot = { ...values };
    pending = true;
    try {
      const timestamp = now();
      attempts = attempts.filter((time) => timestamp - time < windowMs);
      if (attempts.length >= limit) {
        return {
          status: 429,
          code: 'RATE_LIMITED',
          retryAfter: Math.ceil((windowMs - (timestamp - attempts[0])) / 1000),
        };
      }
      attempts.push(timestamp);
      await wait();
      const errors = validateWaitlist(snapshot);
      const fixtureOnly = ['name', 'whatsapp', 'email', 'city'].every(
        (key) => String(snapshot[key] ?? '').trim() === DEMO_VALUES[key],
      );
      if (
        Object.keys(errors).length ||
        !fixtureOnly ||
        !SCENARIOS.includes(scenario)
      ) {
        return { status: 422, code: 'INVALID_DATA', errors };
      }
      if (scenario === 'network')
        throw new TypeError('Simulated network failure');
      if (scenario === 'invalid') return { status: 422, code: 'INVALID_DATA' };
      if (scenario === 'rateLimited')
        return { status: 429, code: 'RATE_LIMITED', retryAfter: 60 };
      if (registered || scenario === 'duplicate')
        return { status: 409, code: 'DUPLICATE' };
      registered = true;
      return { status: 201, code: 'SIMULATED_CREATED' };
    } finally {
      pending = false;
    }
  }
  function reset() {
    if (pending) return false;
    registered = false;
    attempts = [];
    return true;
  }
  return Object.freeze({ register, reset });
}
