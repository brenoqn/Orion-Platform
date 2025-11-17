import { Request, Response, NextFunction } from 'express';
import { AuthUtils } from '../utils/auth';
import { JWTPayload } from '../types';
import { ResponseUtils } from '../utils/response';

export interface AuthenticatedRequest extends Request {
  user?: JWTPayload;
}

export class AuthMiddleware {
  static authenticate(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
    try {
      const token = req.cookies?.accessToken;
      
      if (!token) {
        res.status(401).json(ResponseUtils.error('Access token required'));
        return;
      }

      const decoded = AuthUtils.verifyAccessToken(token);
      req.user = decoded;
      
      next();
    } catch (error) {
      res.status(401).json(ResponseUtils.error('Invalid or expired access token'));
    }
  }

  static optional(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
    try {
      const token = req.cookies?.accessToken;
      
      if (token) {
        const decoded = AuthUtils.verifyAccessToken(token);
        req.user = decoded;
      }
      
      next();
    } catch (error) {
      next();
    }
  }
}