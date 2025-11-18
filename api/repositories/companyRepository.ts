import { Company, User, Role } from '../types';
import { prisma } from '../config/database';

export class CompanyRepository {
  static async create(companyData: {
    name: string;
    cnpj: string;
    logo?: string;
  }, ownerId: string): Promise<Company> {
    return prisma.company.create({
      data: {
        ...companyData,
        memberships: {
          create: {
            userId: ownerId,
            role: Role.OWNER
          }
        }
      }
    });
  }

  static async findById(id: string): Promise<Company | null> {
    return prisma.company.findUnique({
      where: { id }
    });
  }

  static async findByCnpj(cnpj: string): Promise<Company | null> {
    return prisma.company.findUnique({
      where: { cnpj }
    });
  }

  static async findByIdWithMembers(id: string) {
    return prisma.company.findUnique({
      where: { id },
      include: {
        memberships: {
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
        }
      }
    });
  }

  static async updateLogo(id: string, logoPath: string): Promise<Company> {
    return prisma.company.update({
      where: { id },
      data: { logo: logoPath }
    });
  }

  static async delete(id: string): Promise<Company> {
    return prisma.company.delete({
      where: { id }
    });
  }

  static async hasOwner(companyId: string): Promise<boolean> {
    const owner = await prisma.membership.findFirst({
      where: {
        companyId,
        role: Role.OWNER
      }
    });

    return !!owner;
  }

  static async getMembers(companyId: string) {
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

  static async getMemberRole(userId: string, companyId: string): Promise<Role | null> {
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
}