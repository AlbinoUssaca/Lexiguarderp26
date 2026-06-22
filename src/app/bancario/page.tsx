'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { AppLayout } from '@/components/dashboard/app-layout';
import { PremiumGate } from '@/components/ui/premium-gate';
import {
  Landmark,
  Plus,
  Upload,
  RefreshCw,
  CheckCircle,
  XCircle,
  AlertCircle,
  TrendingUp,
  TrendingDown,
  Loader2,
} from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function BancarioPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [bankAccounts, setBankAccounts] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [selectedAccount, setSelectedAccount] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newAccount, setNewAccount] = useState({ name: '', bankName: '', accountNumber: '', currency: 'MZN' });

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login');
    if (status === 'authenticated') fetchBankAccounts();
  }, [status]);

  const fetchBankAccounts = async () => {
    try {
      const res = await fetch('/api/banking');
      const data = await res.json();
      setBankAccounts(data.accounts || []);
      if (data.accounts?.length > 0) {
        setSelectedAccount(data.accounts[0].id);
        fetchTransactions(data.accounts[0].id);
      }
    } catch { } finally { setIsLoading(false); }
  };

  const fetchTransactions = async (accountId: string) => {
    const res = await fetch(`/api/banking/transactions?accountId=${accountId}`);
    const data = await res.json();
    setTransactions(data.transactions || []);
  };

  const handleAddAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/banking', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newAccount),
    });
    if (res.ok) {
      toast.success('Conta bancária adicionada');
      setShowAddModal(false);
      fetchBankAccounts();
    } else {
      toast.error('Erro ao adicionar conta');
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
          title="Reconciliação Bancária com IA"
          description="Faça upload de extractos bancários e a nossa IA reconcilia automaticamente com os seus lançamentos contabilísticos."
        />
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Reconciliação Bancária</h1>
            <p className="text-gray-500 text-sm mt-1">Contas bancárias e reconciliação automática com IA</p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 bg-[#1E3A5F] text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-[#0F2247] transition-colors"
          >
            <Plus className="w-4 h-4" />
            Nova Conta
          </button>
        </div>

        {bankAccounts.length === 0 ? (
          <div className="text-center py-16 bg-white border border-gray-200 rounded-2xl">
            <Landmark className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-600 mb-2">Nenhuma conta bancária</h3>
            <p className="text-gray-400 mb-6">Adicione a sua primeira conta bancária para começar a reconciliação.</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-2 bg-[#1E3A5F] text-white px-6 py-3 rounded-xl font-semibold"
            >
              <Plus className="w-4 h-4" />
              Adicionar Conta Bancária
            </button>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Bank accounts list */}
            <div className="space-y-3">
              {bankAccounts.map((acc) => (
                <button
                  key={acc.id}
                  onClick={() => { setSelectedAccount(acc.id); fetchTransactions(acc.id); }}
                  className={`w-full text-left p-4 rounded-2xl border-2 transition-all ${
                    selectedAccount === acc.id
                      ? 'border-[#1E3A5F] bg-[#1E3A5F]/5'
                      : 'border-gray-200 bg-white hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-[#1E3A5F]/10 rounded-xl flex items-center justify-center">
                      <Landmark className="w-5 h-5 text-[#1E3A5F]" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{acc.name}</p>
                      <p className="text-xs text-gray-500">{acc.bankName}</p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-sm text-gray-500">Saldo</span>
                    <span className="font-bold text-gray-900">{formatCurrency(acc.balance, acc.currency)}</span>
                  </div>
                </button>
              ))}
            </div>

            {/* Transactions */}
            <div className="lg:col-span-2 bg-white border border-gray-200 rounded-2xl">
              <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                <h3 className="font-semibold text-gray-900">Movimentos Bancários</h3>
                <div className="flex items-center gap-2">
                  <label className="flex items-center gap-1 text-sm text-[#1E3A5F] cursor-pointer hover:underline">
                    <Upload className="w-4 h-4" />
                    Importar CSV/OFX
                    <input type="file" accept=".csv,.ofx" className="hidden" />
                  </label>
                </div>
              </div>

              {transactions.length === 0 ? (
                <div className="text-center py-12">
                  <RefreshCw className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-400">Importe um extracto bancário para começar a reconciliação</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-50">
                  {transactions.map((tx) => (
                    <div key={tx.id} className="flex items-center gap-4 p-4">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                        tx.type === 'CREDIT' ? 'bg-green-50' : 'bg-red-50'
                      }`}>
                        {tx.type === 'CREDIT'
                          ? <TrendingUp className="w-4 h-4 text-green-500" />
                          : <TrendingDown className="w-4 h-4 text-red-500" />
                        }
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-800">{tx.description}</p>
                        <p className="text-xs text-gray-400">{formatDate(tx.date)}{tx.reference ? ` • ${tx.reference}` : ''}</p>
                      </div>
                      <div className="text-right">
                        <p className={`font-semibold ${tx.type === 'CREDIT' ? 'text-green-600' : 'text-red-600'}`}>
                          {tx.type === 'CREDIT' ? '+' : '-'}{formatCurrency(tx.amount, 'MZN')}
                        </p>
                        {tx.reconciled ? (
                          <span className="text-xs text-green-500 flex items-center gap-1 justify-end">
                            <CheckCircle className="w-3 h-3" /> Reconciliado
                          </span>
                        ) : (
                          <span className="text-xs text-amber-500 flex items-center gap-1 justify-end">
                            <AlertCircle className="w-3 h-3" /> Pendente
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Add Bank Account Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Nova Conta Bancária</h3>
            <form onSubmit={handleAddAccount} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nome da Conta *</label>
                <input
                  type="text"
                  required
                  value={newAccount.name}
                  onChange={(e) => setNewAccount({ ...newAccount, name: e.target.value })}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
                  placeholder="Ex: Conta Principal"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Banco *</label>
                <input
                  type="text"
                  required
                  value={newAccount.bankName}
                  onChange={(e) => setNewAccount({ ...newAccount, bankName: e.target.value })}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
                  placeholder="Ex: Millennium BIM"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nº de Conta</label>
                <input
                  type="text"
                  value={newAccount.accountNumber}
                  onChange={(e) => setNewAccount({ ...newAccount, accountNumber: e.target.value })}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
                  placeholder="1234567890"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 border border-gray-300 text-gray-700 py-2.5 rounded-xl font-medium hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-[#1E3A5F] text-white py-2.5 rounded-xl font-semibold hover:bg-[#0F2247]"
                >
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
