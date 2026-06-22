'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Plus,
  Search,
  Filter,
  X,
  FileText,
  CheckCircle,
  Clock,
  XCircle,
  Eye,
  ChevronLeft,
  ChevronRight,
  Crown,
  AlertTriangle,
} from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';
import { cn } from '@/lib/utils';

// ─── Types ────────────────────────────────────────────────────────────────────

interface JournalLine {
  id: string;
  accountId: string;
  description: string | null;
  debit: number;
  credit: number;
  account: { id: string; code: string; name: string; type: string };
}

interface JournalEntry {
  id: string;
  number: number;
  date: string | Date;
  description: string;
  reference: string | null;
  type: string;
  status: string;
  totalDebit: number;
  totalCredit: number;
  lines: JournalLine[];
}

interface Props {
  entries: JournalEntry[];
  companyId: string;
  companyName: string;
  currency: string;
  isPremium: boolean;
  totalEntries: number;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const TYPE_PT: Record<string, string> = {
  GENERAL: 'Geral',
  OPENING: 'Abertura',
  CLOSING: 'Encerramento',
  ADJUSTMENT: 'Regularização',
  REVERSAL: 'Estorno',
};

const STATUS_CONFIG: Record<string, { label: string; icon: typeof CheckCircle; className: string }> = {
  DRAFT: { label: 'Rascunho', icon: Clock, className: 'bg-gray-100 text-gray-600' },
  POSTED: { label: 'Lançado', icon: CheckCircle, className: 'bg-green-100 text-green-700' },
  CANCELLED: { label: 'Cancelado', icon: XCircle, className: 'bg-red-100 text-red-700' },
};

const FREE_LIMIT = 20;

// ─── Detail modal ─────────────────────────────────────────────────────────────

function EntryDetailModal({
  entry,
  currency,
  onClose,
}: {
  entry: JournalEntry;
  currency: string;
  onClose: () => void;
}) {
  const status = STATUS_CONFIG[entry.status] || STATUS_CONFIG.DRAFT;
  const StatusIcon = status.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 rounded-t-2xl z-10">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="font-mono text-sm font-semibold text-gray-500">
                  Nº {String(entry.number).padStart(6, '0')}
                </span>
                <span
                  className={cn(
                    'inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-medium',
                    status.className
                  )}
                >
                  <StatusIcon className="w-3 h-3" />
                  {status.label}
                </span>
              </div>
              <h2 className="text-lg font-bold text-gray-900">{entry.description}</h2>
              <p className="text-sm text-gray-500 mt-0.5">
                {formatDate(entry.date)} • {TYPE_PT[entry.type] || entry.type}
                {entry.reference && ` • Ref: ${entry.reference}`}
              </p>
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1 ml-4">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Lines table */}
        <div className="p-6">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[500px]">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left pb-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Conta
                  </th>
                  <th className="text-left pb-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Histórico
                  </th>
                  <th className="text-right pb-2 text-xs font-semibold text-gray-500 uppercase tracking-wide w-32">
                    Débito
                  </th>
                  <th className="text-right pb-2 text-xs font-semibold text-gray-500 uppercase tracking-wide w-32">
                    Crédito
                  </th>
                </tr>
              </thead>
              <tbody>
                {entry.lines.map((line) => (
                  <tr key={line.id} className="border-b border-gray-50">
                    <td className="py-3 pr-4">
                      <p className="text-sm font-medium text-gray-900">
                        {line.account.code}
                      </p>
                      <p className="text-xs text-gray-500">{line.account.name}</p>
                    </td>
                    <td className="py-3 pr-4">
                      <p className="text-sm text-gray-600">{line.description || '—'}</p>
                    </td>
                    <td className="py-3 text-right">
                      {line.debit > 0 ? (
                        <span className="text-sm font-medium text-gray-900">
                          {formatCurrency(line.debit, currency)}
                        </span>
                      ) : (
                        <span className="text-sm text-gray-300">—</span>
                      )}
                    </td>
                    <td className="py-3 text-right">
                      {line.credit > 0 ? (
                        <span className="text-sm font-medium text-gray-900">
                          {formatCurrency(line.credit, currency)}
                        </span>
                      ) : (
                        <span className="text-sm text-gray-300">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-gray-50">
                  <td colSpan={2} className="py-3 px-0">
                    <span className="text-sm font-semibold text-gray-700">Totais</span>
                  </td>
                  <td className="py-3 text-right">
                    <span className="text-sm font-bold text-[#1E3A5F]">
                      {formatCurrency(entry.totalDebit, currency)}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <span className="text-sm font-bold text-[#1E3A5F]">
                      {formatCurrency(entry.totalCredit, currency)}
                    </span>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Balance check */}
          {Math.abs(entry.totalDebit - entry.totalCredit) > 0.01 && (
            <div className="mt-4 bg-red-50 border border-red-200 rounded-xl p-3 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0" />
              <p className="text-sm text-red-700">
                Lançamento desequilibrado:{' '}
                <strong>
                  diferença de {formatCurrency(Math.abs(entry.totalDebit - entry.totalCredit), currency)}
                </strong>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function LancamentosClient({
  entries: initialEntries,
  companyName,
  currency,
  isPremium,
  totalEntries,
}: Props) {
  const [entries] = useState<JournalEntry[]>(initialEntries);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [selectedEntry, setSelectedEntry] = useState<JournalEntry | null>(null);
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 20;

  const freeLimitReached = !isPremium && totalEntries >= FREE_LIMIT;

  const filtered = useMemo(() => {
    return entries.filter((e) => {
      if (statusFilter && e.status !== statusFilter) return false;
      if (typeFilter && e.type !== typeFilter) return false;
      if (dateFrom) {
        const from = new Date(dateFrom);
        const d = new Date(e.date);
        if (d < from) return false;
      }
      if (dateTo) {
        const to = new Date(dateTo);
        to.setHours(23, 59, 59);
        const d = new Date(e.date);
        if (d > to) return false;
      }
      if (search.trim()) {
        const q = search.toLowerCase();
        const num = String(e.number).padStart(6, '0');
        return (
          e.description.toLowerCase().includes(q) ||
          num.includes(q) ||
          (e.reference?.toLowerCase().includes(q) ?? false)
        );
      }
      return true;
    });
  }, [entries, search, statusFilter, typeFilter, dateFrom, dateTo]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('');
    setTypeFilter('');
    setDateFrom('');
    setDateTo('');
    setPage(1);
  };

  const hasFilters = search || statusFilter || typeFilter || dateFrom || dateTo;

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Lançamentos</h1>
          <p className="text-gray-500 text-sm mt-1">{companyName}</p>
        </div>
        <Link
          href="/lancamentos/novo"
          className={cn(
            'flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors',
            freeLimitReached
              ? 'bg-gray-200 text-gray-400 cursor-not-allowed pointer-events-none'
              : 'bg-[#1E3A5F] text-white hover:bg-[#0F2247]'
          )}
        >
          <Plus className="w-4 h-4" />
          Novo Lançamento
        </Link>
      </div>

      {/* Free plan warning */}
      {freeLimitReached && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <p className="font-semibold text-amber-800">Limite do plano gratuito atingido</p>
            <p className="text-amber-700 text-sm mt-1">
              Atingiu o limite de {FREE_LIMIT} lançamentos no plano gratuito.
            </p>
          </div>
          <Link
            href="/definicoes?tab=billing"
            className="flex items-center gap-1 bg-[#F59E0B] text-white px-3 py-1.5 rounded-lg text-sm font-semibold whitespace-nowrap hover:bg-amber-600 transition-colors"
          >
            <Crown className="w-3 h-3" /> Upgrade
          </Link>
        </div>
      )}

      {!isPremium && !freeLimitReached && (
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-3 flex items-center gap-3">
          <div className="flex-1">
            <p className="text-sm font-medium text-blue-800">
              Plano gratuito: {totalEntries}/{FREE_LIMIT} lançamentos
            </p>
            <div className="w-full bg-blue-200 rounded-full h-1.5 mt-1.5">
              <div
                className="bg-blue-600 h-1.5 rounded-full"
                style={{ width: `${Math.min((totalEntries / FREE_LIMIT) * 100, 100)}%` }}
              />
            </div>
          </div>
          <Link href="/definicoes?tab=billing" className="text-blue-600 text-sm font-medium hover:underline whitespace-nowrap">
            Fazer upgrade →
          </Link>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Pesquisar por nº, descrição ou referência..."
              className="w-full pl-9 pr-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/30 focus:border-[#1E3A5F]"
            />
          </div>
          {/* Status filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              className="pl-9 pr-8 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/30 focus:border-[#1E3A5F] appearance-none"
            >
              <option value="">Todos os estados</option>
              <option value="DRAFT">Rascunho</option>
              <option value="POSTED">Lançado</option>
              <option value="CANCELLED">Cancelado</option>
            </select>
          </div>
          {/* Type filter */}
          <select
            value={typeFilter}
            onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }}
            className="px-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/30 focus:border-[#1E3A5F]"
          >
            <option value="">Todos os tipos</option>
            {Object.entries(TYPE_PT).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </div>

        {/* Date range */}
        <div className="flex flex-col sm:flex-row gap-3 items-center">
          <label className="text-sm text-gray-500 whitespace-nowrap">Período:</label>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => { setDateFrom(e.target.value); setPage(1); }}
            className="px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/30 focus:border-[#1E3A5F]"
          />
          <span className="text-gray-400 text-sm">até</span>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => { setDateTo(e.target.value); setPage(1); }}
            className="px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/30 focus:border-[#1E3A5F]"
          />
          {hasFilters && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 px-3 py-2 border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
            >
              <X className="w-4 h-4" /> Limpar
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px]">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/80">
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide w-24">
                  Nº
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide w-28">
                  Data
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Descrição
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide w-28">
                  Tipo
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide w-28">
                  Estado
                </th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide w-32">
                  Débito
                </th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide w-32">
                  Crédito
                </th>
                <th className="w-12" />
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-16 text-gray-400">
                    <FileText className="w-10 h-10 mx-auto mb-3 opacity-30" />
                    <p className="text-sm">
                      {hasFilters ? 'Nenhum lançamento encontrado com esses filtros' : 'Nenhum lançamento ainda'}
                    </p>
                    {!hasFilters && !freeLimitReached && (
                      <Link
                        href="/lancamentos/novo"
                        className="mt-2 text-[#1E3A5F] text-sm hover:underline block"
                      >
                        Criar primeiro lançamento
                      </Link>
                    )}
                  </td>
                </tr>
              ) : (
                paginated.map((entry) => {
                  const status = STATUS_CONFIG[entry.status] || STATUS_CONFIG.DRAFT;
                  const StatusIcon = status.icon;
                  return (
                    <tr
                      key={entry.id}
                      className="border-b border-gray-50 hover:bg-gray-50/80 cursor-pointer group transition-colors"
                      onClick={() => setSelectedEntry(entry)}
                    >
                      <td className="px-4 py-3">
                        <span className="font-mono text-sm text-gray-700">
                          {String(entry.number).padStart(6, '0')}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-sm text-gray-600">{formatDate(entry.date)}</span>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-sm font-medium text-gray-900 truncate max-w-xs">
                          {entry.description}
                        </p>
                        {entry.reference && (
                          <p className="text-xs text-gray-400">Ref: {entry.reference}</p>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-sm text-gray-600">
                          {TYPE_PT[entry.type] || entry.type}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            'inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-medium',
                            status.className
                          )}
                        >
                          <StatusIcon className="w-3 h-3" />
                          {status.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className="text-sm font-medium text-gray-900">
                          {formatCurrency(entry.totalDebit, currency)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className="text-sm font-medium text-gray-900">
                          {formatCurrency(entry.totalCredit, currency)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <Eye className="w-4 h-4 text-gray-300 group-hover:text-gray-500 transition-colors" />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
            <p className="text-xs text-gray-500">
              {filtered.length} resultado(s) • Página {page} de {totalPages}
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const pageNum = Math.max(1, Math.min(totalPages - 4, page - 2)) + i;
                return (
                  <button
                    key={pageNum}
                    onClick={() => setPage(pageNum)}
                    className={cn(
                      'w-8 h-8 rounded-lg text-sm font-medium transition-colors',
                      page === pageNum
                        ? 'bg-[#1E3A5F] text-white'
                        : 'border border-gray-200 text-gray-600 hover:bg-gray-50'
                    )}
                  >
                    {pageNum}
                  </button>
                );
              })}
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="p-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {totalPages <= 1 && (
          <div className="px-4 py-3 border-t border-gray-100 bg-gray-50/50">
            <p className="text-xs text-gray-500">{filtered.length} lançamento(s)</p>
          </div>
        )}
      </div>

      {/* Detail modal */}
      {selectedEntry && (
        <EntryDetailModal
          entry={selectedEntry}
          currency={currency}
          onClose={() => setSelectedEntry(null)}
        />
      )}
    </div>
  );
}
