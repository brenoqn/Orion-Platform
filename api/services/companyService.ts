import { Company, User, Role } from '../types';
import { CompanyRepository } from '../repositories/companyRepository';
import { UserRepository } from '../repositories/userRepository';
import { MembershipRepository } from '../repositories/membershipRepository';
import { InviteRepository } from '../repositories/inviteRepository';
import { ResponseUtils, ErrorUtils } from '../utils/response';
import { AuthUtils } from '../utils/auth';

export class CompanyService {
  static async createCompany(name: string, ownerId: string, logo?: string): Promise<Company> {
    try {
      return await CompanyRepository.create({ name, logo }, ownerId);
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

      return company;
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
      
      await UserRepository.clearActiveCompany(memberId);
    } catch (error) {
      throw new Error(ErrorUtils.handle(error));
    }
  }
}