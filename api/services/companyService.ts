import { Company, User, Role } from '../types';
import { CompanyRepository } from '../repositories/companyRepository';
import { UserRepository } from '../repositories/userRepository';
import { MembershipRepository } from '../repositories/membershipRepository';
import { InviteRepository } from '../repositories/inviteRepository';
import { ResponseUtils, ErrorUtils } from '../utils/response';
import { AuthUtils } from '../utils/auth';

export class CompanyService {
  static async createCompany(name: string, cnpj: string, ownerId: string, logo?: string): Promise<Company> {
    try {
      const existing = await CompanyRepository.findByCnpj(cnpj);
      if (existing) {
        throw new Error('Company with this CNPJ already exists');
      }

      return await CompanyRepository.create({ name, cnpj, logo }, ownerId);
    } catch (error) {
      throw new Error(ErrorUtils.handle(error));
    }
  }

  static async getUserCompanies(userId: string, page: number = 1, limit: number = 10) {
    try {
      return await UserRepository.getUserCompanies(userId, page, limit);
    } catch (error) {
      throw new Error(ErrorUtils.handle(error));
    }
  }

  static async getCompanyWithMembers(companyId: string, userId: string) {
    try {
      const isMember = await UserRepository.isMemberOfCompany(userId, companyId);
      
      if (!isMember) {
        throw new Error('Access denied');
      }

      const company = await CompanyRepository.findByIdWithMembers(companyId);
      
      if (!company) {
        throw new Error('Company not found');
      }

      const invites = await InviteRepository.getCompanyInvites(companyId);
      const pendingInvites = invites.filter((i: any) => i.status === 'PENDING');
      return { company, pendingInvites };
    } catch (error) {
      throw new Error(ErrorUtils.handle(error));
    }
  }

  static async updateCompanyLogo(companyId: string, logoPath: string, userId: string): Promise<Company> {
    try {
      const userRole = await MembershipRepository.getUserRole(userId, companyId);
      
      if (!userRole || ![Role.OWNER, Role.ADMIN].includes(userRole)) {
        throw new Error('Only company owners and admins can update logo');
      }

      return await CompanyRepository.updateLogo(companyId, logoPath);
    } catch (error) {
      throw new Error(ErrorUtils.handle(error));
    }
  }

  static async selectCompany(userId: string, companyId: string): Promise<User> {
    try {
      const isMember = await UserRepository.isMemberOfCompany(userId, companyId);
      
      if (!isMember) {
        throw new Error('User is not a member of this company');
      }

      return await UserRepository.updateActiveCompany(userId, companyId);
    } catch (error) {
      throw new Error(ErrorUtils.handle(error));
    }
  }

  static async removeMember(companyId: string, memberId: string, requesterId: string): Promise<void> {
    try {
      const requesterRole = await MembershipRepository.getUserRole(requesterId, companyId);
      const memberRole = await MembershipRepository.getUserRole(memberId, companyId);

      if (!requesterRole) {
        throw new Error('Requester is not a member of this company');
      }

      if (!memberRole) {
        throw new Error('Member not found in this company');
      }

      if (memberRole === Role.OWNER) {
        throw new Error('Cannot remove company owner');
      }

      if (requesterRole !== Role.OWNER && requesterRole !== Role.ADMIN) {
        throw new Error('Only owners and admins can remove members');
      }

      if (requesterRole === Role.ADMIN && memberRole === Role.ADMIN) {
        throw new Error('Admins cannot remove other admins');
      }

      await MembershipRepository.delete(memberId, companyId);

      const user = await UserRepository.findById(memberId);
      if (user?.activeCompanyId === companyId) {
        await UserRepository.clearActiveCompany(memberId);
      }
    } catch (error) {
      throw new Error(ErrorUtils.handle(error));
    }
  }

  static async updateMemberRole(companyId: string, targetUserId: string, requesterId: string, role: Role): Promise<void> {
    try {
      const requesterRole = await MembershipRepository.getUserRole(requesterId, companyId);
      const targetRole = await MembershipRepository.getUserRole(targetUserId, companyId);

      if (!requesterRole) throw new Error('Requester is not a member of this company');
      if (!targetRole) throw new Error('Member not found in this company');

      if (role === Role.OWNER) {
        throw new Error('Use ownership transfer endpoint');
      }

      if (requesterRole === Role.ADMIN) {
        if (targetRole === Role.ADMIN && role !== Role.ADMIN) {
          throw new Error('Admins cannot demote other admins');
        }
        if (![Role.MEMBER, Role.ADMIN].includes(role)) {
          throw new Error('Invalid role change');
        }
      }

      if (requesterRole === Role.OWNER) {
        if (targetRole === Role.OWNER) {
          throw new Error('Use ownership transfer endpoint');
        }
      }

      await MembershipRepository.updateRole(targetUserId, companyId, role);
    } catch (error) {
      throw new Error(ErrorUtils.handle(error));
    }
  }

  static async transferOwnership(companyId: string, newOwnerId: string, requesterId: string): Promise<void> {
    try {
      const requesterRole = await MembershipRepository.getUserRole(requesterId, companyId);
      if (requesterRole !== Role.OWNER) {
        throw new Error('Only owners can transfer ownership');
      }

      const targetRole = await MembershipRepository.getUserRole(newOwnerId, companyId);
      if (!targetRole) throw new Error('Member not found in this company');

      // Demote current owner to ADMIN and promote target to OWNER
      await MembershipRepository.updateRole(requesterId, companyId, Role.ADMIN);
      await MembershipRepository.updateRole(newOwnerId, companyId, Role.OWNER);
    } catch (error) {
      throw new Error(ErrorUtils.handle(error));
    }
  }

  static async deleteCompany(companyId: string, requesterId: string): Promise<void> {
    try {
      const requesterRole = await MembershipRepository.getUserRole(requesterId, companyId);
      if (requesterRole !== Role.OWNER) {
        throw new Error('Only company owners can perform this action');
      }

      const company = await CompanyRepository.findById(companyId);
      if (!company) {
        throw new Error('Company not found');
      }

      // Limpa activeCompanyId de todos usuários que estavam com essa empresa ativa
      const { UserRepository } = await import('../repositories/userRepository');
      await UserRepository.clearActiveCompanyByCompanyId(companyId);

      await CompanyRepository.delete(companyId);
    } catch (error) {
      throw new Error(ErrorUtils.handle(error));
    }
  }
}