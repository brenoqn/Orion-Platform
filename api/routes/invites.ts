import { Router } from 'express';
import { InviteController } from '../controllers/inviteController';
import { AuthMiddleware } from '../middleware/auth';
import { AuthorizationMiddleware } from '../middleware/authorization';
import { ValidationMiddleware } from '../middleware/validation';
import { Role } from '../types';

const inviteRouter = Router();

inviteRouter.use(AuthMiddleware.authenticate);

inviteRouter.post('/company/:id/invite',
  AuthorizationMiddleware.requireRole([Role.OWNER, Role.ADMIN]),
  ValidationMiddleware.validateInvite,
  InviteController.createInvite
);

inviteRouter.post('/accept-invite/:token', InviteController.acceptInvite);

inviteRouter.get('/company/:id/invites',
  AuthorizationMiddleware.requireRole([Role.OWNER, Role.ADMIN]),
  InviteController.getCompanyInvites
);

export default inviteRouter;