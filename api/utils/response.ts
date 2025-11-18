import { ApiResponse, PaginatedResponse } from '../types';

export class ResponseUtils {
  static translate(message: string): string {
    return ResponseLocale.translate(message);
  }
  static success<T>(data: T, message?: string): ApiResponse<T> {
    return {
      success: true,
      data,
      message: message ? ResponseUtils.translate(message) : undefined
    };
  }

  static error(message: string, error?: string): ApiResponse {
    return {
      success: false,
      error: error ? ResponseUtils.translate(error) : undefined,
      message: ResponseUtils.translate(message)
    };
  }

  static paginated<T>(
    data: T[],
    total: number,
    page: number,
    limit: number
  ): ApiResponse<PaginatedResponse<T>> {
    const totalPages = Math.ceil(total / limit);
    
    return {
      success: true,
      data: {
        data,
        total,
        page,
        limit,
        totalPages
      }
    };
  }
}

export class ErrorUtils {
  static handle(error: any): string {
    if (error instanceof Error) {
      return error.message;
    }
    
    if (typeof error === 'string') {
      return error;
    }
    
    return 'Ocorreu um erro inesperado';
  }

  static isPrismaError(error: any): boolean {
    return error?.code && error.code.startsWith('P');
  }

  static getPrismaErrorMessage(error: any): string {
    switch (error.code) {
      case 'P2002':
        return 'Este registro já existe';
      case 'P2025':
        return 'Registro não encontrado';
      case 'P2014':
        return 'Não é possível excluir este registro porque está em uso';
      default:
        return 'Falha na operação de banco de dados';
    }
  }
}

export class LocaleUtils {
  static readonly map: Record<string, string> = {
    'Access denied': 'Acesso negado',
    'Company not found': 'Empresa não encontrada',
    'User is not a member of this company': 'Usuário não é membro desta empresa',
    'Requester is not a member of this company': 'Solicitante não é membro desta empresa',
    'Only owners and admins can remove members': 'Apenas proprietários e administradores podem remover membros',
    'Admins cannot remove other admins': 'Administradores não podem remover outros administradores',
    'Cannot remove company owner': 'Não é possível remover o proprietário da empresa',
    'Member not found in this company': 'Membro não encontrado nesta empresa',
    'Sender is not a member of this company': 'Remetente não é membro desta empresa',
    'Members cannot send invites': 'Membros não podem enviar convites',
    'Only owners can invite other owners': 'Apenas proprietários podem convidar outros proprietários',
    'User is already a member of this company': 'Usuário já é membro desta empresa',
    'Invalid invite token': 'Token de convite inválido',
    'Invite is not pending': 'Convite não está pendente',
    'Invite has expired': 'Convite expirou',
    'User does not exist and no signup data provided': 'Usuário não existe e nenhum dado de cadastro foi fornecido',
    'User not found': 'Usuário não encontrado',
    'Invalid credentials': 'Credenciais inválidas',
    'Failed to create user': 'Falha ao criar usuário',
    'Only company owners and admins can update logo': 'Apenas proprietários e administradores podem atualizar o logo',
    'Signup failed': 'Falha no cadastro',
    'Login failed': 'Falha no login',
    'Refresh token required': 'Token de atualização obrigatório',
    'Tokens refreshed': 'Tokens atualizados',
    'Refresh failed': 'Falha ao atualizar tokens',
    'User not authenticated': 'Usuário não autenticado',
    'Failed to get user': 'Falha ao obter usuário',
    'Failed to get company': 'Falha ao obter empresa',
    'Failed to select company': 'Falha ao selecionar empresa',
    'Failed to create invite': 'Falha ao criar convite',
    'Invite already sent': 'Convite já enviado',
    'Invite expires in 7 days': 'Convite expira em 7 dias',
    'Invite accepted successfully': 'Convite aceito com sucesso',
    'Member removed successfully': 'Membro removido com sucesso',
    'Validation failed': 'Falha na validação',
    'Email is required': 'E-mail é obrigatório',
    'Password is required': 'Senha é obrigatória',
    'Password must be at least 8 characters': 'Senha deve ter no mínimo 8 caracteres',
    'Name must be at least 2 characters': 'Nome deve ter no mínimo 2 caracteres',
    'Company name must be at least 2 characters': 'Nome da empresa deve ter no mínimo 2 caracteres',
    'Invalid role': 'Papel inválido',
    'Route not found': 'Rota não encontrada',
    'File too large': 'Arquivo muito grande',
    'File upload error': 'Erro no upload do arquivo',
    'Internal server error': 'Erro interno do servidor',
    'Too many requests from this IP, please try again later.': 'Muitas requisições deste IP, tente novamente mais tarde.',
    'Too many authentication attempts, please try again later.': 'Muitas tentativas de autenticação, tente novamente mais tarde.'
  };
}

export class ResponseLocale {
  static translate(message: string): string {
    return LocaleUtils.map[message] || message;
  }
}

// Backward compatible alias
export const translate = ResponseLocale.translate;