import { apiRequest } from './apiClient';

export const planService = {
  async getPlans() {
    return apiRequest('/api/plans');
  },

  async subscribe(payload) {
    return apiRequest('/api/plans/subscribe', {
      method: 'POST',
      body: payload,
    });
  },
};
