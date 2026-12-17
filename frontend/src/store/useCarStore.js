import { create } from 'zustand';
import { INITIAL_CARS } from '../data/cars';
import { carService } from '../services/carService';
import { STORAGE_KEYS, readStorage } from '../services/storageService';

export const useCarStore = create((set, get) => ({
  cars: readStorage(STORAGE_KEYS.CARS, INITIAL_CARS) || INITIAL_CARS,
  cartIds: readStorage(STORAGE_KEYS.CART, []) || [],
  favoriteIds: readStorage(STORAGE_KEYS.FAVORITES, []) || [],
  loading: false,

  initialize: async () => {
    set({ loading: true });
    try {
      const [cars, favoriteIds, cartIds] = await Promise.all([
        carService.getAll(),
        carService.getFavorites(),
        carService.getCart(),
      ]);
      set({ cars, favoriteIds, cartIds, loading: false });
    } catch {
      set({ loading: false });
    }
  },

  refreshCars: async (params = {}) => {
    const cars = await carService.getAll(params);
    set({ cars });
    return cars;
  },

  syncCollections: async () => {
    const [favoriteIds, cartIds] = await Promise.all([
      carService.getFavorites(),
      carService.getCart(),
    ]);
    set({ favoriteIds, cartIds });
  },

  addToFavorites: async (carId) => {
    const prev = get().favoriteIds;
    if (!prev.includes(carId)) {
      set({ favoriteIds: [carId, ...prev] });
    }
    try {
      const data = await carService.addToFavorites(carId);
      if (Array.isArray(data?.carIds)) {
        set({ favoriteIds: data.carIds });
      }
      return data;
    } catch (err) {
      // The backend is the source of truth; roll back the optimistic update.
      set({ favoriteIds: prev });
      throw err;
    }
  },

  toggleFavorite: async (carId) => {
    const prev = get().favoriteIds;
    const optimistic = prev.includes(carId)
      ? prev.filter((id) => id !== carId)
      : [carId, ...prev];
    set({ favoriteIds: optimistic });
    try {
      const data = await carService.toggleFavorite(carId);
      if (Array.isArray(data?.carIds)) {
        set({ favoriteIds: data.carIds });
      }
      return data;
    } catch (err) {
      set({ favoriteIds: prev });
      throw err;
    }
  },

  addToCart: async (carId) => {
    const prev = get().cartIds;
    if (!prev.includes(carId)) {
      set({ cartIds: [carId, ...prev] });
    }
    try {
      const data = await carService.addToCart(carId);
      if (Array.isArray(data?.carIds)) {
        set({ cartIds: data.carIds });
      }
      return data;
    } catch (err) {
      set({ cartIds: prev });
      throw err;
    }
  },

  toggleCart: async (carId) => {
    const prev = get().cartIds;
    const optimistic = prev.includes(carId)
      ? prev.filter((id) => id !== carId)
      : [carId, ...prev];
    set({ cartIds: optimistic });
    try {
      const data = await carService.toggleCart(carId);
      if (Array.isArray(data?.carIds)) {
        set({ cartIds: data.carIds });
      }
      return data;
    } catch (err) {
      set({ cartIds: prev });
      throw err;
    }
  },

  removeFromCart: async (carId) => {
    const prev = get().cartIds;
    set({ cartIds: prev.filter((id) => id !== carId) });
    try {
      const data = await carService.removeFromCart(carId);
      if (Array.isArray(data?.carIds)) {
        set({ cartIds: data.carIds });
      }
    } catch (err) {
      set({ cartIds: prev });
      throw err;
    }
  },

  clearCart: async () => {
    const prev = get().cartIds;
    set({ cartIds: [] });
    try {
      await carService.clearCart();
    } catch (err) {
      set({ cartIds: prev });
      throw err;
    }
  },

  checkoutCart: async (payload) => {
    const data = await carService.checkoutCart(payload);
    set({ cartIds: [] });
    return data;
  },

  createCar: async (payload) => {
    const car = await carService.create(payload);
    set({ cars: [car, ...get().cars] });
    return car;
  },

  deleteCar: async (carId) => {
    await carService.remove(carId);
    set({
      cars: get().cars.filter((c) => c.id !== carId),
      favoriteIds: get().favoriteIds.filter((id) => id !== carId),
      cartIds: get().cartIds.filter((id) => id !== carId),
    });
  },
}));
