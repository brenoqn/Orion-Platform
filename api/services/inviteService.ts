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
  ): Promise<Invite> {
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

      const existingInvite = await InviteRepository.findByEmailAndCompany(email, companyId);
      if (existingInvite) {
        await InviteRepository.revokePendingInvites(email, companyId);
      }

      const token = AuthUtils.generateInviteToken();
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

      return await InviteRepository.create({
        email,
        token,
        companyId,
        senderId,
        expiresAt
      });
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

      await MembershipRepository.create(user.id, invite.companyId);
      await InviteRepository.updateStatus(invite.id, InviteStatus.ACCEPTED);

      return user;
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

  static async expireOldInvites(): Promise<void> {
    try {
      await InviteRepository.expireOldInvites();
    } catch (error) {
      console.error('Error expiring old invites:', error);
    }
  }
}