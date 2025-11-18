import { useEffect } from 'react';
import { useAuthStore } from '../stores/authStore';
import { apiClient } from '../services/api';
import { Toaster } from 'sonner';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { setUser, setLoading } = useAuthStore();

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await apiClient.getMe();
        if (response.success && response.data?.user) {
          setUser(response.data.user);
        } else {
          setUser(null);
        }
      } catch (error: any) {
        const status = error?.response?.status;
        if (status !== 401) {
          console.error('Falha na verificação de autenticação:', error);
        }
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [setUser, setLoading]);

  return (
    <>
      {children}
      <Toaster position="top-right" />
    </>
  );
}