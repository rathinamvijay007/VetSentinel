import { prisma } from '../../config/database';

export class VetService {
  public static async getMyProfile(userId: string) {
    const vet = await prisma.veterinarian.findUnique({
      where: { userId },
      include: {
        user: {
          select: { id: true, email: true, name: true, phone: true, role: true }
        },
        availability: true
      }
    });

    if (!vet) {
      throw { statusCode: 404, message: 'Veterinarian profile not found', code: 'VET_NOT_FOUND' };
    }

    return vet;
  }

  public static async updateMyProfile(userId: string, data: any) {
    const vet = await prisma.veterinarian.findUnique({ where: { userId } });
    if (!vet) {
      throw { statusCode: 404, message: 'Veterinarian profile not found', code: 'VET_NOT_FOUND' };
    }

    const updated = await prisma.veterinarian.update({
      where: { userId },
      data: {
        clinicName: data.clinicName !== undefined ? data.clinicName : vet.clinicName,
        clinicAddress: data.clinicAddress !== undefined ? data.clinicAddress : vet.clinicAddress,
        serviceRadiusKm: data.serviceRadiusKm !== undefined ? Number(data.serviceRadiusKm) : vet.serviceRadiusKm,
        qualification: data.qualification || vet.qualification,
        specialization: data.specialization || vet.specialization,
        experienceYears: data.experienceYears !== undefined ? Number(data.experienceYears) : vet.experienceYears,
      },
      include: { availability: true }
    });

    return updated;
  }

  public static async updateLocation(userId: string, latitude: number, longitude: number) {
    return prisma.veterinarian.update({
      where: { userId },
      data: { latitude, longitude }
    });
  }

  public static async updateStatus(userId: string, availabilityStatus: string) {
    return prisma.veterinarian.update({
      where: { userId },
      data: { availabilityStatus }
    });
  }

  public static async getAvailability(userId: string) {
    const vet = await prisma.veterinarian.findUnique({ where: { userId } });
    if (!vet) throw { statusCode: 404, message: 'Vet profile not found' };

    return prisma.availability.findMany({
      where: { veterinarianId: vet.id }
    });
  }

  public static async updateAvailability(userId: string, availabilityList: any[]) {
    const vet = await prisma.veterinarian.findUnique({ where: { userId } });
    if (!vet) throw { statusCode: 404, message: 'Vet profile not found' };

    await prisma.availability.deleteMany({
      where: { veterinarianId: vet.id }
    });

    const created = await Promise.all(
      availabilityList.map(item =>
        prisma.availability.create({
          data: {
            veterinarianId: vet.id,
            dayOfWeek: item.dayOfWeek || item.day,
            startTime: item.startTime || item.start || '09:00',
            endTime: item.endTime || item.end || '18:00',
            isAvailable: item.isAvailable !== undefined ? item.isAvailable : (item.enabled !== undefined ? item.enabled : true)
          }
        })
      )
    );

    return created;
  }
}
