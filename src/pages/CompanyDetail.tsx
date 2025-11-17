import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { apiClient } from '../services/api';
import { toast } from 'sonner';
import { Role } from '../types';

interface CompanyWithMembers {
  id: string;
  name: string;
  logo?: string;
  memberships: Array<{
    id: string;
    role: Role;
    user: {
      id: string;
      email: string;
      name: string;
      avatar?: string;
      createdAt: string;
    };
  }>;
}

export function CompanyDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuthStore();
  const [company, setCompany] = useState<CompanyWithMembers | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<Role>(Role.MEMBER);
  const [isInviting, setIsInviting] = useState(false);

  useEffect(() => {
    if (id) {
      loadCompany();
    }
  }, [id]);

  const loadCompany = async () => {
    try {
      const response = await apiClient.getCompany(id!);
      if (response.success && response.data?.company) {
        setCompany(response.data.company);
      }
    } catch (error) {
      toast.error('Falha ao carregar detalhes da empresa');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;

    setIsInviting(true);
    try {
      const response = await apiClient.createInvite(id!, {
        email: inviteEmail,
        role: inviteRole
      });

      if (response.success) {
        setInviteEmail('');
        setShowInviteForm(false);
        toast.success('Convite enviado com sucesso!');
      } else {
        toast.error(response.message || response.error || 'Falha ao enviar convite');
      }
    } catch (error) {
      toast.error('Falha ao enviar convite');
    } finally {
      setIsInviting(false);
    }
  };

  const handleRemoveMember = async (memberId: string, memberName: string) => {
    if (!confirm(`Tem certeza que deseja remover ${memberName} desta empresa?`)) {
      return;
    }

    try {
      const response = await apiClient.removeMember(id!, memberId);
      if (response.success) {
        loadCompany();
        toast.success('Membro removido com sucesso');
      } else {
        toast.error(response.message || response.error || 'Falha ao remover membro');
      }
    } catch (error) {
      toast.error('Falha ao remover membro');
    }
  };

  const getUserRole = (): Role | null => {
    if (!user || !company) return null;
    const membership = company.memberships.find(m => m.user.id === user.id);
    return membership?.role || null;
  };

  const canInvite = (): boolean => {
    const role = getUserRole();
    return role === Role.OWNER || role === Role.ADMIN;
  };

  const canRemoveMember = (memberRole: Role): boolean => {
    const userRole = getUserRole();
    if (userRole === Role.OWNER) return memberRole !== Role.OWNER;
    if (userRole === Role.ADMIN) return memberRole === Role.MEMBER;
    return false;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!company) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <p className="text-center text-gray-500">Empresa não encontrada</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          {company.logo && (
            <img
              src={company.logo}
              alt={company.name}
              className="w-16 h-16 rounded-lg object-cover"
            />
          )}
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{company.name}</h1>
            <p className="text-gray-600">Gestão da empresa</p>
          </div>
        </div>
        
        {canInvite() && (
          <button
            onClick={() => setShowInviteForm(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Convidar usuário
          </button>
        )}
      </div>

      {showInviteForm && (
        <div className="mb-8 bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Convidar novo usuário</h3>
          <form onSubmit={handleInvite} className="space-y-4">
            <div>
              <label htmlFor="inviteEmail" className="block text-sm font-medium text-gray-700">
                E-mail
              </label>
              <input
                type="email"
                id="inviteEmail"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                placeholder="Digite o e-mail"
                required
              />
            </div>
            <div>
              <label htmlFor="inviteRole" className="block text-sm font-medium text-gray-700">
                Papel
              </label>
              <select
                id="inviteRole"
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value as Role)}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              >
                <option value={Role.MEMBER}>Membro</option>
                {getUserRole() === Role.OWNER && <option value={Role.ADMIN}>Admin</option>}
                {getUserRole() === Role.OWNER && <option value={Role.OWNER}>Proprietário</option>}
              </select>
            </div>
            <div className="flex space-x-3">
              <button
                type="submit"
                disabled={isInviting}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
              >
                {isInviting ? 'Enviando...' : 'Enviar convite'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowInviteForm(false);
                  setInviteEmail('');
                }}
                className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Membros da equipe</h3>
          <p className="mt-1 text-sm text-gray-600">
            {company.memberships.length} membro{company.memberships.length !== 1 ? 's' : ''}
          </p>
        </div>
        <ul className="divide-y divide-gray-200">
          {company.memberships.map((membership) => (
            <li key={membership.id} className="px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  {membership.user.avatar && (
                    <img
                      src={membership.user.avatar}
                      alt={membership.user.name}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                  )}
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {membership.user.name}
                    </p>
                    <p className="text-sm text-gray-500">
                      {membership.user.email}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    membership.role === Role.OWNER
                      ? 'bg-red-100 text-red-800'
                      : membership.role === Role.ADMIN
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-green-100 text-green-800'
                  }`}>
                    {membership.role}
                  </span>
                  {canRemoveMember(membership.role) && (
                    <button
                      onClick={() => handleRemoveMember(membership.user.id, membership.user.name)}
                      className="text-red-600 hover:text-red-900 text-sm font-medium"
                    >
                      Remover
                    </button>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}