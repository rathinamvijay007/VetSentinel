import { Request, Response, NextFunction } from 'express';
import { AuthService } from './auth.service';
import { sendSuccess, sendError } from '../../utils/response';
import { AuthenticatedRequest } from '../../middleware/auth.middleware';
import { verifyRefreshToken, generateAccessToken } from '../../utils/jwt';
import { prisma } from '../../config/database';

export class AuthController {
  public static async register(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await AuthService.register(req.body);
      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });
      return sendSuccess(res, result, 'Registration successful', 201);
    } catch (error) {
      next(error);
    }
  }

  public static async login(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await AuthService.login(req.body);
      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });
      return sendSuccess(res, result, 'Login successful');
    } catch (error) {
      next(error);
    }
  }

  public static async refresh(req: Request, res: Response, next: NextFunction) {
    try {
      const token = req.body.refreshToken || req.cookies?.refreshToken;
      if (!token) {
        return sendError(res, 'Refresh token missing', 400, 'NO_REFRESH_TOKEN');
      }

      const payload = verifyRefreshToken(token);
      const newAccessToken = generateAccessToken({
        userId: payload.userId,
        email: payload.email,
        role: payload.role,
      });

      return sendSuccess(res, { accessToken: newAccessToken }, 'Token refreshed successfully');
    } catch (error) {
      return sendError(res, 'Invalid refresh token', 401, 'INVALID_REFRESH_TOKEN');
    }
  }

  public static async logout(req: Request, res: Response) {
    res.clearCookie('refreshToken');
    return sendSuccess(res, null, 'Logged out successfully');
  }

  public static async me(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: req.user?.userId },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          phone: true,
          veterinarian: true,
          farmer: true,
          fieldAgent: true,
        },
      });

      if (!user) {
        return sendError(res, 'User not found', 44, 'USER_NOT_FOUND');
      }

      return sendSuccess(res, user, 'User context retrieved');
    } catch (error) {
      next(error);
    }
  }
}
