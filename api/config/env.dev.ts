// Configuração de desenvolvimento com SQLite
import dotenv from 'dotenv';

// Carrega variáveis de ambiente
dotenv.config();

// Para desenvolvimento local, usa SQLite se PostgreSQL não estiver disponível
if (process.env.NODE_ENV !== 'production' && !process.env.DATABASE_URL) {
  process.env.DATABASE_URL = 'file:./dev.db';
}

export const DATABASE_CONFIG = {
  url: process.env.DATABASE_URL || 'file:./dev.db',
  provider: process.env.DATABASE_URL?.startsWith('postgres') ? 'postgresql' : 'sqlite'
};

console.log(`🗄️  Usando banco de dados: ${DATABASE_CONFIG.provider}`);
console.log(`📁 Arquivo/URL: ${DATABASE_CONFIG.url}`);