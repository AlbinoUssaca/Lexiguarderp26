'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { AppLayout } from '@/components/dashboard/app-layout';
import { PremiumGate } from '@/components/ui/premium-gate';
import {
  TrendingUp,
  Plus,
  Loader2,
  AlertTriangle,
  CheckCircle,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { formatCurrency } from '@/lib/utils';
import toast from 'react-hot-toast';

const MONTHS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

export default function OrcamentoPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [budgets, setBudgets] = useState<any[]>([]);
  const [activeBudget, setActiveBudget] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showNewModal, setShowNewModal] = useState(false);
  const [newBudget, setNewBudget] = useState({ name: '', year: new Date().getFullYear().toString(), description: '' });

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login');
    if (status === 'authenticated') fetchBudgets();
  }, [status]);

  const fetchBudgets = async () => {
    try {
      const res = await fetch('/api/budget');
      const data = await res.json();
      setBudgets(data.budgets || []);
      if (data.budgets?.length > 0) setActiveBudget(data.budgets[0]);
    } catch { } finally { setIsLoading(false); }
  };

  const createBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/budget', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...newBudget, year: parseInt(newBudget.year) }),
    });
    if (res.ok) {
      toast.success('Orçamento criado');
      setShowNewModal(false);
      fetchBudgets();
    } else {
      toast.error('Erro ao criar orçamento');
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
          title="Orçamento e Planeamento Financeiro"
          description="Crie orçamentos anuais e mensais, compare com valores realizados e receba alertas automáticos de desvios."
        />
      </AppLayout>
    );
  }

  // Mock data for visualization
  const chartData = MONTHS.map((month, i) => ({
    month,
    orcamentado: activeBudget?.lines?.reduce((sum: number, l: any) => sum + (l[['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'][i]] || 0), 0) || 0,
    realizado: Math.random() * 500000,
  }));

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Orçamento e Planeamento</h1>
            <p className="text-gray-500 text-sm mt-1">Orçamentos anuais, mensais e acompanhamento de desvios</p>
          </div>
          <button
            onClick={() => setShowNewModal(true)}
            className="flex items-center gap-2 bg-[#1E3A5F] text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-[#0F2247] transition-colors"
          >
            <Plus className="w-4 h-4" />
            Novo Orçamento
          </button>
        </div>

        {budgets.length === 0 ? (
          <div className="text-center py-16 bg-white border border-gray-200 rounded-2xl">
            <TrendingUp className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-600 mb-2">Nenhum orçamento criado</h3>
            <p className="text-gray-400 mb-6">Crie o primeiro orçamento para acompanhar as metas financeiras.</p>
            <button
              onClick={() => setShowNewModal(true)}
              className="inline-flex items-center gap-2 bg-[#1E3A5F] text-white px-6 py-3 rounded-xl font-semibold"
            >
              <Plus className="w-4 h-4" />
              Criar Orçamento
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Budget selector */}
            {budgets.length > 1 && (
              <div className="flex gap-2">
                {budgets.map((b) => (
                  <button
                    key={b.id}
                    onClick={() => setActiveBudget(b)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                      activeBudget?.id === b.id
                        ? 'bg-[#1E3A5F] text-white'
                        : 'bg-white border border-gray-200 text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    {b.name} ({b.year})
                  </button>
                ))}
              </div>
            )}

            {/* Chart - Orçado vs Realizado */}
            <div className="bg-white border border-gray-200 rounded-2xl p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Orçado vs Realizado — {activeBudget?.year}</h3>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={chartData} margin={{ top: 5, right: 5, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94A3B8' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                  <Tooltip formatter={(v: any) => formatCurrency(v, 'MZN')} />
                  <Legend />
                  <Bar dataKey="orcamentado" name="Orçamentado" fill="#1E3A5F" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="realizado" name="Realizado" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Budget lines table */}
            {activeBudget?.lines?.length > 0 && (
              <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
                <div className="p-4 border-b border-gray-100">
                  <h3 className="font-semibold text-gray-900">Linhas do Orçamento</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="text-left px-4 py-2 text-xs font-medium text-gray-500 uppercase">Conta</th>
                        {MONTHS.map(m => (
                          <th key={m} className="text-right px-2 py-2 text-xs font-medium text-gray-500 uppercase">{m}</th>
                        ))}
                        <th className="text-right px-4 py-2 text-xs font-medium text-gray-500 uppercase">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {activeBudget.lines.map((line: any) => {
                        const months = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
                        const total = months.reduce((sum, m) => sum + (line[m] || 0), 0);
                        return (
                          <tr key={line.id} className="hover:bg-gray-50">
                            <td className="px-4 py-2">
                              <span className="font-mono text-[#1E3A5F] text-xs">{line.accountCode}</span>
                              <span className="ml-2 text-gray-700">{line.accountName}</span>
                            </td>
                            {months.map((m) => (
                              <td key={m} className="px-2 py-2 text-right text-gray-600 text-xs">
                                {line[m] > 0 ? formatCurrency(line[m], 'MZN') : '—'}
                              </td>
                            ))}
                            <td className="px-4 py-2 text-right font-semibold text-gray-900">
                              {formatCurrency(total, 'MZN')}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {showNewModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Novo Orçamento</h3>
            <form onSubmit={createBudget} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nome *</label>
                <input required type="text" value={newBudget.name} onChange={(e) => setNewBudget({...newBudget, name: e.target.value})}
                  placeholder="Ex: Orçamento 2026"
                  className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ano *</label>
                <input required type="number" value={newBudget.year} onChange={(e) => setNewBudget({...newBudget, year: e.target.value})}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Descrição</label>
                <textarea value={newBudget.description} onChange={(e) => setNewBudget({...newBudget, description: e.target.value})}
                  rows={3}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowNewModal(false)}
                  className="flex-1 border border-gray-300 text-gray-700 py-2.5 rounded-xl font-medium hover:bg-gray-50">
                  Cancelar
                </button>
                <button type="submit"
                  className="flex-1 bg-[#1E3A5F] text-white py-2.5 rounded-xl font-semibold hover:bg-[#0F2247]">
                  Criar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
