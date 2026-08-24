import { prisma } from '../../config/database';
import { NearestVetService, calculateDistanceKm } from '../../services/nearestVet.service';
import { AIAssessmentService } from '../../services/aiAssessment.service';
import { OutbreakService } from '../../services/outbreak.service';
import { emitEvent } from '../../socket/socket.gateway';

export class EmergencyService {
  public static async createEmergency(data: any) {
    const caseCount = await prisma.emergencyCase.count();
    const caseNumber = `CASE-${1023 + caseCount}`;

    // Perform AI preliminary assessment
    const aiAssessment = await AIAssessmentService.assessCase({
      symptoms: data.symptoms || ['High Fever', 'Skin Nodules'],
      species: data.species || 'Cow',
      description: data.description || 'Reported livestock health distress',
    });

    // Determine nearest available vet if not explicitly specified
    let assignedVetId = data.assignedVeterinarianId;
    let distanceKm = 6.2;
    let etaMinutes = 14;

    if (!assignedVetId) {
      const nearest = await NearestVetService.findNearestAvailableVet(
        data.latitude || 19.9975,
        data.longitude || 73.7898
      );
      if (nearest) {
        assignedVetId = nearest.vet.id;
        distanceKm = nearest.distanceKm;
        etaMinutes = nearest.estimatedArrivalMinutes;
      }
    }

    const emergencyCase = await prisma.emergencyCase.create({
      data: {
        caseNumber,
        farmerId: data.farmerId,
        fieldAgentId: data.fieldAgentId || null,
        livestockId: data.livestockId,
        assignedVeterinarianId: assignedVetId || null,
        priority: data.priority || (aiAssessment.riskLevel as any) || 'HIGH',
        status: 'ASSIGNED',
        description: data.description || 'Emergency livestock triage request',
        latitude: Number(data.latitude || 19.9975),
        longitude: Number(data.longitude || 73.7898),
        distanceKm,
        estimatedArrivalMinutes: etaMinutes,
        aiAssessment: JSON.stringify(aiAssessment),
        aiConfidence: aiAssessment.confidence,
        symptoms: {
          create: (data.symptoms || ['High Fever', 'Skin Nodules']).map((s: string) => ({
            symptomName: s,
            severity: 'MODERATE',
          })),
        },
      },
      include: {
        farmer: true,
        fieldAgent: true,
        livestock: true,
        assignedVeterinarian: { include: { user: true } },
        symptoms: true,
        attachments: true,
      },
    });

    // Check for outbreak clusters
    const farmer = await prisma.farmer.findUnique({ where: { id: data.farmerId } });
    if (farmer) {
      await OutbreakService.checkForOutbreak(
        aiAssessment.suspectedCondition,
        farmer.district,
        emergencyCase.latitude,
        emergencyCase.longitude
      );
    }

    // Emit real-time socket event
    emitEvent('emergency:new', emergencyCase);

    return emergencyCase;
  }

  public static async listEmergencies(query: any) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 20;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (query.priority) where.priority = query.priority;
    if (query.status) where.status = query.status;
    if (query.species) where.livestock = { species: query.species };
    if (query.assignedVeterinarianId) where.assignedVeterinarianId = query.assignedVeterinarianId;

    const [total, data] = await Promise.all([
      prisma.emergencyCase.count({ where }),
      prisma.emergencyCase.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          farmer: true,
          fieldAgent: true,
          livestock: true,
          assignedVeterinarian: { include: { user: true } },
          symptoms: true,
        },
      }),
    ]);

    return { data, page, limit, total };
  }

  public static async getCaseById(idOrCaseNumber: string) {
    const emergency = await prisma.emergencyCase.findFirst({
      where: {
        OR: [{ id: idOrCaseNumber }, { caseNumber: idOrCaseNumber }, { caseNumber: `CASE-${idOrCaseNumber}` }],
      },
      include: {
        farmer: true,
        fieldAgent: true,
        livestock: true,
        assignedVeterinarian: { include: { user: true } },
        symptoms: true,
        attachments: true,
        conversations: {
          include: {
            messages: {
              include: { sender: { select: { id: true, name: true, role: true } } },
              orderBy: { createdAt: 'asc' },
            },
          },
        },
      },
    });

    if (!emergency) {
      throw { statusCode: 404, message: 'Emergency case not found', code: 'CASE_NOT_FOUND' };
    }

    return emergency;
  }

  public static async updateStatus(id: string, status: any, additionalData: any = {}) {
    const dataToUpdate: any = { status, updatedAt: new Date(), ...additionalData };

    if (status === 'ACCEPTED') {
      dataToUpdate.acceptedAt = new Date();
    } else if (status === 'RESOLVED') {
      dataToUpdate.resolvedAt = new Date();
    }

    const updated = await prisma.emergencyCase.update({
      where: { id },
      data: dataToUpdate,
      include: {
        farmer: true,
        livestock: true,
        assignedVeterinarian: { include: { user: true } },
      },
    });

    emitEvent('emergency:updated', updated, `case:${id}`);
    return updated;
  }

  public static async rerouteCase(id: string, targetVetId?: string, notes?: string) {
    let newVetId = targetVetId;
    if (!newVetId) {
      const current = await prisma.emergencyCase.findUnique({ where: { id } });
      if (current) {
        const nextVet = await NearestVetService.findNearestAvailableVet(current.latitude, current.longitude);
        if (nextVet) newVetId = nextVet.vet.id;
      }
    }

    const updated = await prisma.emergencyCase.update({
      where: { id },
      data: {
        assignedVeterinarianId: newVetId || null,
        status: 'RE_ROUTED',
        description: notes ? `Re-routed: ${notes}` : undefined,
      },
      include: { assignedVeterinarian: { include: { user: true } } },
    });

    emitEvent('emergency:rerouted', updated);
    return updated;
  }

  public static async addAttachment(caseId: string, userId: string, file: Express.Multer.File) {
    const attachment = await prisma.attachment.create({
      data: {
        caseId,
        uploadedById: userId,
        fileName: file.originalname,
        fileUrl: `/uploads/${file.filename}`,
        fileType: file.mimetype,
        fileSize: file.size,
      },
    });
    return attachment;
  }
}
