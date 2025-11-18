import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { apiClient } from '../services/api';
import { toast } from 'sonner';
import { Role } from '../types';
import { BackButton } from '../components/BackButton';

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

interface PendingInvite {
  id: string;
  email: string;
  role: Role;
  status: 'PENDING' | 'ACCEPTED' | 'EXPIRED' | 'REVOKED';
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
  const [pendingInvites, setPendingInvites] = useState<PendingInvite[]>([]);
  const [showLogoForm, setShowLogoForm] = useState(false);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [isUpdatingLogo, setIsUpdatingLogo] = useState(false);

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
        setPendingInvites((response.data.pendingInvites || []).filter((i: any) => i.status === 'PENDING'));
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
        toast.success(response.message || 'Convite enviado com sucesso!');
        await loadCompany();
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

  const canUpdateLogo = (): boolean => {
    const role = getUserRole();
    return role === Role.OWNER || role === Role.ADMIN;
  };

  const canRemoveMember = (memberRole: Role): boolean => {
    const userRole = getUserRole();
    if (userRole === Role.OWNER) return memberRole !== Role.OWNER;
    if (userRole === Role.ADMIN) return memberRole === Role.MEMBER;
    return false;
  };

  const canChangeRole = (memberRole: Role): boolean => {
    const userRole = getUserRole();
    if (userRole === Role.OWNER) return memberRole !== Role.OWNER; // não altera OWNER aqui
    if (userRole === Role.ADMIN) return memberRole === Role.MEMBER; // admin só altera MEMBER
    return false;
  };

  const handleChangeRole = async (memberId: string, nextRole: Role) => {
    try {
      const response = await apiClient.updateMemberRole(id!, memberId, nextRole);
      if (response.success) {
        await loadCompany();
        toast.success('Papel atualizado');
      } else {
        toast.error(response.message || response.error || 'Falha ao atualizar papel');
      }
    } catch (error) {
      toast.error('Falha ao atualizar papel');
    }
  };

