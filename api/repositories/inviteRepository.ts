import { Invite, InviteStatus, Role } from '../types';
import { prisma } from '../config/database';

export class InviteRepository {
  static async create(inviteData: {
    email: string;
    token: string;
    companyId: string;
    senderId: string;
    expiresAt: Date;
  }): Promise<Invite> {
    const invite = await prisma.invite.create({
      data: inviteData
    });
    return {
      ...invite,
      status: invite.status as InviteStatus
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
      status: invite.status as InviteStatus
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
      status: invite.status as InviteStatus
    };
  }

  static async updateStatus(id: string, status: InviteStatus): Promise<Invite> {
    const invite = await prisma.invite.update({
      where: { id },
      data: { status }
    });
    
    return {
      ...invite,
      status: invite.status as InviteStatus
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
}