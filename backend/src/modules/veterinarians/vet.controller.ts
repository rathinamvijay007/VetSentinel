import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../middleware/auth.middleware';
import { VetService } from './vet.service';
import { sendSuccess } from '../../utils/response';

export class VetController {
  public static async getMyProfile(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const result = await VetService.getMyProfile(req.user!.userId);
      return sendSuccess(res, result, 'Veterinarian profile retrieved');
    } catch (error) {
      next(error);
    }
  }

  public static async updateMyProfile(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const result = await VetService.updateMyProfile(req.user!.userId, req.body);
      return sendSuccess(res, result, 'Veterinarian profile updated');
    } catch (error) {
      next(error);
    }
  }

  public static async updateLocation(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { latitude, longitude } = req.body;
      const result = await VetService.updateLocation(req.user!.userId, Number(latitude), Number(longitude));
      return sendSuccess(res, result, 'Location updated successfully');
    } catch (error) {
      next(error);
    }
  }

  public static async updateStatus(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { availabilityStatus } = req.body;
      const result = await VetService.updateStatus(req.user!.userId, availabilityStatus);
      return sendSuccess(res, result, 'Availability status updated');
    } catch (error) {
      next(error);
    }
  }

  public static async getAvailability(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const result = await VetService.getAvailability(req.user!.userId);
      return sendSuccess(res, result, 'Availability schedule retrieved');
    } catch (error) {
      next(error);
    }
  }

  public static async updateAvailability(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const schedule = Array.isArray(req.body) ? req.body : req.body.schedule || [];
      const result = await VetService.updateAvailability(req.user!.userId, schedule);
      return sendSuccess(res, result, 'Availability schedule updated');
    } catch (error) {
      next(error);
    }
  }
}
