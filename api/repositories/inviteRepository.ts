import { Invite, InviteStatus, Role } from '../types';
import { prisma } from '../config/database';
import { ErrorUtils } from '../utils/response';

export class InviteRepository {
  static async create(inviteData: {
    email: string;
    token: string;
    companyId: string;
    senderId: string;
    role: Role;
    expiresAt: Date;
  }): Promise<Invite> {
    const invite = await prisma.invite.upsert({
      where: {
        email_companyId: { email: inviteData.email, companyId: inviteData.companyId }
      },
      create: inviteData,
      update: {
        token: inviteData.token,
        senderId: inviteData.senderId,
        role: inviteData.role,
        status: InviteStatus.PENDING,
        expiresAt: inviteData.expiresAt
      }
    });
    return {
      ...invite,
      status: invite.status as InviteStatus,
      role: invite.role as Role
    };
  }

  static async findByToken(token: string): Promise<Invite | null> {
    const invite = await prisma.invite.findUnique({
      where: { token },
      include: {
        company: true,
        sender: true
      }
    });
    
    if (!invite) return null;
    
    return {
      ...invite,
      status: invite.status as InviteStatus,
      role: invite.role as Role
    };
  }

  static async findByEmailAndCompany(email: string, companyId: string): Promise<Invite | null> {
    const invite = await prisma.invite.findFirst({
      where: {
        email,
        companyId,
        status: InviteStatus.PENDING
      }
    });
    
    if (!invite) return null;
    
    return {
      ...invite,
      status: invite.status as InviteStatus,
      role: invite.role as Role
    };
  }

  static async findAnyByEmailAndCompany(email: string, companyId: string): Promise<Invite | null> {
    const invite = await prisma.invite.findFirst({
      where: {
        email,
        companyId
      },
      include: {
        company: true,
        sender: true
      }
    });
    if (!invite) return null;
    return {
      ...invite,
      status: invite.status as InviteStatus,
      role: invite.role as Role
    };
  }

  static async updateStatus(id: string, status: InviteStatus): Promise<Invite> {
    const invite = await prisma.invite.update({
      where: { id },
      data: { status }
    });
    
    return {
      ...invite,
      status: invite.status as InviteStatus,
      role: invite.role as Role
    };
  }

  static async expireOldInvites(): Promise<void> {
    await prisma.invite.updateMany({
      where: {
        status: InviteStatus.PENDING,
        expiresAt: {
          lt: new Date()
        }
      },
      data: {
        status: InviteStatus.EXPIRED
      }
    });
  }

  static async getCompanyInvites(companyId: string) {
    return prisma.invite.findMany({
      where: { companyId },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  static async getUserInvites(email: string) {
    return prisma.invite.findMany({
      where: {
        email,
        status: InviteStatus.PENDING
      },
      include: {
        company: true,
        sender: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  static async revokePendingInvites(email: string, companyId: string): Promise<void> {
    await prisma.invite.updateMany({
      where: {
        email,
        companyId,
        status: InviteStatus.PENDING
      },
      data: {
        status: InviteStatus.EXPIRED
      }
    });
  }

  static async updateInviteByEmailCompany(email: string, companyId: string, data: {
    token?: string;
    senderId?: string;
    role?: Role;
    status?: InviteStatus;
    expiresAt?: Date;
  }): Promise<Invite> {
    const invite = await prisma.invite.update({
      where: {
        email_companyId: { email, companyId }
      },
      data
    });
    return {
      ...invite,
      status: invite.status as InviteStatus,
      role: invite.role as Role
    };
  }

  static async findUniqueByEmailCompany(email: string, companyId: string): Promise<Invite | null> {
    const invite = await prisma.invite.findUnique({
      where: {
        email_companyId: { email, companyId }
      },
      include: {
        company: true,
        sender: true
      }
    });
    if (!invite) return null;
    return {
      ...invite,
      status: invite.status as InviteStatus,
      role: invite.role as Role
    };
  }
}