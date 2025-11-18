export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  activeCompanyId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Company {
  id: string;
  name: string;
  cnpj?: string;
  logo?: string;
  createdAt: string;
  updatedAt: string;
  userRole?: string;
}

export enum Role {
  OWNER = 'OWNER',
  ADMIN = 'ADMIN',
  MEMBER = 'MEMBER'
}

export enum InviteStatus {
  PENDING = 'PENDING',
  ACCEPTED = 'ACCEPTED',
  EXPIRED = 'EXPIRED'
}

export interface Membership {
  id: string;
  userId: string;
  companyId: string;
  role: Role;
  createdAt: string;
  updatedAt: string;
  user?: User;
}

export interface Invite {
  id: string;
  email: string;
  token: string;
  companyId: string;
  senderId: string;
  role: Role;
  status: InviteStatus;
  expiresAt: string;
  createdAt: string;
  updatedAt: string;
  sender?: User;
  company?: Company;
}

export interface AuthUser extends User {
  activeCompany?: Company;
  memberships: Array<Membership & { company: Company }>;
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

export interface SignupData {
  email: string;
  password: string;
  name: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface CreateCompanyData {
  name: string;
  cnpj: string;
  logo?: File;
}

export interface InviteUserData {
  email: string;
  role?: Role;
}