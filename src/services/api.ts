import axios, { AxiosInstance } from 'axios';
import { ApiResponse } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: `${API_URL}/api`,
      withCredentials: true,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.client.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401 && error.config?.url !== '/auth/refresh') {
          if (!(error.config as any)._retry) {
            (error.config as any)._retry = true;
          } else {
            return Promise.reject(error);
          }
          try {
            await this.refreshToken();
            return this.client.request(error.config);
          } catch (refreshError) {
            return Promise.reject(refreshError);
          }
        }
        return Promise.reject(error);
      }
    );
  }

  private async refreshToken(): Promise<void> {
    await axios.post(`${API_URL}/api/auth/refresh`, undefined, {
      withCredentials: true,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  async signup(data: { email: string; password: string; name: string }): Promise<ApiResponse> {
    const response = await this.client.post('/auth/signup', data);
    return response.data;
  }

  async login(data: { email: string; password: string }): Promise<ApiResponse> {
    const response = await this.client.post('/auth/login', data);
    return response.data;
  }

  async logout(): Promise<ApiResponse> {
    const response = await this.client.post('/auth/logout');
    return response.data;
  }

  async getMe(): Promise<ApiResponse> {
    const response = await this.client.get('/auth/me');
    return response.data;
  }

  async createCompany(data: FormData): Promise<ApiResponse> {
    const response = await this.client.post('/companies', data, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  async updateCompanyLogo(id: string, data: FormData): Promise<ApiResponse> {
    const response = await this.client.patch(`/companies/${id}/logo`, data, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  async getCompanies(page = 1, limit = 10): Promise<ApiResponse> {
    const response = await this.client.get(`/companies?page=${page}&limit=${limit}`);
    return response.data;
  }

  async getCompany(id: string): Promise<ApiResponse> {
    const response = await this.client.get(`/companies/${id}`);
    return response.data;
  }

  async selectCompany(id: string): Promise<ApiResponse> {
    const response = await this.client.post(`/companies/${id}/select`);
    return response.data;
  }

  async updateCompanyLogo(id: string, data: FormData | File): Promise<ApiResponse> {
    const form = data instanceof FormData ? data : (() => { const f = new FormData(); f.append('logo', data); return f; })();
    const response = await this.client.patch(`/companies/${id}/logo`, form, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  async createInvite(companyId: string, data: { email: string; role?: string }): Promise<ApiResponse> {
    const response = await this.client.post(`/invites/company/${companyId}/invite`, data);
    return response.data;
  }

  async acceptInvite(token: string, data?: { email: string; password: string; name: string }): Promise<ApiResponse> {
    const response = await this.client.post(`/invites/accept-invite/${token}`, data);
    return response.data;
  }

  async declineInvite(token: string): Promise<ApiResponse> {
    const response = await this.client.post(`/invites/decline-invite/${token}`);
    return response.data;
  }

  async getCompanyInvites(companyId: string): Promise<ApiResponse> {
    const response = await this.client.get(`/invites/company/${companyId}/invites`);
    return response.data;
  }

  async getMyInvites(): Promise<ApiResponse> {
    const response = await this.client.get('/invites/my');
    return response.data;
  }

  async removeMember(companyId: string, memberId: string): Promise<ApiResponse> {
    const response = await this.client.delete(`/companies/${companyId}/members/${memberId}`);
    return response.data;
  }

  async updateMemberRole(companyId: string, memberId: string, role: string): Promise<ApiResponse> {
    const response = await this.client.patch(`/companies/${companyId}/members/${memberId}/role`, { role });
    return response.data;
  }

  async transferOwnership(companyId: string, newOwnerId: string): Promise<ApiResponse> {
    const response = await this.client.post(`/companies/${companyId}/transfer-ownership`, { newOwnerId });
    return response.data;
  }

  async deleteCompany(companyId: string): Promise<ApiResponse> {
    const response = await this.client.delete(`/companies/${companyId}`);
    return response.data;
  }
}

export const apiClient = new ApiClient();