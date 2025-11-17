import { Request, Response } from 'express';
import { SignupDto, LoginDto } from '../types';
import { AuthService } from '../services/authService';
import { ResponseUtils } from '../utils/response';
import { AuthenticatedRequest } from '../middleware/auth';

export class AuthController {
  static async signup(req: Request, res: Response): Promise<void> {
    try {
      const signupData: SignupDto = req.body;
      const { user, tokens } = await AuthService.signup(signupData);

      res.cookie('accessToken', tokens.accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 15 * 60 * 1000 // 15 minutes
      });

      res.cookie('refreshToken', tokens.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
      });

      res.status(201).json(ResponseUtils.success({ user }));
    } catch (error) {
      res.status(400).json(ResponseUtils.error(error instanceof Error ? error.message : 'Falha no cadastro'));
    }
  }

  static async login(req: Request, res: Response): Promise<void> {
    try {
      const loginData: LoginDto = req.body;
      const { user, tokens } = await AuthService.login(loginData);

      res.cookie('accessToken', tokens.accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 15 * 60 * 1000 // 15 minutes
      });

      res.cookie('refreshToken', tokens.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
      });

      res.json(ResponseUtils.success({ user }));
    } catch (error) {
      res.status(401).json(ResponseUtils.error(error instanceof Error ? error.message : 'Falha no login'));
    }
  }

  static async logout(req: Request, res: Response): Promise<void> {
    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');
    res.json(ResponseUtils.success(null, 'Logout realizado com sucesso'));
  }

  static async refresh(req: Request, res: Response): Promise<void> {
    try {
      const refreshToken = req.cookies?.refreshToken;
      
      if (!refreshToken) {
        res.status(401).json(ResponseUtils.error('Token de atualização obrigatório'));
        return;
      }

      const tokens = await AuthService.refreshTokens(refreshToken);

      res.cookie('accessToken', tokens.accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 15 * 60 * 1000 // 15 minutes
      });

      res.cookie('refreshToken', tokens.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
      });

      res.json(ResponseUtils.success({ message: 'Tokens atualizados' }));
    } catch (error) {
      res.status(401).json(ResponseUtils.error(error instanceof Error ? error.message : 'Falha ao atualizar tokens'));
    }
  }

  static async me(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json(ResponseUtils.error('Usuário não autenticado'));
        return;
      }

      const user = await AuthService.getMe(req.user.userId);
      res.json(ResponseUtils.success({ user }));
    } catch (error) {
      res.status(400).json(ResponseUtils.error(error instanceof Error ? error.message : 'Falha ao obter usuário'));
    }
  }
}