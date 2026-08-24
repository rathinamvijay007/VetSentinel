import { prisma } from '../config/database';

export function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth radius in kilometers
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export class NearestVetService {
  public static async findNearestAvailableVet(lat: number, lng: number) {
    const veterinarians = await prisma.veterinarian.findMany({
      where: {
        availabilityStatus: 'AVAILABLE',
      },
      include: {
        user: true,
        assignedCases: {
          where: {
            status: {
              in: ['ASSIGNED', 'ACCEPTED', 'EN_ROUTE', 'ON_SITE', 'TREATMENT'],
            },
          },
        },
      },
    });

    if (veterinarians.length === 0) {
      return null;
    }

    const rankedVets = veterinarians.map((vet) => {
      const distanceKm = calculateDistanceKm(lat, lng, vet.latitude, vet.longitude);
      const activeWorkload = vet.assignedCases.length;
      const estimatedArrivalMinutes = Math.max(8, Math.round(distanceKm * 1.8));

      return {
        vet,
        distanceKm,
        estimatedArrivalMinutes,
        activeWorkload,
        score: distanceKm + activeWorkload * 5,
      };
    });

    rankedVets.sort((a, b) => a.score - b.score);
    return rankedVets[0];
  }
}
