import { mockFarmers, mockAnimals } from '../data/mockData';

export const farmerService = {
  getFarmers: async () => mockFarmers,
  getFarmerById: async (id) => mockFarmers.find((f) => f.id === id),
  getAnimals: async () => mockAnimals,
  getAnimalById: async (id) => mockAnimals.find((a) => a.id === id || a.tagNumber === id),
};
