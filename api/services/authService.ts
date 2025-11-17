import { User, AuthUser, SignupDto, LoginDto, AuthTokens } from '../types';
import { UserRepository } from '../repositories/userRepository';
import { CompanyRepository } from '../repositories/companyRepository';
import { MembershipRepository } from '../repositories/membershipRepository';
import { AuthUtils } from '../utils/auth';
import { ResponseUtils, ErrorUtils } from '../utils/response';

export class AuthService {
  static async signup(signupData: SignupDto): Promise<{ user: AuthUser; tokens: AuthTokens }> {
    try {
      const existingUser = await UserRepository.findByEmail(signupData.email);
      
      if (existingUser) {
        throw new Error('User already exists');
      }

      const hashedPassword = AuthUtils.hashPassword(signupData.password);
      
      const user = await UserRepository.create({
        ...signupData,
        password: hashedPassword
      });

      const authUser = await UserRepository.findById(user.id);
      if (!authUser) {
        throw new Error('Failed to create user');
      }

      const tokens = AuthUtils.generateTokens({
        userId: user.id,
        email: user.email
      });

      return { user: authUser, tokens };
    } catch (error) {
      throw new Error(ErrorUtils.handle(error));
    }
  }

  static async login(loginData: LoginDto): Promise<{ user: AuthUser; tokens: AuthTokens }> {
    try {
      const user = await UserRepository.findByEmail(loginData.email);
      
      if (!user) {
        throw new Error('Invalid credentials');
      }

      const isPasswordValid = AuthUtils.comparePassword(loginData.password, user.password);
      
      if (!isPasswordValid) {
        throw new Error('Invalid credentials');
      }

      const authUser = await UserRepository.findById(user.id);
      if (!authUser) {
        throw new Error('User not found');
      }

      const tokens = AuthUtils.generateTokens({
        userId: user.id,
        email: user.email,
        activeCompanyId: authUser.activeCompanyId || undefined
      });

      return { user: authUser, tokens };
    } catch (error) {
      throw new Error(ErrorUtils.handle(error));
    }
  }

  static async refreshTokens(refreshToken: string): Promise<AuthTokens> {
    try {
      const decoded = AuthUtils.verifyRefreshToken(refreshToken);
      
      const user = await UserRepository.findById(decoded.userId);
      if (!user) {
        throw new Error('User not found');
      }

      const tokens = AuthUtils.generateTokens({
        userId: user.id,
        email: user.email,
        activeCompanyId: user.activeCompanyId || undefined
      });

      return tokens;
    } catch (error) {
      throw new Error(ErrorUtils.handle(error));
    }
  }

  static async getMe(userId: string): Promise<AuthUser> {
    try {
      const user = await UserRepository.findById(userId);
      
      if (!user) {
        throw new Error('User not found');
      }

      return user;
    } catch (error) {
      throw new Error(ErrorUtils.handle(error));
    }
  }
}