// Configuração de desenvolvimento com SQLite
import dotenv from 'dotenv';

// Carrega variáveis de ambiente
dotenv.config();

export const DATABASE_CONFIG = {
  url: process.env.DATABASE_URL as string,
  provider: 'postgresql'
};

console.log(`🗄️  Usando banco de dados: ${DATABASE_CONFIG.provider}`);
console.log(`📁 Arquivo/URL: ${DATABASE_CONFIG.url}`);