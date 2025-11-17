import { PrismaClient } from '@prisma/client';
import { AuthUtils } from '../api/utils/auth';
import { Role } from '../api/types';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  await prisma.membership.deleteMany();
  await prisma.invite.deleteMany();
  await prisma.company.deleteMany();
  await prisma.user.deleteMany();

  const hashedPassword = AuthUtils.hashPassword('password123');

  const owner1 = await prisma.user.create({
    data: {
      email: 'owner1@example.com',
      password: hashedPassword,
      name: 'John Owner',
    }
  });

  const owner2 = await prisma.user.create({
    data: {
      email: 'owner2@example.com',
      password: hashedPassword,
      name: 'Jane Owner',
    }
  });

  const admin1 = await prisma.user.create({
    data: {
      email: 'admin1@example.com',
      password: hashedPassword,
      name: 'Bob Admin',
    }
  });

  const member1 = await prisma.user.create({
    data: {
      email: 'member1@example.com',
      password: hashedPassword,
      name: 'Alice Member',
    }
  });

  const member2 = await prisma.user.create({
    data: {
      email: 'member2@example.com',
      password: hashedPassword,
      name: 'Charlie Member',
    }
  });

  const company1 = await prisma.company.create({
    data: {
      name: 'Tech Corp',
      logo: '/uploads/logos/tech-corp.png',
      memberships: {
        create: [
          { userId: owner1.id, role: Role.OWNER },
          { userId: admin1.id, role: Role.ADMIN },
          { userId: member1.id, role: Role.MEMBER },
        ]
      }
    }
  });

  const company2 = await prisma.company.create({
    data: {
      name: 'Design Studio',
      logo: '/uploads/logos/design-studio.png',
      memberships: {
        create: [
          { userId: owner2.id, role: Role.OWNER },
          { userId: member2.id, role: Role.MEMBER },
        ]
      }
    }
  });

  const company3 = await prisma.company.create({
    data: {
      name: 'Marketing Agency',
      memberships: {
        create: [
          { userId: owner1.id, role: Role.OWNER },
        ]
      }
    }
  });

  await prisma.user.update({
    where: { id: owner1.id },
    data: { activeCompanyId: company1.id }
  });

  await prisma.user.update({
    where: { id: owner2.id },
    data: { activeCompanyId: company2.id }
  });

  await prisma.user.update({
    where: { id: admin1.id },
    data: { activeCompanyId: company1.id }
  });

  await prisma.user.update({
    where: { id: member1.id },
    data: { activeCompanyId: company1.id }
  });

  await prisma.user.update({
    where: { id: member2.id },
    data: { activeCompanyId: company2.id }
  });

  console.log('✅ Database seeded successfully!');
  console.log('📧 Test accounts:');
  console.log('  - owner1@example.com / password123');
  console.log('  - owner2@example.com / password123');
  console.log('  - admin1@example.com / password123');
  console.log('  - member1@example.com / password123');
  console.log('  - member2@example.com / password123');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });