import { Request, Response } from 'express';
import { CompanyService } from '../services/companyService';
import { ResponseUtils } from '../utils/response';
import { AuthenticatedRequest } from '../middleware/auth';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { UPLOAD_CONFIG, PAGINATION_CONFIG } from '../config';

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/logos';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `logo-${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

const fileFilter = (req: any, file: any, cb: any) => {
  if (UPLOAD_CONFIG.ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Tipo de arquivo inválido. Apenas JPEG, PNG, GIF e WebP são permitidos.'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: UPLOAD_CONFIG.MAX_FILE_SIZE }
});

export class CompanyController {
  static uploadLogo = upload.single('logo');

  static async createCompany(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json(ResponseUtils.error('Usuário não autenticado'));
        return;
      }

      const { name } = req.body;
      const cnpj: string | undefined = (req as any).normalizedCnpj;
      const logo = req.file ? `/uploads/logos/${req.file.filename}` : undefined;

      const company = await CompanyService.createCompany(name, cnpj!, req.user.userId, logo);
      res.status(201).json(ResponseUtils.success({ company }));
    } catch (error) {
      res.status(400).json(ResponseUtils.error(error instanceof Error ? error.message : 'Falha ao criar empresa'));
    }
  }

  static async getCompanies(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json(ResponseUtils.error('Usuário não autenticado'));
        return;
      }

      const rawPage = req.query.page as string | undefined;
      const rawLimit = req.query.limit as string | undefined;
      let page = rawPage ? parseInt(rawPage, 10) : 1;
      let limit = rawLimit ? parseInt(rawLimit, 10) : PAGINATION_CONFIG.DEFAULT_LIMIT;

      if (!Number.isFinite(page) || page < 1 || !Number.isFinite(limit) || limit < 1) {
        res.status(400).json(ResponseUtils.error('Parâmetros inválidos'));
        return;
      }

      if (limit > PAGINATION_CONFIG.MAX_LIMIT) {
        limit = PAGINATION_CONFIG.MAX_LIMIT;
      }

      const { companies, total } = await CompanyService.getUserCompanies(req.user.userId, page, limit);
      
      res.json(ResponseUtils.paginated(companies, total, page, limit));
      try {
        const sample = companies.slice(0, 2).map(c => ({ id: (c as any).id, userRole: (c as any).userRole }));
        console.log('[getCompanies]', { total, page, limit, sample });
      } catch {}
    } catch (error) {
      res.status(400).json(ResponseUtils.error(error instanceof Error ? error.message : 'Falha ao obter empresas'));
    }
  }

  static async getCompany(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json(ResponseUtils.error('Usuário não autenticado'));
        return;
      }

      const { id } = req.params;
      const { company, pendingInvites } = await CompanyService.getCompanyWithMembers(id, req.user.userId);
      
      res.json(ResponseUtils.success({ company, pendingInvites }));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to get company';
      if (message === 'Access denied') {
        res.status(403).json(ResponseUtils.error(message));
        return;
      }
      if (message === 'Company not found') {
        res.status(404).json(ResponseUtils.error(message));
        return;
      }
      res.status(400).json(ResponseUtils.error(message));
    }
  }

  static async selectCompany(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json(ResponseUtils.error('Usuário não autenticado'));
        return;
      }

      const { id } = req.params;
      const user = await CompanyService.selectCompany(req.user.userId, id);

      const refreshToken = (req as any).cookies?.refreshToken as string | undefined;
      if (refreshToken) {
        const tokens = await (await import('../services/authService')).AuthService.refreshTokens(refreshToken);
        res.cookie('accessToken', tokens.accessToken, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'strict',
          maxAge: 15 * 60 * 1000
        });
        res.cookie('refreshToken', tokens.refreshToken, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'strict',
          maxAge: 7 * 24 * 60 * 60 * 1000
        });
      }

      res.json(ResponseUtils.success({ user }));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to select company';
      if (message === 'User is not a member of this company') {
        res.status(403).json(ResponseUtils.error(message));
        return;
      }
      res.status(400).json(ResponseUtils.error(message));
    }
  }

  static async updateMemberRole(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json(ResponseUtils.error('Usuário não autenticado'));
        return;
      }

      const { id: companyId, memberId } = req.params as any;
      const { role } = req.body as { role: 'OWNER' | 'ADMIN' | 'MEMBER' };

      await CompanyService.updateMemberRole(companyId, memberId, req.user.userId, role as any);
      res.json(ResponseUtils.success({}));
    } catch (error) {
      res.status(400).json(ResponseUtils.error(error instanceof Error ? error.message : 'Falha ao alterar papel'));
    }
  }

  static async transferOwnership(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json(ResponseUtils.error('Usuário não autenticado'));
        return;
      }

      const { id: companyId } = req.params as any;
      const { newOwnerId } = req.body as { newOwnerId: string };

      await CompanyService.transferOwnership(companyId, newOwnerId, req.user.userId);
      res.json(ResponseUtils.success({}));
    } catch (error) {
      res.status(400).json(ResponseUtils.error(error instanceof Error ? error.message : 'Falha ao transferir propriedade'));
    }
  }

  static async deleteCompany(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json(ResponseUtils.error('Usuário não autenticado'));
        return;
      }

      const { id } = req.params;
      await CompanyService.deleteCompany(id, req.user.userId);

      res.status(204).send();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Falha ao apagar empresa';
      if (message === 'Company not found') {
        res.status(404).json(ResponseUtils.error(message));
        return;
      }
      if (message === 'Only company owners can perform this action') {
        res.status(403).json(ResponseUtils.error(message));
        return;
      }
      res.status(400).json(ResponseUtils.error(message));
    }
  }

  static async removeMember(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json(ResponseUtils.error('Usuário não autenticado'));
        return;
      }

      const { id, memberId } = req.params;
      await CompanyService.removeMember(id, memberId, req.user.userId);
      
      res.json(ResponseUtils.success(null, 'Membro removido com sucesso'));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to remove member';
      const forbiddenMessages = [
        'Requester is not a member of this company',
        'Only owners and admins can remove members',
        'Admins cannot remove other admins',
        'Cannot remove company owner'
      ];
      if (forbiddenMessages.includes(message)) {
        res.status(403).json(ResponseUtils.error(message));
        return;
      }
      if (message === 'Member not found in this company') {
        res.status(404).json(ResponseUtils.error(message));
        return;
      }
      res.status(400).json(ResponseUtils.error(message));
    }
  }

  static async updateLogo(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json(ResponseUtils.error('Usuário não autenticado'));
        return;
      }

      const { id } = req.params;
      if (!req.file) {
        res.status(400).json(ResponseUtils.error('Arquivo de logo é obrigatório'));
        return;
      }

      const logo = `/uploads/logos/${req.file.filename}`;
      const company = await CompanyService.updateCompanyLogo(id, logo, req.user.userId);
      res.json(ResponseUtils.success({ company }));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Falha ao atualizar logo';
      if (message === 'Only company owners and admins can update logo') {
        res.status(403).json(ResponseUtils.error(message));
        return;
      }
      res.status(400).json(ResponseUtils.error(message));
    }
  }
}