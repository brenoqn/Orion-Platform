import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { apiClient } from '../services/api';
import { toast } from 'sonner';
import { toggleDarkMode } from '../utils/theme';
import { useEffect, useState } from 'react';

export function Header() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [pendingCount, setPendingCount] = useState(0);

  const handleLogout = async () => {
    try {
      await apiClient.logout();
      logout();
      navigate('/login');
      toast.success('Logout realizado com sucesso');
    } catch (error) {
      toast.error('Falha ao sair');
    }
  };

  const loadPending = async () => {
    try {
      const res = await apiClient.getMyInvites();
      const list = (res.data?.invites || []) as any[];
      setPendingCount(list.length);
    } catch (_) {}
  };

  useEffect(() => {
    loadPending();
  }, [location.pathname]);

  useEffect(() => {
    const onFocus = () => loadPending();
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, []);

  return (
    <header className="bg-white dark:bg-gray-900 shadow-sm border-b dark:border-gray-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link to="/dashboard" className="text-xl font-bold text-gray-900 dark:text-gray-100">
              Orion Platform
            </Link>
            {user?.activeCompany && (
              <div className="ml-6 flex items-center space-x-2">
                <span className="text-sm text-gray-500 dark:text-gray-400">Ativa:</span>
                <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  {user.activeCompany.name}
                </span>
              </div>
            )}
          </div>
          
          <div className="flex items-center space-x-4">
            <Link
              to="/inbox"
              className="flex items-center text-sm text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
              aria-label="Inbox"
            >
              <span className="material-symbols-outlined text-[20px]">mail</span>
              <span className="ml-2">Inbox</span>
              {pendingCount > 0 && (
                <span
                  className="ml-2 inline-flex items-center justify-center rounded-full bg-red-600 text-white text-xs font-semibold px-2 py-0.5"
                  title="Pendências"
                >
                  {pendingCount}
                </span>
              )}
            </Link>
            <button
              onClick={toggleDarkMode}
              className="flex items-center text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              aria-label="Alternar tema"
              title="Alternar tema"
            >
              <span className="material-symbols-outlined block dark:hidden text-[20px]">dark_mode</span>
              <span className="material-symbols-outlined hidden dark:block text-[20px]">light_mode</span>
            </button>
            <span className="text-sm text-gray-700 dark:text-gray-300">{user?.name}</span>
            <button
              onClick={handleLogout}
              className="text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            >
              Sair
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}