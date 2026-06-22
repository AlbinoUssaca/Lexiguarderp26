'use client';

import { useState, useMemo } from 'react';
import toast from 'react-hot-toast';
import {
  Plus,
  Search,
  Filter,
  Trash2,
  X,
  ChevronRight,
  ChevronDown,
  BookOpen,
  Crown,
  Lock,
  AlertTriangle,
  Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';

// ─── Types ───────────────────────────────────────────────────────────────────

type AccountType = 'ASSET' | 'LIABILITY' | 'EQUITY' | 'REVENUE' | 'EXPENSE';
type AccountNature = 'DEBIT' | 'CREDIT';

interface Account {
  id: string;
  code: string;
  name: string;
  type: string;
  nature: string;
  parentId: string | null;
  level: number;
  description: string | null;
  isActive: boolean;
  allowEntries: boolean;
  parent: { id: string; code: string; name: string } | null;
  children: { id: string }[];
}

interface Props {
  accounts: Account[];
  companyId: string;
  companyName: string;
  isPremium: boolean;
}

// ─── Translation maps ─────────────────────────────────────────────────────────

const TYPE_PT: Record<string, string> = {
  ASSET: 'Activo',
  LIABILITY: 'Passivo',
  EQUITY: 'Capital Próprio',
  REVENUE: 'Proveito',
  EXPENSE: 'Custo',
};

const NATURE_PT: Record<string, string> = {
  DEBIT: 'Débito',
  CREDIT: 'Crédito',
};

const TYPE_COLORS: Record<string, string> = {
  ASSET: 'bg-blue-100 text-blue-700',
  LIABILITY: 'bg-red-100 text-red-700',
  EQUITY: 'bg-purple-100 text-purple-700',
  REVENUE: 'bg-green-100 text-green-700',
  EXPENSE: 'bg-orange-100 text-orange-700',
};

// ─── Modal form state ─────────────────────────────────────────────────────────

interface FormData {
  code: string;
  name: string;
  nature: AccountNature;
  type: AccountType;
  parentId: string;
  description: string;
}

const INITIAL_FORM: FormData = {
  code: '',
  name: '',
  nature: 'DEBIT',
  type: 'ASSET',
  parentId: '',
  description: '',
};

// ─── Delete confirmation modal ────────────────────────────────────────────────

function DeleteModal({
  account,
  onConfirm,
  onCancel,
  loading,
}: {
  account: Account;
  onConfirm: () => void;
  onCancel: () => void;
  loading: boolean;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onCancel} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
            <AlertTriangle className="w-5 h-5 text-red-600" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900">Eliminar conta</h3>
            <p className="text-sm text-gray-500">Esta acção não pode ser desfeita</p>
          </div>
        </div>
        <p className="text-sm text-gray-600 mb-6">
          Tem a certeza que pretende eliminar a conta{' '}
          <span className="font-semibold text-gray-900">
            {account.code} — {account.name}
          </span>
          ?
        </p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 border border-gray-300 text-gray-700 px-4 py-2 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="flex-1 bg-red-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Eliminar
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Add account modal ────────────────────────────────────────────────────────

function AddAccountModal({
  accounts,
  onClose,
  onSuccess,
}: {
  accounts: Account[];
  onClose: () => void;
  onSuccess: (account: Account) => void;
}) {
  const [form, setForm] = useState<FormData>(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Only show parent accounts (level < 3 or those that can have children)
  const parentOptions = accounts.filter((a) => a.level < 3);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.code.trim() || !form.name.trim()) {
      setError('Código e nome são obrigatórios.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: form.code.trim(),
          name: form.name.trim(),
          nature: form.nature,
          type: form.type,
          parentId: form.parentId || null,
          description: form.description.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Erro ao criar conta.');
        return;
      }
      toast.success('Conta criada com sucesso!');
      onSuccess(data.account);
    } catch {
      setError('Erro de ligação. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-[#1E3A5F]/10 rounded-xl flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-[#1E3A5F]" />
            </div>
            <h2 className="text-lg font-bold text-gray-900">Nova Conta</h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Código <span className="text-red-500">*</span>
              </label>
              <input
                name="code"
                value={form.code}
                onChange={handleChange}
                placeholder="Ex: 1111"
                className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/30 focus:border-[#1E3A5F]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Nome <span className="text-red-500">*</span>
              </label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Nome da conta"
                className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/30 focus:border-[#1E3A5F]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Tipo</label>
              <select
                name="type"
                value={form.type}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/30 focus:border-[#1E3A5F]"
              >
                <option value="ASSET">Activo</option>
                <option value="LIABILITY">Passivo</option>
                <option value="EQUITY">Capital Próprio</option>
                <option value="REVENUE">Proveito</option>
                <option value="EXPENSE">Custo</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Natureza</label>
              <select
                name="nature"
                value={form.nature}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/30 focus:border-[#1E3A5F]"
              >
                <option value="DEBIT">Débito</option>
                <option value="CREDIT">Crédito</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Conta Mãe (opcional)
            </label>
            <select
              name="parentId"
              value={form.parentId}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/30 focus:border-[#1E3A5F]"
            >
              <option value="">— Sem conta mãe —</option>
              {parentOptions.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.code} — {a.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Descrição</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={2}
              placeholder="Descrição opcional..."
              className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/30 focus:border-[#1E3A5F] resize-none"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border border-gray-300 text-gray-700 px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-[#1E3A5F] text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-[#0F2247] transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Criar Conta
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Account Row ──────────────────────────────────────────────────────────────

function AccountRow({
  account,
  onDelete,
  expanded,
  onToggle,
  hasChildren,
}: {
  account: Account;
  onDelete: (account: Account) => void;
  expanded: boolean;
  onToggle: () => void;
  hasChildren: boolean;
}) {
  const indent = (account.level - 1) * 20;

  return (
    <tr className="border-b border-gray-50 hover:bg-gray-50/80 group transition-colors">
      <td className="px-4 py-3">
        <div className="flex items-center gap-1" style={{ paddingLeft: indent }}>
          {hasChildren ? (
            <button
              onClick={onToggle}
              className="w-5 h-5 flex items-center justify-center text-gray-400 hover:text-gray-600 flex-shrink-0"
            >
              {expanded ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5" />
              )}
            </button>
          ) : (
            <span className="w-5 h-5 flex-shrink-0" />
          )}
          <span
            className={cn(
              'font-mono text-sm',
              account.level === 1 ? 'font-bold text-[#1E3A5F]' : 'text-gray-700'
            )}
          >
            {account.code}
          </span>
        </div>
      </td>
      <td className="px-4 py-3">
        <span
          className={cn(
            'text-sm',
            account.level === 1 ? 'font-semibold text-gray-900' : 'text-gray-700'
          )}
        >
          {account.name}
        </span>
        {account.description && (
          <p className="text-xs text-gray-400 mt-0.5 truncate max-w-xs">{account.description}</p>
        )}
      </td>
      <td className="px-4 py-3">
        <span
          className={cn(
            'inline-flex items-center px-2 py-0.5 rounded-lg text-xs font-medium',
            TYPE_COLORS[account.type] || 'bg-gray-100 text-gray-700'
          )}
        >
          {TYPE_PT[account.type] || account.type}
        </span>
      </td>
      <td className="px-4 py-3">
        <span className="text-sm text-gray-600">{NATURE_PT[account.nature] || account.nature}</span>
      </td>
      <td className="px-4 py-3">
        <span
          className={cn(
            'inline-flex items-center px-2 py-0.5 rounded-lg text-xs font-medium',
            account.isActive
              ? 'bg-green-100 text-green-700'
              : 'bg-gray-100 text-gray-500'
          )}
        >
          {account.isActive ? 'Activa' : 'Inactiva'}
        </span>
      </td>
      <td className="px-4 py-3">
        <button
          onClick={() => onDelete(account)}
          className="opacity-0 group-hover:opacity-100 p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
          title="Eliminar conta"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </td>
    </tr>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function ContasClient({ accounts: initialAccounts, companyId, companyName, isPremium }: Props) {
  const [accounts, setAccounts] = useState<Account[]>(initialAccounts);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Account | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => {
    // Expand level-1 by default
    const ids = new Set<string>();
    initialAccounts.forEach((a) => { if (a.level === 1) ids.add(a.id); });
    return ids;
  });

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  // Build a set of visible account IDs based on expansion state
  const visibleAccounts = useMemo(() => {
    const result: Account[] = [];
    const addVisible = (parentId: string | null, items: Account[]) => {
      items
        .filter((a) => a.parentId === parentId)
        .forEach((a) => {
          result.push(a);
          if (expandedIds.has(a.id)) {
            addVisible(a.id, items);
          }
        });
    };

    // Apply text + type filters first
    let filtered = accounts;
    if (search.trim()) {
      const q = search.toLowerCase();
      // Collect matching IDs and their ancestors
      const matchIds = new Set<string>();
      accounts.forEach((a) => {
        if (a.code.toLowerCase().includes(q) || a.name.toLowerCase().includes(q)) {
          matchIds.add(a.id);
          // Walk up to include ancestors
          let cur: Account | undefined = a;
          while (cur?.parentId) {
            matchIds.add(cur.parentId);
            cur = accounts.find((x) => x.id === cur!.parentId);
          }
        }
      });
      filtered = accounts.filter((a) => matchIds.has(a.id));
    }
    if (typeFilter) {
      filtered = filtered.filter((a) => a.type === typeFilter);
    }

    if (search.trim() || typeFilter) {
      // When filtering, show all matches flat without hierarchy collapsing
      return filtered.sort((a, b) => a.code.localeCompare(b.code));
    }

    addVisible(null, accounts);
    return result;
  }, [accounts, search, typeFilter, expandedIds]);

  const childrenMap = useMemo(() => {
    const map = new Map<string, boolean>();
    accounts.forEach((a) => { if (a.parentId) map.set(a.parentId, true); });
    return map;
  }, [accounts]);

  const handleAddSuccess = (newAccount: Account) => {
    setAccounts((prev) =>
      [...prev, newAccount].sort((a, b) => a.code.localeCompare(b.code))
    );
    setShowModal(false);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    if (deleteTarget.children.length > 0) {
      toast.error('Não é possível eliminar uma conta com sub-contas.');
      setDeleteTarget(null);
      return;
    }
    setDeleteLoading(true);
    try {
      const res = await fetch(`/api/accounts?id=${deleteTarget.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Erro ao eliminar conta.');
        return;
      }
      setAccounts((prev) => prev.filter((a) => a.id !== deleteTarget.id));
      toast.success('Conta eliminada com sucesso.');
      setDeleteTarget(null);
    } catch {
      toast.error('Erro de ligação. Tente novamente.');
    } finally {
      setDeleteLoading(false);
    }
  };

  const stats = useMemo(() => {
    const total = accounts.length;
    const active = accounts.filter((a) => a.isActive).length;
    const byType = Object.keys(TYPE_PT).reduce(
      (acc, t) => ({ ...acc, [t]: accounts.filter((a) => a.type === t).length }),
      {} as Record<string, number>
    );
    return { total, active, byType };
  }, [accounts]);

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Plano de Contas</h1>
          <p className="text-gray-500 text-sm mt-1">{companyName}</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-[#1E3A5F] text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-[#0F2247] transition-colors"
        >
          <Plus className="w-4 h-4" />
          Nova Conta
        </button>
      </div>

      {/* Stats strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-white border border-gray-200 rounded-xl p-3 col-span-2 sm:col-span-1 lg:col-span-1">
          <p className="text-xs text-gray-500">Total</p>
          <p className="text-xl font-bold text-[#1E3A5F]">{stats.total}</p>
        </div>
        {Object.entries(TYPE_PT).map(([key, label]) => (
          <div key={key} className="bg-white border border-gray-200 rounded-xl p-3">
            <p className="text-xs text-gray-500">{label}</p>
            <p className="text-xl font-bold text-gray-900">{stats.byType[key] || 0}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Pesquisar por código ou nome..."
              className="w-full pl-9 pr-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/30 focus:border-[#1E3A5F]"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="pl-9 pr-8 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/30 focus:border-[#1E3A5F] appearance-none"
            >
              <option value="">Todos os tipos</option>
              {Object.entries(TYPE_PT).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>
          {(search || typeFilter) && (
            <button
              onClick={() => { setSearch(''); setTypeFilter(''); }}
              className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 px-3 py-2 border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
            >
              <X className="w-4 h-4" /> Limpar
            </button>
          )}
        </div>
      </div>

      {/* Premium feature teaser */}
      {!isPremium && (
        <div className="bg-gradient-to-r from-[#1E3A5F] to-[#0F2247] rounded-2xl p-4 flex items-center gap-4">
          <div className="w-10 h-10 bg-[#F59E0B]/20 rounded-xl flex items-center justify-center flex-shrink-0">
            <Crown className="w-5 h-5 text-[#F59E0B]" />
          </div>
          <div className="flex-1">
            <p className="text-white font-semibold text-sm">Importe contas automaticamente com IA</p>
            <p className="text-white/60 text-xs mt-0.5">
              Gere planos de contas completos a partir de legislação local com IA jurídica.
            </p>
          </div>
          <a
            href="/definicoes?tab=billing"
            className="flex items-center gap-1.5 bg-[#F59E0B] text-[#1E3A5F] text-xs font-bold px-3 py-2 rounded-xl hover:bg-[#D97706] transition-colors whitespace-nowrap"
          >
            <Lock className="w-3 h-3" /> Premium
          </a>
        </div>
      )}

      {/* Table */}
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/80">
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide w-32">
                  Código
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Nome
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide w-32">
                  Tipo
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide w-24">
                  Natureza
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide w-24">
                  Estado
                </th>
                <th className="w-12" />
              </tr>
            </thead>
            <tbody>
              {visibleAccounts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-16 text-gray-400">
                    <BookOpen className="w-10 h-10 mx-auto mb-3 opacity-30" />
                    <p className="text-sm">
                      {search || typeFilter ? 'Nenhuma conta encontrada' : 'Nenhuma conta criada'}
                    </p>
                    {!search && !typeFilter && (
                      <button
                        onClick={() => setShowModal(true)}
                        className="mt-2 text-[#1E3A5F] text-sm hover:underline"
                      >
                        Criar primeira conta
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                visibleAccounts.map((account) => (
                  <AccountRow
                    key={account.id}
                    account={account}
                    onDelete={setDeleteTarget}
                    expanded={expandedIds.has(account.id)}
                    onToggle={() => toggleExpand(account.id)}
                    hasChildren={!!childrenMap.get(account.id)}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="px-4 py-3 border-t border-gray-100 bg-gray-50/50">
          <p className="text-xs text-gray-500">
            {visibleAccounts.length} de {accounts.length} conta(s)
          </p>
        </div>
      </div>

      {/* Add modal */}
      {showModal && (
        <AddAccountModal
          accounts={accounts}
          onClose={() => setShowModal(false)}
          onSuccess={handleAddSuccess}
        />
      )}

      {/* Delete modal */}
      {deleteTarget && (
        <DeleteModal
          account={deleteTarget}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeleteTarget(null)}
          loading={deleteLoading}
        />
      )}
    </div>
  );
}
