import { mockDiseasesDB } from '../data/mockData';

export const diseaseService = {
  getDiseases: async () => mockDiseasesDB,
  getDiseaseByName: async (name) => mockDiseasesDB.find((d) => d.name.toLowerCase() === name.toLowerCase()),
};
