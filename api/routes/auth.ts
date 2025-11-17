import { Router } from 'express';
import { AuthController } from '../controllers/authController';
import { AuthMiddleware } from '../middleware/auth';
import { InviteController } from '../controllers/inviteController';
import { ValidationMiddleware } from '../middleware/validation';
import { rateLimit } from 'express-rate-limit';
import { AUTH_RATE_LIMIT } from '../config';

const authRouter = Router();

const authLimiter = rateLimit({
  windowMs: AUTH_RATE_LIMIT.windowMs,
  max: AUTH_RATE_LIMIT.max,
  message: AUTH_RATE_LIMIT.message,
  standardHeaders: true,
  legacyHeaders: false,
});

authRouter.post('/signup', authLimiter, ValidationMiddleware.validateSignup, AuthController.signup);
authRouter.post('/login', authLimiter, ValidationMiddleware.validateLogin, AuthController.login);
authRouter.post('/logout', AuthController.logout);
authRouter.post('/refresh', AuthController.refresh);
authRouter.get('/me', AuthMiddleware.authenticate, AuthController.me);
authRouter.post('/accept-invite', InviteController.acceptInviteBody);

export default authRouter;