import express from 'express';
import './config/env.dev';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import path from 'path';
import fs from 'fs';

import authRouter from './routes/auth';
import companyRouter from './routes/companies';
import inviteRouter from './routes/invites';
import specRouter from './routes/spec';

import { CORS_CONFIG, RATE_LIMIT_CONFIG } from './config';
import { JWT_CONFIG } from './config';
import { ResponseUtils } from './utils/response';
import { InviteService } from './services/inviteService';

const app = express();
const PORT = process.env.PORT || 3002; // Porta alternativa para evitar conflitos

if (!JWT_CONFIG.ACCESS_SECRET || !JWT_CONFIG.REFRESH_SECRET) {
  throw new Error('JWT secrets not configured');
}

app.use(helmet());
app.use(cors(CORS_CONFIG));
app.use(cookieParser());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

const limiter = rateLimit({
  windowMs: RATE_LIMIT_CONFIG.windowMs,
  max: RATE_LIMIT_CONFIG.max,
  message: RATE_LIMIT_CONFIG.message,
  standardHeaders: true,
  legacyHeaders: false,
});

if (process.env.NODE_ENV === 'production') {
  app.use(limiter);
}

if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads', { recursive: true });
}
if (!fs.existsSync('uploads/logos')) {
  fs.mkdirSync('uploads/logos', { recursive: true });
}
if (!fs.existsSync('uploads/avatars')) {
  fs.mkdirSync('uploads/avatars', { recursive: true });
}

app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

app.use('/api/auth', authRouter);
app.use('/api/companies', companyRouter);
app.use('/api/invites', inviteRouter);
app.use('/api', specRouter);
app.use('/api/docs', express.static(path.join(process.cwd(), 'api/docs')));

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.use((req, res) => {
  res.status(404).json(ResponseUtils.error('Route not found'));
});

app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  
  if (err.name === 'MulterError') {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json(ResponseUtils.error('File too large'));
    }
    return res.status(400).json(ResponseUtils.error('File upload error'));
  }

  res.status(500).json(ResponseUtils.error('Internal server error'));
});

setInterval(() => {
  InviteService.expireOldInvites();
}, 60 * 60 * 1000); // Run every hour

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
});

export default app;