'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { AppLayout } from '@/components/dashboard/app-layout';
import { PremiumGate } from '@/components/ui/premium-gate';
import {
  Building2,
  Plus,
  Loader2,
  Globe,
  Edit,
  Trash2,
  Users,
  CheckCircle,
} from 'lucide-react';
import { COUNTRIES } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function EmpresasPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [companies, setCompanies] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    name: '', taxId: '', country: 'MZ', currency: 'MZN',
    address: '', phone: '', email: '', industry: '',
  });

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login');
    if (status === 'authenticated') fetchCompanies();
  }, [status]);

  const fetchCompanies = async () => {
    try {
      const res = await fetch('/api/companies');
      const data = await res.json();
      setCompanies(data.companies || []);
    } catch { } finally { setIsLoading(false); }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/companies', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (res.ok) {
      toast.success('Empresa criada com sucesso');
      setShowModal(false);
      setForm({ name: '', taxId: '', country: 'MZ', currency: 'MZN', address: '', phone: '', email: '', industry: '' });
      fetchCompanies();
    } else {
      toast.error(data.error || 'Erro ao criar empresa');
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Tem a certeza que deseja eliminar "${name}"? Esta acção é irreversível.`)) return;
    const res = await fetch(`/api/companies/${id}`, { method: 'DELETE' });
    if (res.ok) {
      toast.success('Empresa eliminada');
      fetchCompanies();
    } else {
      const data = await res.json();
      toast.error(data.error || 'Erro ao eliminar empresa');
    }
  };

  if (status === 'loading' || isLoading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 text-[#1E3A5F] animate-spin" />
        </div>
      </AppLayout>
    );
  }

  if (session?.user?.plan !== 'PREMIUM') {
    return (
      <AppLayout>
        <PremiumGate
          title="Multi-Empresa"
          description="Gira múltiplas empresas numa única conta. Cada empresa tem o seu plano de contas, lançamentos e relatórios independentes."
        />
      </AppLayout>
    );
  }

  const getCountryName = (code: string) => COUNTRIES.find(c => c.code === code)?.name || code;

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Empresas</h1>
            <p className="text-gray-500 text-sm mt-1">Gestão de múltiplas empresas</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 bg-[#1E3A5F] text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-[#0F2247] transition-colors"
          >
            <Plus className="w-4 h-4" />
            Nova Empresa
          </button>
        </div>

        {companies.length === 0 ? (
          <div className="text-center py-16 bg-white border border-gray-200 rounded-2xl">
            <Building2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-600 mb-2">Nenhuma empresa</h3>
            <p className="text-gray-400 mb-6">Adicione a primeira empresa para começar.</p>
            <button
              onClick={() => setShowModal(true)}
              className="inline-flex items-center gap-2 bg-[#1E3A5F] text-white px-6 py-3 rounded-xl font-semibold"
            >
              <Plus className="w-4 h-4" />
              Criar Empresa
            </button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {companies.map((company) => (
              <div key={company.id} className="bg-white border border-gray-200 rounded-2xl p-6 hover-lift">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-[#1E3A5F]/10 rounded-xl flex items-center justify-center">
                    <Building2 className="w-6 h-6 text-[#1E3A5F]" />
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="text-gray-400 hover:text-[#1E3A5F] p-1">
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(company.id, company.name)}
                      className="text-gray-400 hover:text-red-500 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <h3 className="font-bold text-gray-900 mb-1">{company.name}</h3>
                {company.taxId && (
                  <p className="text-sm text-gray-500 mb-3">NUIT: {company.taxId}</p>
                )}
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Globe className="w-3.5 h-3.5" />
                    {getCountryName(company.country)} • {company.currency}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Users className="w-3.5 h-3.5" />
                    {company._count?.members || company.members?.length || 1} colaborador(es)
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <span className="inline-flex items-center gap-1 bg-green-50 text-green-700 text-xs font-medium px-2.5 py-1 rounded-full">
                    <CheckCircle className="w-3 h-3" /> Activa
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Nova Empresa</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nome da Empresa *</label>
                <input required type="text" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">NUIT / NIF</label>
                  <input type="text" value={form.taxId} onChange={(e) => setForm({...form, taxId: e.target.value})}
                    className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">País *</label>
                  <select value={form.country} onChange={(e) => {
                    const c = COUNTRIES.find(c => c.code === e.target.value);
                    setForm({...form, country: e.target.value, currency: c?.currency || 'USD'});
                  }}
                    className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]">
                    {COUNTRIES.map((c) => (
                      <option key={c.code} value={c.code}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Moeda</label>
                  <input type="text" value={form.currency} onChange={(e) => setForm({...form, currency: e.target.value})}
                    className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Sector</label>
                  <input type="text" value={form.industry} onChange={(e) => setForm({...form, industry: e.target.value})}
                    placeholder="Ex: Tecnologia"
                    className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Endereço</label>
                <input type="text" value={form.address} onChange={(e) => setForm({...form, address: e.target.value})}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input type="email" value={form.email} onChange={(e) => setForm({...form, email: e.target.value})}
                    className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Telefone</label>
                  <input type="tel" value={form.phone} onChange={(e) => setForm({...form, phone: e.target.value})}
                    className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]" />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)}
                  className="flex-1 border border-gray-300 text-gray-700 py-2.5 rounded-xl font-medium hover:bg-gray-50">
                  Cancelar
                </button>
                <button type="submit"
                  className="flex-1 bg-[#1E3A5F] text-white py-2.5 rounded-xl font-semibold hover:bg-[#0F2247]">
                  Criar Empresa
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
