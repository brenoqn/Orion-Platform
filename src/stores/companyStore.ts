import { create } from 'zustand';
import { Company } from '../types';

interface CompanyState {
  companies: Company[];
  selectedCompany: Company | null;
  isLoading: boolean;
  setCompanies: (companies: Company[]) => void;
  setSelectedCompany: (company: Company | null) => void;
  setLoading: (loading: boolean) => void;
  addCompany: (company: Company) => void;
  removeCompany: (companyId: string) => void;
}

export const useCompanyStore = create<CompanyState>()((set) => ({
  companies: [],
  selectedCompany: null,
  isLoading: false,
  setCompanies: (companies) => set({ companies }),
  setSelectedCompany: (company) => set({ selectedCompany: company }),
  setLoading: (loading) => set({ isLoading: loading }),
  addCompany: (company) => set((state) => ({
    companies: [company, ...state.companies]
  })),
  removeCompany: (companyId) => set((state) => ({
    companies: state.companies.filter(c => c.id !== companyId),
    selectedCompany: state.selectedCompany?.id === companyId ? null : state.selectedCompany
  })),
}));