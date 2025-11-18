export const JWT_CONFIG = {
  ACCESS_SECRET: process.env.JWT_SECRET as string,
  REFRESH_SECRET: process.env.JWT_REFRESH_SECRET as string,
  ACCESS_EXPIRES_IN: '15m',
  REFRESH_EXPIRES_IN: '7d'
};

export const CORS_CONFIG = {
  origin:
    process.env.NODE_ENV === 'production'
      ? ['https://yourdomain.com']
      : (process.env.CLIENT_URL
          ? [process.env.CLIENT_URL]
          : ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175']),
  credentials: true
};

const IS_PROD = process.env.NODE_ENV === 'production';

export const RATE_LIMIT_CONFIG = {
  windowMs: 15 * 60 * 1000,
  max: IS_PROD ? 100 : 1000,
  message: 'Muitas requisições deste IP, tente novamente mais tarde.'
};

export const AUTH_RATE_LIMIT = {
  windowMs: 15 * 60 * 1000,
  max: IS_PROD ? 5 : 50,
  message: 'Muitas tentativas de autenticação, tente novamente mais tarde.'
};

export const UPLOAD_CONFIG = {
  MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
  ALLOWED_MIME_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
  UPLOAD_DIR: 'uploads'
};

export const PAGINATION_CONFIG = {
  DEFAULT_LIMIT: parseInt(process.env.DEFAULT_PAGE_LIMIT || '10'),
  MAX_LIMIT: parseInt(process.env.MAX_PAGE_LIMIT || '50')
};