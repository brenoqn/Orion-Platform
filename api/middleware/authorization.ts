import { Response, NextFunction } from 'express';
import { Role } from '../types';
import { AuthenticatedRequest } from './auth';
import { ResponseUtils } from '../utils/response';
import { MembershipRepository } from '../repositories/membershipRepository';

export class AuthorizationMiddleware {
  static requireRole(allowedRoles: Role[]) {
    return async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
      try {
        const companyId = req.user?.activeCompanyId || (req.params && (req.params as any).id);
        if (!companyId) {
          res.status(403).json(ResponseUtils.error('No active company selected'));
          return;
        }

        const userRole = await MembershipRepository.getUserRole(
          req.user!.userId,
          companyId
        );

        if (!userRole) {
          res.status(403).json(ResponseUtils.error('User is not a member of this company'));
          return;
        }

        if (!allowedRoles.includes(userRole)) {
          res.status(403).json(ResponseUtils.error('Insufficient permissions'));
          return;
        }

        next();
      } catch (error) {
        res.status(500).json(ResponseUtils.error('Authorization check failed'));
      }
    };
  }

  static requireCompanyAccess(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
    if (!req.user?.activeCompanyId) {
      res.status(403).json(ResponseUtils.error('No active company selected'));
      return;
    }

    next();
  }

  static requireCompanyOwnership(companyIdParam: string = 'id') {
    return async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
      try {
        const companyId = req.params[companyIdParam];
        
        if (!req.user?.userId || !companyId) {
          res.status(403).json(ResponseUtils.error('Invalid request'));
          return;
        }

        const userRole = await MembershipRepository.getUserRole(
          req.user.userId,
          companyId
        );

        if (userRole !== Role.OWNER) {
          res.status(403).json(ResponseUtils.error('Only company owners can perform this action'));
          return;
        }

        next();
      } catch (error) {
        res.status(500).json(ResponseUtils.error('Authorization check failed'));
      }
    };
  }
}