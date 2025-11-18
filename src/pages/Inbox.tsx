import { useEffect, useState } from 'react';
import { apiClient } from '../services/api';
import { Invite, InviteStatus, Role } from '../types';
import { toast } from 'sonner';
import { useAuthStore } from '../stores/authStore';

export function Inbox() {
  const [invites, setInvites] = useState<Invite[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuthStore();

  const loadInvites = async () => {
    try {
      const res = await apiClient.getMyInvites();
      const list = (res.data?.invites || []) as Invite[];
      setInvites(list);
    } catch (error) {
      toast.error('Falha ao carregar convites');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInvites();
  }, []);

  const handleAccept = async (token: string) => {
    try {
      await apiClient.acceptInvite(token);
      toast.success('Convite aceito com sucesso');
      await loadInvites();
    } catch (error) {
      toast.error('Falha ao aceitar convite');
    }
  };

  const handleDecline = async (token: string) => {
    try {
      await apiClient.declineInvite(token);
      toast.success('Convite recusado');
      await loadInvites();
    } catch (error) {
      toast.error('Falha ao recusar convite');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">Caixa de Mensagens</h1>
      </div>

      {loading ? (
        <div className="text-gray-500 dark:text-gray-400">Carregando...</div>
      ) : invites.length === 0 ? (
        <div className="text-gray-500 dark:text-gray-400">Nenhum convite pendente.</div>
      ) : (
        <ul className="space-y-4">
          {invites.map((inv) => (
            <li key={inv.id} className="bg-white dark:bg-gray-800 shadow-sm border border-gray-200 dark:border-gray-700 rounded p-4">
              <div className="flex justify-between items-center">
                <div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">Empresa</div>
                  <div className="text-base font-medium text-gray-900 dark:text-gray-100">{inv.company?.name}</div>
                  <div className="mt-1 text-sm text-gray-600 dark:text-gray-300">Papel: {inv.role}</div>
                  <div className="mt-1 text-xs text-red-600 dark:text-red-400">Expira em: {new Date(inv.expiresAt).toLocaleString()}</div>
                  <div className="mt-1 text-xs text-gray-500 dark:text-gray-400">Enviado por: {inv.sender?.name || inv.sender?.email}</div>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleAccept(inv.token)}
                    className="px-3 py-1.5 text-sm bg-indigo-600 text-white rounded hover:bg-indigo-700"
                  >
                    Aceitar
                  </button>
                  <button
                    onClick={() => handleDecline(inv.token)}
                    className="px-3 py-1.5 text-sm bg-red-600 text-white rounded hover:bg-red-700"
                  >
                    Negar
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}