import { createMockApi } from './mock-api.js';

export function createLeadSubmission({
  api = createMockApi(),
  onLoading = () => {},
} = {}) {
  let loading = false;
  async function submitLead(values, scenario = 'automatic') {
    if (loading) return 'pending';
    loading = true;
    try {
      onLoading(true);
      const response = await api.register(values, scenario);
      if (response.status === 201 && response.code === 'SIMULATED_CREATED')
        return 'success';
      if (response.status === 409 && response.code === 'DUPLICATE')
        return 'duplicate';
      if (response.status === 422 && response.code === 'INVALID_DATA')
        return 'invalid';
      if (response.status === 429 && response.code === 'RATE_LIMITED')
        return 'rateLimited';
      return 'unconfirmed';
    } catch {
      return 'network';
    } finally {
      loading = false;
      onLoading(false);
    }
  }
  return { submitLead, reset: () => !loading && api.reset() };
}
