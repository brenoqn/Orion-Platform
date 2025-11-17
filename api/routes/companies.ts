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

companyRouter.delete('/:id/members/:memberId',
  AuthorizationMiddleware.requireRole([Role.OWNER, Role.ADMIN]),
  CompanyController.removeMember
);

export default companyRouter;