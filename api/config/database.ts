import { PrismaClient } from '@prisma/client';

// Configuração para desenvolvimento local com SQLite
const isDevelopment = process.env.NODE_ENV !== 'production';
const hasPostgreSQL = process.env.DATABASE_URL?.startsWith('postgres');

if (isDevelopment && !hasPostgreSQL) {
  process.env.DATABASE_URL = 'file:./dev.db';
  console.log('🗄️  Usando SQLite para desenvolvimento');
}

const prismaClientSingleton = () => {
  return new PrismaClient({
    log: isDevelopment ? ['query', 'error', 'warn'] : ['error'],
  });
};

declare global {
  var prisma: undefined | ReturnType<typeof prismaClientSingleton>;
}

export const prisma = globalThis.prisma ?? prismaClientSingleton();

if (isDevelopment) {
  globalThis.prisma = prisma;
}