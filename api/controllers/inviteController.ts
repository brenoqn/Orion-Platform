import { Request, Response } from 'express';
import { InviteService } from '../services/inviteService';
import { ResponseUtils } from '../utils/response';
import { AuthenticatedRequest } from '../middleware/auth';
import { Role } from '../types';

export class InviteController {
  static async createInvite(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json(ResponseUtils.error('Usuário não autenticado'));
        return;
      }

      const { id } = req.params;
      const { email, role } = req.body;

      const { invite, alreadySent, wasUpdated } = await InviteService.createInvite(
        id,
        req.user.userId,
        email,
        role || Role.MEMBER
      );

      if (alreadySent) {
        res.status(200).json(ResponseUtils.success({ invite }, 'Invite already sent'));
      } else if (wasUpdated) {
        res.status(201).json(ResponseUtils.success({ invite }, 'Invite updated, expires in 7 days'));
      } else {
        res.status(201).json(ResponseUtils.success({ invite }, 'Invite expires in 7 days'));
      }
    } catch (error) {
      res.status(400).json(ResponseUtils.error(error instanceof Error ? error.message : 'Falha ao criar convite'));
    }
  }

  static async acceptInvite(req: Request, res: Response): Promise<void> {
    try {
      const { token } = req.params;
      const { email, password, name } = req.body;

      let userData;
      if (email && password && name) {
        userData = { email, password, name };
      }

      const user = await InviteService.acceptInvite(token, userData);

      res.json(ResponseUtils.success({ user }, 'Convite aceito com sucesso'));
    } catch (error) {
      res.status(400).json(ResponseUtils.error(error instanceof Error ? error.message : 'Falha ao aceitar convite'));
    }
  }

  static async acceptInviteBody(req: Request, res: Response): Promise<void> {
    try {
      const { token, email, password, name } = req.body as { token: string; email?: string; password?: string; name?: string };

      if (!token) {
        res.status(400).json(ResponseUtils.error('Token de convite é obrigatório'));
        return;
      }

      let userData;
      if (email && password && name) {
        userData = { email, password, name };
      }

      const user = await InviteService.acceptInvite(token, userData);

      res.json(ResponseUtils.success({ user }, 'Convite aceito com sucesso'));
    } catch (error) {
      res.status(400).json(ResponseUtils.error(error instanceof Error ? error.message : 'Falha ao aceitar convite'));
    }
  }

  static async declineInvite(req: Request, res: Response): Promise<void> {
    try {
      const { token } = req.params;
      const invite = await InviteService.declineInvite(token);
      res.json(ResponseUtils.success({ invite }, 'Convite recusado com sucesso'));
    } catch (error) {
      res.status(400).json(ResponseUtils.error(error instanceof Error ? error.message : 'Falha ao recusar convite'));
    }
  }

  static async getCompanyInvites(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json(ResponseUtils.error('Usuário não autenticado'));
        return;
      }

      const { id } = req.params;
      const invites = await InviteService.getCompanyInvites(id, req.user.userId);

      res.json(ResponseUtils.success({ invites }));
    } catch (error) {
      res.status(400).json(ResponseUtils.error(error instanceof Error ? error.message : 'Falha ao obter convites'));
    }
  }

  static async getMyInvites(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json(ResponseUtils.error('Usuário não autenticado'));
        return;
      }

      const invites = await InviteService.getUserInvites(req.user.email);
      res.json(ResponseUtils.success({ invites }));
    } catch (error) {
      res.status(400).json(ResponseUtils.error(error instanceof Error ? error.message : 'Falha ao obter convites do usuário'));
    }
  }
}