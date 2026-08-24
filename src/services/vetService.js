import { mockVeterinarians, mockDiseasesDB } from '../data/mockData';

export const vetService = {
  checkQualification: (vet, diseaseName) => {
    const disease = mockDiseasesDB.find(
      (d) => d.name.toLowerCase() === (diseaseName || '').toLowerCase()
    );

    if (!disease) {
      return { isQualified: true, reason: 'Standard veterinary qualification applicable.' };
    }

    const reqSpec = disease.requiredSpecialization.toLowerCase();
    const vetSpec = (vet.specialization || '').toLowerCase();

    if (vetSpec.includes(reqSpec) || reqSpec.includes(vetSpec) || vet.qualification.includes('MVSc')) {
      return {
        isQualified: true,
        disease,
        matchedSpecialization: vet.specialization,
        reason: 'You hold the required expertise in Large Animal Medicine / Livestock Diseases.',
      };
    }

    // Check for zoonotic / Rabies high risk
    if (disease.category.includes('Zoonotic')) {
      return {
        isQualified: false,
        disease,
        reason: 'This case requires a State Zoonotic Disease Specialist or MVSc Epidemiologist.',
      };
    }

    return {
      isQualified: true,
      disease,
      matchedSpecialization: vet.specialization,
      reason: 'You are qualified to handle this livestock case.',
    };
  },

  getQualifiedVets: async (diseaseName) => {
    return mockVeterinarians.map((vet) => {
      const check = vetService.checkQualification(vet, diseaseName);
      return {
        ...vet,
        isQualified: check.isQualified,
        matchScore: check.isQualified ? 95 - vet.distanceKm * 2 - vet.activeWorkload * 5 : 40,
      };
    }).sort((a, b) => b.matchScore - a.matchScore);
  },
};
