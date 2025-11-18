import { Router } from 'express';
import { CompanyController } from '../controllers/companyController';
import { AuthMiddleware } from '../middleware/auth';
import { AuthorizationMiddleware } from '../middleware/authorization';
import { ValidationMiddleware } from '../middleware/validation';
import { Role } from '../types';

const companyRouter = Router();

companyRouter.use(AuthMiddleware.authenticate);

companyRouter.post('/', 
  CompanyController.uploadLogo,
  ValidationMiddleware.validateCompanyCreation,
  CompanyController.createCompany
);

companyRouter.get('/', CompanyController.getCompanies);

companyRouter.get('/:id', CompanyController.getCompany);

companyRouter.post('/:id/select', CompanyController.selectCompany);

companyRouter.patch('/:id/logo',
  AuthorizationMiddleware.requireRole([Role.OWNER, Role.ADMIN]),
  CompanyController.uploadLogo,
  CompanyController.updateLogo
);

companyRouter.delete('/:id/members/:memberId',
  AuthorizationMiddleware.requireRole([Role.OWNER, Role.ADMIN]),
  CompanyController.removeMember
);

companyRouter.patch('/:id/members/:memberId/role',
  AuthorizationMiddleware.requireRole([Role.OWNER, Role.ADMIN]),
  CompanyController.updateMemberRole
);

companyRouter.post('/:id/transfer-ownership',
  AuthorizationMiddleware.requireCompanyOwnership(),
  CompanyController.transferOwnership
);

// removed duplicate logo route

companyRouter.delete('/:id',
  AuthorizationMiddleware.requireCompanyOwnership(),
  CompanyController.deleteCompany
);

export default companyRouter;