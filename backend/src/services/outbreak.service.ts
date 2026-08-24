import { prisma } from '../config/database';
import { calculateDistanceKm } from './nearestVet.service';

export class OutbreakService {
  public static async checkForOutbreak(disease: string, district: string, lat: number, lng: number) {
    const thresholdCount = 3;
    const radiusKm = 15;

    const recentCases = await prisma.emergencyCase.findMany({
      where: {
        aiAssessment: {
          contains: disease,
        },
        createdAt: {
          gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // Last 7 days
        },
      },
    });

    const nearbyCases = recentCases.filter(c => calculateDistanceKm(lat, lng, c.latitude, c.longitude) <= radiusKm);

    if (nearbyCases.length >= thresholdCount) {
      const existingOutbreak = await prisma.outbreak.findFirst({
        where: {
          disease,
          district,
          status: { in: ['SUSPECTED', 'ACTIVE'] },
        },
      });

      if (existingOutbreak) {
        return prisma.outbreak.update({
          where: { id: existingOutbreak.id },
          data: {
            caseCount: nearbyCases.length,
            severity: nearbyCases.length >= 5 ? 'CRITICAL' : 'HIGH',
            updatedAt: new Date(),
          },
        });
      } else {
        return prisma.outbreak.create({
          data: {
            disease,
            district,
            latitude: lat,
            longitude: lng,
            radiusKm,
            caseCount: nearbyCases.length,
            severity: 'HIGH',
            status: 'SUSPECTED',
          },
        });
      }
    }

    return null;
  }
}
