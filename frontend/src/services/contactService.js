import { apiRequest } from './apiClient';
import { STORAGE_KEYS, readStorage } from './storageService';

export const contactService = {
  getAll() {
    const messages = readStorage(STORAGE_KEYS.CONTACTS, []);
    return Array.isArray(messages) ? messages : [];
  },

  async submit({ name, email, subject, message }) {
    const data = await apiRequest('/api/contacts', {
      method: 'POST',
      body: { name, email, subject, message },
    });
    return data.message;
  },
};
