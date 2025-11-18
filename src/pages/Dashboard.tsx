import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { useCompanyStore } from '../stores/companyStore';
import { apiClient } from '../services/api';
import { toast } from 'sonner';
import { Company } from '../types';

export function Dashboard() {
  const { user, setUser } = useAuthStore();
  const { companies, setCompanies, setSelectedCompany } = useCompanyStore();
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newCompanyName, setNewCompanyName] = useState('');
  const [newCompanyCnpj, setNewCompanyCnpj] = useState('');
  const [newCompanyLogo, setNewCompanyLogo] = useState<File | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(6);
  const [totalPages, setTotalPages] = useState(1);
  const navigate = useNavigate();

  useEffect(() => {
    loadCompanies();
  }, [page, limit]);

  const loadCompanies = async () => {
    try {
      const response = await apiClient.getCompanies(page, limit);
      if (response.success && response.data) {
        setCompanies(response.data.data);
        setTotalPages(response.data.totalPages || 1);
      }
    } catch (error) {
      toast.error('Falha ao carregar empresas');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompanyName.trim() || !newCompanyCnpj.trim()) return;

    setIsCreating(true);
    try {
      const formData = new FormData();
      formData.append('name', newCompanyName);
      formData.append('cnpj', newCompanyCnpj);
      if (newCompanyLogo) {
        formData.append('logo', newCompanyLogo);
      }

      const response = await apiClient.createCompany(formData);
      if (response.success && response.data?.company) {
        const newCompany = response.data.company;
        setCompanies([newCompany, ...companies]);
        setNewCompanyName('');
        setNewCompanyCnpj('');
        setShowCreateForm(false);
        toast.success('Empresa criada com sucesso!');
      } else {
        toast.error(response.message || response.error || 'Falha ao criar empresa');
      }
    } catch (error) {
      toast.error('Falha ao criar empresa');
    } finally {
      setIsCreating(false);
    }
  };

  const handleSelectCompany = async (company: Company) => {
    try {
      const response = await apiClient.selectCompany(company.id);
      if (response.success && response.data?.user) {
        setSelectedCompany(company);
        setUser(response.data.user);
        toast.success(`Alternado para ${company.name}`);
      }
    } catch (error) {
      toast.error('Failed to select company');
    }
  };

  const handleViewCompany = (companyId: string) => {
    navigate(`/company/${companyId}`);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Bem-vindo(a), {user?.name}!</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-300">Gerencie suas empresas e colabore com sua equipe.</p>
      </div>

      <div className="mb-6 flex justify-between items-center">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Suas empresas</h2>
        <button
          onClick={() => setShowCreateForm(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          Criar empresa
        </button>
      </div>

      {showCreateForm && (
        <div className="mb-6 bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Criar nova empresa</h3>
          <form onSubmit={handleCreateCompany} className="space-y-4">
            <div>
              <label htmlFor="companyName" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Nome da empresa
              </label>
              <input
                type="text"
                id="companyName"
                value={newCompanyName}
                onChange={(e) => setNewCompanyName(e.target.value)}
                className="mt-1 block w-full border border-gray-300 dark:border-gray-700 rounded-md shadow-sm py-2 px-3 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                placeholder="Digite o nome da empresa"
                required
              />
            </div>
            <div>
              <label htmlFor="companyCnpj" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                CNPJ
              </label>
              <input
                type="text"
                id="companyCnpj"
                value={newCompanyCnpj}
                onChange={(e) => setNewCompanyCnpj(e.target.value)}
                className="mt-1 block w-full border border-gray-300 dark:border-gray-700 rounded-md shadow-sm py-2 px-3 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                placeholder="Somente números"
                inputMode="numeric"
                pattern="\d{14}"
                title="Digite 14 números"
                required
              />
            </div>
            <div>
              <label htmlFor="companyLogo" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Logotipo (JPEG, PNG, GIF, WebP)
              </label>
              <input
                type="file"
                id="companyLogo"
                accept="image/*"
                onChange={(e) => setNewCompanyLogo(e.target.files?.[0] || null)}
                className="mt-1 block w-full text-sm text-gray-900 dark:text-gray-100 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-gray-100 dark:file:bg-gray-800 file:text-gray-700 dark:file:text-gray-200 hover:file:bg-gray-200 dark:hover:file:bg-gray-700"
              />
              {newCompanyLogo && (
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{newCompanyLogo.name}</p>
              )}
            </div>
            <div className="flex space-x-3">
              <button
                type="submit"
                disabled={isCreating}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
              >
                {isCreating ? 'Criando...' : 'Criar'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowCreateForm(false);
                  setNewCompanyName('');
                  setNewCompanyLogo(null);
                }}
                className="bg-gray-300 dark:bg-gray-700 text-gray-700 dark:text-gray-200 px-4 py-2 rounded-md hover:bg-gray-400 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 dark:focus:ring-gray-600"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {companies.map((company) => (
          <div key={company.id} className="bg-white dark:bg-gray-800 overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">{company.name}</h3>
                {company.userRole && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    {company.userRole}
                  </span>
                )}
              </div>
              
              {company.logo && (
                <img
                  src={company.logo}
                  alt={company.name}
                  className="w-16 h-16 rounded-lg mb-4 object-cover"
                />
              )}

              <div className="flex space-x-2">
                <button
                  onClick={() => handleSelectCompany(company)}
                  className={`flex-1 px-3 py-2 text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                    user?.activeCompanyId === company.id
                      ? 'bg-green-600 text-white'
                      : 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500'
                  }`}
                >
                  {user?.activeCompanyId === company.id ? 'Ativa' : 'Selecionar'}
                </button>
                <button
                  onClick={() => handleViewCompany(company.id)}
                  className="px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-800 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 dark:focus:ring-gray-600"
                >
                  Ver
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <label className="text-sm text-gray-600 dark:text-gray-300">Itens por página</label>
          <select
            value={limit}
            onChange={(e) => {
              setPage(1);
              setLimit(parseInt(e.target.value));
            }}
            className="border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-md px-2 py-1 text-sm"
          >
            <option value={6}>6</option>
            <option value={9}>9</option>
            <option value={12}>12</option>
          </select>
        </div>
        <div className="flex space-x-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
            className="px-3 py-2 text-sm rounded-md bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 disabled:opacity-50"
          >
            Anterior
          </button>
          <span className="text-sm text-gray-600 dark:text-gray-300">Página {page} de {totalPages}</span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages}
            className="px-3 py-2 text-sm rounded-md bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 disabled:opacity-50"
          >
            Próxima
          </button>
        </div>
      </div>

      {companies.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 dark:text-gray-400 mb-4">Você ainda não tem empresas.</p>
          <button
            onClick={() => setShowCreateForm(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Crie sua primeira empresa
          </button>
        </div>
      )}
    </div>
  );
}