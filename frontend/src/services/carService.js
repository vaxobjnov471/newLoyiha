import { INITIAL_CARS } from '../data/cars';
import { apiRequest } from './apiClient';
import { STORAGE_KEYS, readStorage, writeStorage } from './storageService';

export const carService = {
  async getAll(params = {}) {
    try {
      const qs = new URLSearchParams();
      Object.entries(params).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== '') {
          qs.set(key, String(val));
        }
      });
      const queryStr = qs.toString();
      const data = await apiRequest(`/api/cars${queryStr ? `?${queryStr}` : ''}`);
      if (Array.isArray(data.cars)) {
        if (!queryStr) {
          writeStorage(STORAGE_KEYS.CARS, data.cars);
        }
        return data.cars;
      }
    } catch {
      // Fallback to cached or initial cars if API is offline
    }
    const cached = readStorage(STORAGE_KEYS.CARS, null);
    return Array.isArray(cached) && cached.length ? cached : INITIAL_CARS;
  },

  async getById(id) {
    try {
      const data = await apiRequest(`/api/cars/${encodeURIComponent(id)}`);
      return data.car || null;
    } catch {
      const cached = readStorage(STORAGE_KEYS.CARS, INITIAL_CARS);
      return cached.find((car) => car.id === id) || null;
    }
  },

  async getBrands() {
    try {
      const data = await apiRequest('/api/brands');
      return Array.isArray(data?.brands) ? data.brands : null;
    } catch {
      return null;
    }
  },

  async uploadImages(files) {
    const formData = new FormData();
    files.forEach((file) => formData.append('images', file));
    const data = await apiRequest('/api/upload', {
      method: 'POST',
      body: formData,
      isFormData: true,
    });
    return data.urls || [];
  },

  async create(payload) {
    const data = await apiRequest('/api/cars', {
      method: 'POST',
      body: payload,
    });
    return data.car;
  },

  async update(id, payload) {
    const data = await apiRequest(`/api/cars/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: payload,
    });
    return data.car;
  },

  async remove(id) {
    return apiRequest(`/api/cars/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  async getFavorites() {
    try {
      const data = await apiRequest('/api/favorites');
      writeStorage(STORAGE_KEYS.FAVORITES, data.carIds || []);
      return data.carIds || [];
    } catch {
      return readStorage(STORAGE_KEYS.FAVORITES, []);
    }
  },

  async addToFavorites(carId) {
    const data = await apiRequest('/api/favorites/add', {
      method: 'POST',
      body: { carId },
    });
    writeStorage(STORAGE_KEYS.FAVORITES, data.carIds || []);
    return data;
  },

  async toggleFavorite(carId) {
    const data = await apiRequest('/api/favorites/toggle', {
      method: 'POST',
      body: { carId },
    });
    writeStorage(STORAGE_KEYS.FAVORITES, data.carIds || []);
    return data;
  },

  async getCart() {
    try {
      const data = await apiRequest('/api/cart');
      writeStorage(STORAGE_KEYS.CART, data.carIds || []);
      return data.carIds || [];
    } catch {
      return readStorage(STORAGE_KEYS.CART, []);
    }
  },

  async addToCart(carId) {
    const data = await apiRequest('/api/cart/add', {
      method: 'POST',
      body: { carId },
    });
    writeStorage(STORAGE_KEYS.CART, data.carIds || []);
    return data;
  },

  async toggleCart(carId) {
    const data = await apiRequest('/api/cart/toggle', {
      method: 'POST',
      body: { carId },
    });
    writeStorage(STORAGE_KEYS.CART, data.carIds || []);
    return data;
  },

  async removeFromCart(carId) {
    const data = await apiRequest(`/api/cart/${encodeURIComponent(carId)}`, {
      method: 'DELETE',
    });
    writeStorage(STORAGE_KEYS.CART, data.carIds || []);
    return data;
  },

  async clearCart() {
    const data = await apiRequest('/api/cart', { method: 'DELETE' });
    writeStorage(STORAGE_KEYS.CART, []);
    return data;
  },

  async checkoutCart(payload) {
    const data = await apiRequest('/api/cart/checkout', {
      method: 'POST',
      body: payload,
    });
    writeStorage(STORAGE_KEYS.CART, []);
    return data;
  },
};
