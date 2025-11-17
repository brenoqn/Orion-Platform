import { User, AuthUser, Company } from '../types';
import { prisma } from '../config/database';

export class UserRepository {
  static async create(userData: {
    email: string;
    password: string;
    name: string;
  }): Promise<User & { password: string }> {
    return prisma.user.create({
      data: userData
    }) as Promise<User & { password: string }>;
  }

  static async findByEmail(email: string): Promise<(User & { password: string }) | null> {
    return prisma.user.findUnique({
      where: { email }
    }) as Promise<(User & { password: string }) | null>;
  }

  static async findById(id: string): Promise<AuthUser | null> {
    return prisma.user.findUnique({
      where: { id },
      include: {
        memberships: {
          include: {
            company: true
          }
        }
      }
    }) as Promise<AuthUser | null>;
  }

  static async updateActiveCompany(userId: string, companyId: string | null): Promise<User> {
    return prisma.user.update({
      where: { id: userId },
      data: { activeCompanyId: companyId }
    });
  }

  static async clearActiveCompany(userId: string): Promise<User> {
    return prisma.user.update({
      where: { id: userId },
      data: { activeCompanyId: null }
    });
  }

  static async isMemberOfCompany(userId: string, companyId: string): Promise<boolean> {
    const membership = await prisma.membership.findUnique({
      where: {
        userId_companyId: {
          userId,
          companyId
        }
      }
    });

    return !!membership;
  }

  static async getUserCompanies(userId: string, page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;
    
    const [companies, total] = await Promise.all([
      prisma.company.findMany({
        where: {
          memberships: {
            some: {
              userId
            }
          }
        },
        include: {
          memberships: {
            where: { userId },
            select: { role: true }
          }
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' }
      }),
      prisma.company.count({
        where: {
          memberships: {
            some: {
              userId
            }
          }
        }
      })
    ]);

    return {
      companies: companies.map(company => ({
        ...company,
        userRole: company.memberships[0]?.role || null
      })),
      total
    };
  }
}