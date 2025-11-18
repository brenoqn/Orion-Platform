import { Invite, InviteStatus, Role, User } from '../types';
import { InviteRepository } from '../repositories/inviteRepository';
import { CompanyRepository } from '../repositories/companyRepository';
import { UserRepository } from '../repositories/userRepository';
import { MembershipRepository } from '../repositories/membershipRepository';
import { AuthUtils } from '../utils/auth';
import { ErrorUtils } from '../utils/response';

export class InviteService {
  static async createInvite(
    companyId: string,
    senderId: string,
    email: string,
    role: Role = Role.MEMBER
  ): Promise<{ invite: Invite; alreadySent: boolean; wasUpdated?: boolean }> {
    try {
      const senderRole = await MembershipRepository.getUserRole(senderId, companyId);
      
      if (!senderRole) {
        throw new Error('Sender is not a member of this company');
      }

      if (senderRole === Role.MEMBER) {
        throw new Error('Members cannot send invites');
      }

      if (role === Role.OWNER && senderRole !== Role.OWNER) {
        throw new Error('Only owners can invite other owners');
      }

      const existingUser = await UserRepository.findByEmail(email);
      if (existingUser) {
        const existingMembership = await MembershipRepository.findByUserAndCompany(
          existingUser.id,
          companyId
        );
        
        if (existingMembership) {
          throw new Error('User is already a member of this company');
        }
      }

      // Busca robusta independente de status e de chave composta
      const anyInvite = await InviteRepository.findAnyByEmailAndCompany(email, companyId) 
        || await InviteRepository.findUniqueByEmailCompany(email, companyId);
      if (anyInvite) {
        if (anyInvite.status === InviteStatus.PENDING) {
          const sameSender = anyInvite.senderId === senderId;
          const sameRole = anyInvite.role === role;
          if (sameSender && sameRole) {
            return { invite: anyInvite, alreadySent: true };
          }
          const updatedPending = await InviteRepository.updateInviteByEmailCompany(email, companyId, {
            token: AuthUtils.generateInviteToken(),
            senderId,
            role,
            status: InviteStatus.PENDING,
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
          });
          return { invite: updatedPending, alreadySent: false, wasUpdated: true };
        }
        const updated = await InviteRepository.updateInviteByEmailCompany(email, companyId, {
          token: AuthUtils.generateInviteToken(),
          senderId,
          role,
          status: InviteStatus.PENDING,
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
        });
        return { invite: updated, alreadySent: false, wasUpdated: true };
      }

      const token = AuthUtils.generateInviteToken();
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

      try {
        const invite = await InviteRepository.create({
          email,
          token,
          companyId,
          senderId,
          role,
          expiresAt
        });
        return { invite, alreadySent: false };
      } catch (error: any) {
        const msg = String(error?.message || '');
        if (
          (ErrorUtils.isPrismaError(error) && error.code === 'P2002') ||
          (error instanceof Error && error.message === 'Invite already sent') ||
          msg.includes('Unique constraint failed')
        ) {
          const existing = await InviteRepository.findAnyByEmailAndCompany(email, companyId)
            || await InviteRepository.findUniqueByEmailCompany(email, companyId);
          if (existing) {
            return { invite: existing, alreadySent: true };
          }
        }
        throw error;
      }
    } catch (error) {
      throw new Error(ErrorUtils.handle(error));
    }
  }

  static async acceptInvite(token: string, userData?: { email: string; password: string; name: string }): Promise<User> {
    try {
      const invite = await InviteRepository.findByToken(token);
      
      if (!invite) {
        throw new Error('Invalid invite token');
      }

      if (invite.status !== InviteStatus.PENDING) {
        throw new Error('Invite is not pending');
      }

      if (invite.expiresAt < new Date()) {
        await InviteRepository.updateStatus(invite.id, InviteStatus.EXPIRED);
        throw new Error('Invite has expired');
      }

      let user = await UserRepository.findByEmail(invite.email);
      
      if (!user && userData) {
        const hashedPassword = AuthUtils.hashPassword(userData.password);
        user = await UserRepository.create({
          email: invite.email,
          password: hashedPassword,
          name: userData.name
        });
      } else if (!user) {
        throw new Error('User does not exist and no signup data provided');
      }

      const existingMembership = await MembershipRepository.findByUserAndCompany(
        user.id,
        invite.companyId
      );

      if (existingMembership) {
        await InviteRepository.updateStatus(invite.id, InviteStatus.ACCEPTED);
        return user;
      }

      await MembershipRepository.create(user.id, invite.companyId, invite.role as Role);
      await InviteRepository.updateStatus(invite.id, InviteStatus.ACCEPTED);

      return user;
    } catch (error) {
      throw new Error(ErrorUtils.handle(error));
    }
  }

  static async declineInvite(token: string) {
    try {
      const invite = await InviteRepository.findByToken(token);
      if (!invite) {
        throw new Error('Invalid invite token');
      }
      if (invite.status === InviteStatus.PENDING) {
        await InviteRepository.updateStatus(invite.id, InviteStatus.EXPIRED);
        const updated = await InviteRepository.findByToken(token);
        return updated as Invite;
      }
      return invite;
    } catch (error) {
      throw new Error(ErrorUtils.handle(error));
    }
  }

  static async getCompanyInvites(companyId: string, requesterId: string) {
    try {
      const requesterRole = await MembershipRepository.getUserRole(requesterId, companyId);
      
      if (!requesterRole) {
        throw new Error('Requester is not a member of this company');
      }

      if (requesterRole === Role.MEMBER) {
        throw new Error('Members cannot view invites');
      }

      return await InviteRepository.getCompanyInvites(companyId);
    } catch (error) {
      throw new Error(ErrorUtils.handle(error));
    }
  }

  static async getUserInvites(email: string) {
    try {
      return await InviteRepository.getUserInvites(email);
    } catch (error) {
      throw new Error(ErrorUtils.handle(error));
    }
  }

  static async expireOldInvites(): Promise<void> {
    try {
      await InviteRepository.expireOldInvites();
    } catch (error) {
      console.error('Error expiring old invites:', error);
    }
  }
}