  const handleUpdateLogo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!logoFile || !id) return;
    setIsUpdatingLogo(true);
    try {
      const formData = new FormData();
      formData.append('logo', logoFile);
      const response = await apiClient.updateCompanyLogo(id, formData);
      if (response.success) {
        setShowLogoForm(false);
        setLogoFile(null);
        await loadCompany();
        toast.success('Logotipo atualizado');
      } else {
        toast.error(response.message || response.error || 'Falha ao atualizar logotipo');
      }
    } catch (error) {
      toast.error('Falha ao atualizar logotipo');
    } finally {
      setIsUpdatingLogo(false);
    }
  };

  const handleTransferOwnership = async (memberId: string, memberName: string) => {
    if (!confirm(`Transferir propriedade para ${memberName}?`)) return;
    try {
      const response = await apiClient.transferOwnership(id!, memberId);
      if (response.success) {
        await loadCompany();
        toast.success('Propriedade transferida');
      } else {
        toast.error(response.message || response.error || 'Falha ao transferir propriedade');
      }
    } catch (error) {
      toast.error('Falha ao transferir propriedade');
    }
  };

  const handleDeleteCompany = async () => {
    if (!confirm('Tem certeza que deseja apagar esta empresa? Esta ação é permanente.')) return;
    try {
      const response = await apiClient.deleteCompany(id!);
      if (response.success || !response.error) {
        toast.success('Empresa apagada');
        window.location.href = '/';
      } else {
        toast.error(response.message || response.error || 'Falha ao apagar empresa');
      }
    } catch (error) {
      toast.error('Falha ao apagar empresa');
    }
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
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <BackButton />
          <nav aria-label="Breadcrumb" className="text-sm text-gray-600 dark:text-gray-300">
            <ol className="inline-flex items-center space-x-1">
              <li>
                <Link to="/dashboard" className="hover:underline">Dashboard</Link>
              </li>
              <li className="text-gray-400 dark:text-gray-500">/</li>
              <li className="text-gray-900 dark:text-gray-100">Empresa</li>
            </ol>
          </nav>
        </div>
      </div>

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
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">{company.name}</h1>
            <p className="text-gray-600 dark:text-gray-300">Gestão da empresa</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          {canInvite() && (
            <button
              onClick={() => setShowInviteForm(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Convidar usuário
            </button>
          )}
          {canUpdateLogo() && (
            <button
              onClick={() => setShowLogoForm(true)}
              className="bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 px-4 py-2 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 dark:focus:ring-gray-600"
            >
              Alterar logo
            </button>
          )}
          {getUserRole() === Role.OWNER && (
            <button
              onClick={handleDeleteCompany}
              className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
            >
              Apagar empresa
            </button>
          )}
        </div>
      </div>

      {showInviteForm && (
        <div className="mb-8 bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Convidar novo usuário</h3>
          <form onSubmit={handleInvite} className="space-y-4">
            <div>
              <label htmlFor="inviteEmail" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                E-mail
              </label>
              <input
                type="email"
                id="inviteEmail"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                className="mt-1 block w-full border border-gray-300 dark:border-gray-700 rounded-md shadow-sm py-2 px-3 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                placeholder="Digite o e-mail"
                required
              />
            </div>
            <div>
              <label htmlFor="inviteRole" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Papel
              </label>
              <select
                id="inviteRole"
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value as Role)}
                className="mt-1 block w-full border border-gray-300 dark:border-gray-700 rounded-md shadow-sm py-2 px-3 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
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
                className="bg-gray-300 dark:bg-gray-700 text-gray-700 dark:text-gray-200 px-4 py-2 rounded-md hover:bg-gray-400 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 dark:focus:ring-gray-600"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {showLogoForm && canUpdateLogo() && (
        <div className="mb-8 bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Atualizar logotipo</h3>
          <form onSubmit={handleUpdateLogo} className="space-y-4">
            <div>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
                className="mt-1 block w-full text-sm text-gray-900 dark:text-gray-100 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-gray-100 dark:file:bg-gray-800 file:text-gray-700 dark:file:text-gray-200 hover:file:bg-gray-200 dark:hover:file:bg-gray-700"
              />
              {logoFile && (
                <div className="mt-2 flex items-center space-x-3">
                  <img
                    src={URL.createObjectURL(logoFile)}
                    alt="Prévia do logo"
                    className="w-16 h-16 rounded-lg object-cover"
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400">{logoFile.name}</p>
                </div>
              )}
            </div>
            <div className="flex space-x-3">
              <button
                type="submit"
                disabled={isUpdatingLogo || !logoFile}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
              >
                {isUpdatingLogo ? 'Atualizando...' : 'Salvar logo'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowLogoForm(false);
                  setLogoFile(null);
                }}
                className="bg-gray-300 dark:bg-gray-700 text-gray-700 dark:text-gray-200 px-4 py-2 rounded-md hover:bg-gray-400 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 dark:focus:ring-gray-600"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white dark:bg-gray-800 shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">Membros da equipe</h3>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
            {company.memberships.length + pendingInvites.length} membro{(company.memberships.length + pendingInvites.length) !== 1 ? 's' : ''}
          </p>
        </div>
        <ul className="divide-y divide-gray-200 dark:divide-gray-700">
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
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {membership.user.name}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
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
                  {canChangeRole(membership.role) && (
                    <select
                      value={membership.role}
                      onChange={(e) => handleChangeRole(membership.user.id, e.target.value as Role)}
                      className="text-sm border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-md px-2 py-1"
                    >
                      <option value={Role.MEMBER}>Membro</option>
                      {(getUserRole() === Role.OWNER) && <option value={Role.ADMIN}>Admin</option>}
                    </select>
                  )}
                  {canRemoveMember(membership.role) && (
                    <button
                      onClick={() => handleRemoveMember(membership.user.id, membership.user.name)}
                      className="text-red-600 hover:text-red-900 text-sm font-medium"
                    >
                      Remover
                    </button>
                  )}
                  {getUserRole() === Role.OWNER && membership.role !== Role.OWNER && (
                    <button
                      onClick={() => handleTransferOwnership(membership.user.id, membership.user.name)}
                      className="text-blue-500 hover:text-blue-600 text-sm font-medium"
                    >
                      Transferir propriedade
                    </button>
                  )}
                </div>
              </div>
            </li>
          ))}
          {pendingInvites.map((invite) => (
            <li key={`invite-${invite.id}`} className="px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {invite.email}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Convite pendente
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    PENDENTE
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}