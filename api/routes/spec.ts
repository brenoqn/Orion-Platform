import { Router } from 'express';
import { AuthMiddleware } from '../middleware/auth';
import { AuthorizationMiddleware } from '../middleware/authorization';
import { ValidationMiddleware } from '../middleware/validation';
import { CompanyController } from '../controllers/companyController';
import { InviteController } from '../controllers/inviteController';
import { Role } from '../types';

const specRouter = Router();

specRouter.post(
  '/company',
  AuthMiddleware.authenticate,
  ValidationMiddleware.validateCompanyCreation,
  CompanyController.uploadLogo,
  CompanyController.createCompany
);

specRouter.post(
  '/company/:id/select',
  AuthMiddleware.authenticate,
  CompanyController.selectCompany
);

specRouter.post(
  '/company/:id/invite',
  AuthMiddleware.authenticate,
  AuthorizationMiddleware.requireRole([Role.OWNER, Role.ADMIN]),
  ValidationMiddleware.validateInvite,
  InviteController.createInvite
);

specRouter.post(
  '/auth/accept-invite',
  InviteController.acceptInviteBody
);

export default specRouter;