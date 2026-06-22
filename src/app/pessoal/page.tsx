'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { AppLayout } from '@/components/dashboard/app-layout';
import { PremiumGate } from '@/components/ui/premium-gate';
import {
  Users,
  Plus,
  Loader2,
  Edit,
  Trash2,
  CheckCircle,
  Clock,
  DollarSign,
  UserCheck,
} from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function PessoalPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [employees, setEmployees] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'employees' | 'payroll'>('employees');
  const [form, setForm] = useState({
    name: '', email: '', phone: '', position: '', department: '',
    salary: '', hireDate: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login');
    if (status === 'authenticated') fetchEmployees();
  }, [status]);

  const fetchEmployees = async () => {
    try {
      const res = await fetch('/api/payroll/employees');
      const data = await res.json();
      setEmployees(data.employees || []);
    } catch { } finally { setIsLoading(false); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/payroll/employees', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, salary: parseFloat(form.salary) }),
    });
    if (res.ok) {
      toast.success('Colaborador adicionado');
      setShowModal(false);
      fetchEmployees();
    } else {
      toast.error('Erro ao adicionar colaborador');
    }
  };

  const processPayroll = async (month: number, year: number) => {
    const res = await fetch('/api/payroll/process', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ month, year }),
    });
    if (res.ok) {
      toast.success('Processamento de salários concluído');
    } else {
      toast.error('Erro no processamento');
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
          title="Pessoal e Payroll"
          description="Gira colaboradores, calcule salários automaticamente com impostos e INSS, e processe a folha de pagamentos."
        />
      </AppLayout>
    );
  }

  const totalPayroll = employees.filter(e => e.isActive).reduce((sum, e) => sum + e.salary, 0);

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Pessoal e Payroll</h1>
            <p className="text-gray-500 text-sm mt-1">Gestão de colaboradores e processamento de salários</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 bg-[#1E3A5F] text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-[#0F2247] transition-colors"
          >
            <Plus className="w-4 h-4" />
            Novo Colaborador
          </button>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-gray-200 rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-2">
              <Users className="w-4 h-4 text-blue-500" />
              <p className="text-sm text-gray-500">Total Colaboradores</p>
            </div>
            <p className="text-2xl font-bold text-gray-900">{employees.length}</p>
          </div>
          <div className="bg-white border border-gray-200 rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-2">
              <UserCheck className="w-4 h-4 text-green-500" />
              <p className="text-sm text-gray-500">Activos</p>
            </div>
            <p className="text-2xl font-bold text-gray-900">{employees.filter(e => e.isActive).length}</p>
          </div>
          <div className="bg-white border border-gray-200 rounded-2xl p-5 lg:col-span-2">
            <div className="flex items-center gap-2 mb-2">
              <DollarSign className="w-4 h-4 text-amber-500" />
              <p className="text-sm text-gray-500">Massa Salarial Bruta/Mês</p>
            </div>
            <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalPayroll, 'MZN')}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit">
          {[
            { id: 'employees', label: 'Colaboradores' },
            { id: 'payroll', label: 'Processamento' },
          ].map(({ id, label }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id as any)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === id ? 'bg-white text-[#1E3A5F] shadow-sm' : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {activeTab === 'employees' && (
          <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
            {employees.length === 0 ? (
              <div className="text-center py-16">
                <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-600 mb-2">Nenhum colaborador</h3>
                <p className="text-gray-400 mb-6">Adicione o primeiro colaborador para começar.</p>
                <button
                  onClick={() => setShowModal(true)}
                  className="inline-flex items-center gap-2 bg-[#1E3A5F] text-white px-6 py-3 rounded-xl font-semibold"
                >
                  <Plus className="w-4 h-4" />
                  Adicionar Colaborador
                </button>
              </div>
            ) : (
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Nome</th>
                    <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Cargo</th>
                    <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Departamento</th>
                    <th className="text-right px-6 py-3 text-xs font-medium text-gray-500 uppercase">Salário Bruto</th>
                    <th className="text-center px-6 py-3 text-xs font-medium text-gray-500 uppercase">Estado</th>
                    <th className="px-6 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {employees.map((emp) => (
                    <tr key={emp.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-[#1E3A5F]/10 rounded-full flex items-center justify-center">
                            <span className="text-[#1E3A5F] font-bold text-sm">{emp.name.charAt(0)}</span>
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{emp.name}</p>
                            <p className="text-xs text-gray-400">{emp.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">{emp.position || '—'}</td>
                      <td className="px-6 py-4 text-sm text-gray-700">{emp.department || '—'}</td>
                      <td className="px-6 py-4 text-right font-semibold text-gray-900">
                        {formatCurrency(emp.salary, emp.currency)}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                          emp.isActive ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-500'
                        }`}>
                          {emp.isActive ? <><CheckCircle className="w-3 h-3" /> Activo</> : 'Inactivo'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <button className="text-gray-400 hover:text-[#1E3A5F] p-1">
                          <Edit className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {activeTab === 'payroll' && (
          <div className="bg-white border border-gray-200 rounded-2xl p-6">
            <h3 className="font-semibold text-gray-900 mb-6">Processar Salários</h3>
            <div className="grid sm:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mês</label>
                <select className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]">
                  {['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'].map((m, i) => (
                    <option key={i} value={i+1}>{m}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ano</label>
                <select className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]">
                  {[2024, 2025, 2026].map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="bg-gray-50 rounded-xl p-4 mb-6">
              <h4 className="font-medium text-gray-700 mb-3">Resumo do Processamento</h4>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Colaboradores activos</span>
                  <span className="font-medium">{employees.filter(e => e.isActive).length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Massa salarial bruta</span>
                  <span className="font-medium">{formatCurrency(totalPayroll, 'MZN')}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">INSS Empregado (3%)</span>
                  <span className="font-medium text-red-600">- {formatCurrency(totalPayroll * 0.03, 'MZN')}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">INSS Entidade (4%)</span>
                  <span className="font-medium text-red-600">- {formatCurrency(totalPayroll * 0.04, 'MZN')}</span>
                </div>
                <div className="border-t border-gray-200 pt-2 flex justify-between text-sm font-semibold">
                  <span className="text-gray-700">Total a pagar</span>
                  <span className="text-gray-900">{formatCurrency(totalPayroll * 0.97, 'MZN')}</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => processPayroll(new Date().getMonth() + 1, new Date().getFullYear())}
              className="w-full bg-[#1E3A5F] text-white py-3 rounded-xl font-semibold hover:bg-[#0F2247] transition-colors"
            >
              Processar e Gerar Recibos
            </button>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Novo Colaborador</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nome Completo *</label>
                  <input required type="text" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})}
                    className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]" />
                </div>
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
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Cargo</label>
                  <input type="text" value={form.position} onChange={(e) => setForm({...form, position: e.target.value})}
                    className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Departamento</label>
                  <input type="text" value={form.department} onChange={(e) => setForm({...form, department: e.target.value})}
                    className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Salário Bruto *</label>
                  <input required type="number" step="0.01" value={form.salary} onChange={(e) => setForm({...form, salary: e.target.value})}
                    className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Data de Admissão *</label>
                  <input required type="date" value={form.hireDate} onChange={(e) => setForm({...form, hireDate: e.target.value})}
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
                  Adicionar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
