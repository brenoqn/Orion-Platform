import { Request, Response, NextFunction } from 'express';
import { ResponseUtils } from '../utils/response';
import { isValidCNPJ, sanitizeCNPJ } from '../utils/cnpj';

export class ValidationMiddleware {
  static validateSignup(req: Request, res: Response, next: NextFunction): void {
    const { email, password, name } = req.body;
    const errors: string[] = [];

    if (!email || typeof email !== 'string') {
      errors.push('E-mail é obrigatório');
    }

    if (!password || typeof password !== 'string' || password.length < 8) {
      errors.push('Senha deve ter no mínimo 8 caracteres');
    }

    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      errors.push('Nome deve ter no mínimo 2 caracteres');
    }

    if (errors.length > 0) {
      res.status(400).json(ResponseUtils.error('Falha na validação', errors.join(', ')));
      return;
    }

    next();
  }

  static validateLogin(req: Request, res: Response, next: NextFunction): void {
    const { email, password } = req.body;
    const errors: string[] = [];

    if (!email || typeof email !== 'string') {
      errors.push('E-mail é obrigatório');
    }

    if (!password || typeof password !== 'string') {
      errors.push('Senha é obrigatória');
    }

    if (errors.length > 0) {
      res.status(400).json(ResponseUtils.error('Falha na validação', errors.join(', ')));
      return;
    }

    next();
  }

  static validateCompanyCreation(req: Request, res: Response, next: NextFunction): void {
    const { name, cnpj } = req.body;
    const errors: string[] = [];

    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      errors.push('Nome da empresa deve ter no mínimo 2 caracteres');
    }

    const normalizedCnpj = typeof cnpj === 'string' ? sanitizeCNPJ(cnpj) : '';
    if (!normalizedCnpj) {
      errors.push('CNPJ é obrigatório');
    } else if (!isValidCNPJ(normalizedCnpj)) {
      errors.push('CNPJ inválido');
    }

    if (normalizedCnpj) {
      (req as any).normalizedCnpj = normalizedCnpj;
    }

    if (errors.length > 0) {
      res.status(400).json(ResponseUtils.error('Falha na validação', errors.join(', ')));
      return;
    }

    next();
  }

  static validateInvite(req: Request, res: Response, next: NextFunction): void {
    const { email, role } = req.body;
    const errors: string[] = [];

    if (!email || typeof email !== 'string') {
      errors.push('E-mail é obrigatório');
    }

    if (role && !['OWNER', 'ADMIN', 'MEMBER'].includes(role)) {
      errors.push('Papel inválido');
    }

    if (errors.length > 0) {
      res.status(400).json(ResponseUtils.error('Falha na validação', errors.join(', ')));
      return;
    }

    next();
  }
}