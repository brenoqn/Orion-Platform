import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'file:./dev_altaa.db'
    }
  }
});

async function main() {
  console.log('🌱 Iniciando seed do banco de dados...');

  // Criar usuário admin
  const adminPassword = await bcrypt.hash('admin123', 10);
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@altaa.ai',
      password: adminPassword,
      name: 'Admin Altaa',
    },
  });
  console.log('✅ Usuário admin criado:', adminUser.email);

  // Criar empresa principal
  const mainCompany = await prisma.company.create({
    data: {
      name: 'Altaa AI Corporation',
    },
  });
  console.log('✅ Empresa criada:', mainCompany.name);

  // Criar membership OWNER para o admin
  const membership = await prisma.membership.create({
    data: {
      userId: adminUser.id,
      companyId: mainCompany.id,
      role: 'OWNER',
    },
  });
  console.log('✅ Membership OWNER criado');

  // Atualizar empresa ativa do usuário
  await prisma.user.update({
    where: { id: adminUser.id },
    data: { activeCompanyId: mainCompany.id },
  });
  console.log('✅ Empresa ativa definida');

  // Criar usuário membro
  const memberPassword = await bcrypt.hash('member123', 10);
  const memberUser = await prisma.user.create({
    data: {
      email: 'member@altaa.ai',
      password: memberPassword,
      name: 'Member User',
      activeCompanyId: mainCompany.id,
    },
  });
  console.log('✅ Usuário membro criado:', memberUser.email);

  // Criar membership MEMBER
  await prisma.membership.create({
    data: {
      userId: memberUser.id,
      companyId: mainCompany.id,
      role: 'MEMBER',
    },
  });
  console.log('✅ Membership MEMBER criado');

  console.log('🎉 Seed concluído com sucesso!');
  console.log('📧 Login admin: admin@altaa.ai / admin123');
  console.log('👤 Login membro: member@altaa.ai / member123');
}

main()
  .catch((e) => {
    console.error('❌ Erro no seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });