import { Role } from '../types';
import { prisma } from '../config/database';

export class MembershipRepository {
  static async create(userId: string, companyId: string, role: Role = Role.MEMBER) {
    return prisma.membership.create({
      data: {
        userId,
        companyId,
        role
      }
    });
  }

  static async findByUserAndCompany(userId: string, companyId: string) {
    return prisma.membership.findUnique({
      where: {
        userId_companyId: {
          userId,
          companyId
        }
      }
    });
  }

  static async updateRole(userId: string, companyId: string, role: Role) {
    return prisma.membership.update({
      where: {
        userId_companyId: {
          userId,
          companyId
        }
      },
      data: { role }
    });
  }

  static async delete(userId: string, companyId: string) {
    return prisma.membership.delete({
      where: {
        userId_companyId: {
          userId,
          companyId
        }
      }
    });
  }

  static async getUserCompanies(userId: string) {
    return prisma.membership.findMany({
      where: { userId },
      include: {
        company: true
      }
    });
  }

  static async getCompanyMembers(companyId: string) {
    return prisma.membership.findMany({
      where: { companyId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            avatar: true,
            createdAt: true
          }
        }
      }
    });
  }

  static async getUserRole(userId: string, companyId: string): Promise<Role | null> {
    const membership = await prisma.membership.findUnique({
      where: {
        userId_companyId: {
          userId,
          companyId
        }
      }
    });

    return membership?.role as Role || null;
  }

  static async countOwners(companyId: string): Promise<number> {
    return prisma.membership.count({
      where: {
        companyId,
        role: Role.OWNER
      }
    });
  }
}