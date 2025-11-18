export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  activeCompanyId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Company {
  id: string;
  name: string;
  logo?: string;
  createdAt: Date;
  updatedAt: Date;
}

export enum Role {
  OWNER = 'OWNER',
  ADMIN = 'ADMIN',
  MEMBER = 'MEMBER'
}

export interface Membership {
  id: string;
  userId: string;
  companyId: string;
  role: Role;
  createdAt: Date;
  updatedAt: Date;
}

export enum InviteStatus {
  PENDING = 'PENDING',
  ACCEPTED = 'ACCEPTED',
  EXPIRED = 'EXPIRED'
}

export interface Invite {
  id: string;
  email: string;
  token: string;
  companyId: string;
  senderId: string;
  role: Role;
  status: InviteStatus;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthUser extends User {
  activeCompany?: Company;
  memberships: Array<Membership & { company: Company }>;
}

export interface JWTPayload {
  userId: string;
  email: string;
  activeCompanyId?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T = any> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CreateCompanyDto {
  name: string;
  logo?: File;
}

export interface InviteUserDto {
  email: string;
  role?: Role;
}

export interface SignupDto {
  email: string;
  password: string;
  name: string;
}

export interface LoginDto {
  email: string;
  password: string;
}