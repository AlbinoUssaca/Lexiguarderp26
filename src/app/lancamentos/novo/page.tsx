'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  Plus,
  Trash2,
  CheckCircle,
  Save,
  AlertTriangle,
  Loader2,
  Scale,
  Crown,
} from 'lucide-react';
import { formatCurrency, cn } from '@/lib/utils';

// ─── Types ────────────────────────────────────────────────────────────────────

interface Account {
  id: string;
  code: string;
  name: string;
  type: string;
  nature: string;
  allowEntries: boolean;
}

interface JournalLine {
  id: string; // client-side key
  accountId: string;
  description: string;
  debit: string;
  credit: string;
}

type JournalType = 'GENERAL' | 'OPENING' | 'CLOSING' | 'ADJUSTMENT';

const TYPE_PT: Record<string, string> = {
  GENERAL: 'Geral',
  OPENING: 'Abertura',
  CLOSING: 'Encerramento',
  ADJUSTMENT: 'Regularização',
};

function newLine(): JournalLine {
  return { id: crypto.randomUUID(), accountId: '', description: '', debit: '', credit: '' };
}

function parseAmount(val: string): number {
  const n = parseFloat(val.replace(',', '.'));
  return isNaN(n) ? 0 : Math.max(0, n);
}

// ─── Account select ───────────────────────────────────────────────────────────

function AccountSelect({
  accounts,
  value,
  onChange,
}: {
  accounts: Account[];
  value: string;
  onChange: (id: string) => void;
}) {
  const enterable = accounts.filter((a) => a.allowEntries);
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full border border-gray-300 rounded-lg px-2 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/30 focus:border-[#1E3A5F]"
      required
    >
      <option value="">Seleccionar conta...</option>
      {enterable.map((a) => (
        <option key={a.id} value={a.id}>
          {a.code} — {a.name}
        </option>
      ))}
    </select>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function NovoLancamentoPage() {
  const router = useRouter();

  // Form state
  const today = new Date().toISOString().split('T')[0];
  const [date, setDate] = useState(today);
  const [description, setDescription] = useState('');
  const [reference, setReference] = useState('');
  const [type, setType] = useState<JournalType>('GENERAL');
  const [lines, setLines] = useState<JournalLine[]>([newLine(), newLine()]);

  // Meta
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loadingAccounts, setLoadingAccounts] = useState(true);
  const [isPremium, setIsPremium] = useState(false);
  const [freeLimitReached, setFreeLimitReached] = useState(false);
  const [currency, setCurrency] = useState('MZN');
  const [submitting, setSubmitting] = useState(false);

  // Load accounts and session info
  useEffect(() => {
    async function init() {
      try {
        const [accRes, journalRes] = await Promise.all([
          fetch('/api/accounts'),
          fetch('/api/journal?page=1&pageSize=1'),
        ]);
        if (accRes.ok) {
          const d = await accRes.json();
          setAccounts(d.accounts || []);
        }
        if (journalRes.ok) {
          const d = await journalRes.json();
          setIsPremium(d.isPremium ?? false);
          setFreeLimitReached(d.freeLimitReached ?? false);
          setCurrency(d.currency || 'MZN');
        }
      } catch {
        // ignore
      } finally {
        setLoadingAccounts(false);
      }
    }
    init();
  }, []);

  // ─── Line helpers ───────────────────────────────────────────────────────────

  const updateLine = useCallback((id: string, field: keyof JournalLine, value: string) => {
    setLines((prev) =>
      prev.map((l) => {
        if (l.id !== id) return l;
        const updated = { ...l, [field]: value };
        // Mutually exclusive debit/credit
        if (field === 'debit' && value) updated.credit = '';
        if (field === 'credit' && value) updated.debit = '';
        return updated;
      })
    );
  }, []);

  const removeLine = useCallback((id: string) => {
    setLines((prev) => (prev.length > 2 ? prev.filter((l) => l.id !== id) : prev));
  }, []);

  const addLine = () => setLines((prev) => [...prev, newLine()]);

  // ─── Totals ─────────────────────────────────────────────────────────────────

  const totalDebit = lines.reduce((s, l) => s + parseAmount(l.debit), 0);
  const totalCredit = lines.reduce((s, l) => s + parseAmount(l.credit), 0);
  const isBalanced = Math.abs(totalDebit - totalCredit) < 0.01;
  const diff = Math.abs(totalDebit - totalCredit);

  // ─── Submit ──────────────────────────────────────────────────────────────────

  const submit = async (status: 'DRAFT' | 'POSTED') => {
    if (!date) { toast.error('Data obrigatória.'); return; }
    if (!description.trim()) { toast.error('Descrição obrigatória.'); return; }
    if (lines.some((l) => !l.accountId)) { toast.error('Todas as linhas devem ter uma conta.'); return; }
    if (lines.some((l) => parseAmount(l.debit) === 0 && parseAmount(l.credit) === 0)) {
      toast.error('Cada linha deve ter um valor em Débito ou Crédito.');
      return;
    }
    if (status === 'POSTED' && !isBalanced) {
      toast.error('O lançamento deve estar equilibrado (Débito = Crédito) para ser lançado.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/journal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date,
          description: description.trim(),
          reference: reference.trim() || null,
          type,
          status,
          lines: lines
            .filter((l) => l.accountId)
            .map((l) => ({
              accountId: l.accountId,
              description: l.description.trim() || null,
              debit: parseAmount(l.debit),
              credit: parseAmount(l.credit),
            })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Erro ao guardar lançamento.');
        return;
      }

      toast.success(
        status === 'POSTED' ? 'Lançamento efectuado com sucesso!' : 'Rascunho guardado.'
      );
      router.push('/lancamentos');
    } catch {
      toast.error('Erro de ligação. Tente novamente.');
    } finally {
      setSubmitting(false);
    }
  };

  // ─── Loading / blocked ────────────────────────────────────────────────────

  if (loadingAccounts) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-[#1E3A5F]" />
      </div>
    );
  }

  if (freeLimitReached) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Link href="/lancamentos" className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Novo Lançamento</h1>
        </div>
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-8 text-center">
          <Crown className="w-12 h-12 text-[#F59E0B] mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">Limite atingido</h2>
          <p className="text-gray-600 mb-6">
            O plano gratuito permite até 20 lançamentos. Faça upgrade para continuar.
          </p>
          <Link
            href="/definicoes?tab=billing"
            className="inline-flex items-center gap-2 bg-[#F59E0B] text-[#1E3A5F] px-6 py-3 rounded-xl font-bold hover:bg-amber-500 transition-colors"
          >
            <Crown className="w-4 h-4" /> Upgrade para Premium
          </Link>
        </div>
      </div>
    );
  }

  // ─── Render ───────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/lancamentos" className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Novo Lançamento</h1>
          <p className="text-sm text-gray-500 mt-0.5">Preencha os dados do lançamento contabilístico</p>
        </div>
      </div>

      {/* Header fields */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6">
        <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-4">
          Cabeçalho
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Data <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/30 focus:border-[#1E3A5F]"
            />
          </div>
          <div className="lg:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Descrição <span className="text-red-500">*</span>
            </label>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descrição do lançamento..."
              className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/30 focus:border-[#1E3A5F]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Tipo</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as JournalType)}
              className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/30 focus:border-[#1E3A5F]"
            >
              {Object.entries(TYPE_PT).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2 lg:col-span-4">
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Referência <span className="text-gray-400 font-normal">(opcional)</span>
            </label>
            <input
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="Nº de documento, factura, etc."
              className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/30 focus:border-[#1E3A5F]"
            />
          </div>
        </div>
      </div>

      {/* Lines */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
            Linhas do Lançamento
          </h2>
          <button
            type="button"
            onClick={addLine}
            className="flex items-center gap-1.5 text-sm text-[#1E3A5F] font-medium hover:bg-[#1E3A5F]/10 px-3 py-1.5 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" /> Adicionar linha
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px]">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left pb-2 text-xs font-semibold text-gray-500 uppercase tracking-wide pr-3">
                  Conta <span className="text-red-400">*</span>
                </th>
                <th className="text-left pb-2 text-xs font-semibold text-gray-500 uppercase tracking-wide pr-3">
                  Histórico
                </th>
                <th className="text-right pb-2 text-xs font-semibold text-gray-500 uppercase tracking-wide pr-3 w-32">
                  Débito
                </th>
                <th className="text-right pb-2 text-xs font-semibold text-gray-500 uppercase tracking-wide pr-3 w-32">
                  Crédito
                </th>
                <th className="w-8" />
              </tr>
            </thead>
            <tbody>
              {lines.map((line, idx) => (
                <tr key={line.id} className="border-b border-gray-50">
                  <td className="py-2 pr-3">
                    <AccountSelect
                      accounts={accounts}
                      value={line.accountId}
                      onChange={(v) => updateLine(line.id, 'accountId', v)}
                    />
                  </td>
                  <td className="py-2 pr-3">
                    <input
                      value={line.description}
                      onChange={(e) => updateLine(line.id, 'description', e.target.value)}
                      placeholder="Histórico..."
                      className="w-full border border-gray-300 rounded-lg px-2 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/30 focus:border-[#1E3A5F]"
                    />
                  </td>
                  <td className="py-2 pr-3">
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={line.debit}
                      onChange={(e) => updateLine(line.id, 'debit', e.target.value)}
                      placeholder="0.00"
                      className="w-full border border-gray-300 rounded-lg px-2 py-2 text-sm text-right focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/30 focus:border-[#1E3A5F]"
                    />
                  </td>
                  <td className="py-2 pr-3">
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={line.credit}
                      onChange={(e) => updateLine(line.id, 'credit', e.target.value)}
                      placeholder="0.00"
                      className="w-full border border-gray-300 rounded-lg px-2 py-2 text-sm text-right focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/30 focus:border-[#1E3A5F]"
                    />
                  </td>
                  <td className="py-2">
                    <button
                      type="button"
                      onClick={() => removeLine(line.id)}
                      disabled={lines.length <= 2}
                      className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-20 disabled:cursor-not-allowed"
                      title="Remover linha"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>

            {/* Totals footer */}
            <tfoot>
              <tr className="border-t-2 border-gray-200 bg-gray-50">
                <td colSpan={2} className="py-3">
                  <div className="flex items-center gap-2">
                    <Scale className={cn('w-4 h-4', isBalanced ? 'text-green-600' : 'text-amber-500')} />
                    <span className="text-sm font-semibold text-gray-700">Totais</span>
                    {isBalanced && totalDebit > 0 && (
                      <span className="text-xs text-green-600 font-medium bg-green-50 px-2 py-0.5 rounded-lg">
                        Equilibrado
                      </span>
                    )}
                    {!isBalanced && (totalDebit > 0 || totalCredit > 0) && (
                      <span className="text-xs text-amber-600 font-medium bg-amber-50 px-2 py-0.5 rounded-lg">
                        Diferença: {formatCurrency(diff, currency)}
                      </span>
                    )}
                  </div>
                </td>
                <td className="py-3 pr-3 text-right">
                  <span className={cn('text-sm font-bold', isBalanced ? 'text-[#1E3A5F]' : 'text-gray-900')}>
                    {formatCurrency(totalDebit, currency)}
                  </span>
                </td>
                <td className="py-3 pr-3 text-right">
                  <span className={cn('text-sm font-bold', isBalanced ? 'text-[#1E3A5F]' : 'text-gray-900')}>
                    {formatCurrency(totalCredit, currency)}
                  </span>
                </td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Balance warning */}
        {!isBalanced && (totalDebit > 0 || totalCredit > 0) && (
          <div className="mt-4 bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0" />
            <p className="text-sm text-amber-700">
              O lançamento não está equilibrado. Pode guardar como rascunho, mas não pode ser lançado
              enquanto houver diferença de{' '}
              <strong>{formatCurrency(diff, currency)}</strong>.
            </p>
          </div>
        )}
      </div>

      {/* Action buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pb-8">
        <Link
          href="/lancamentos"
          className="w-full sm:w-auto text-center border border-gray-300 text-gray-700 px-6 py-3 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors"
        >
          Cancelar
        </Link>
        <div className="flex gap-3 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => submit('DRAFT')}
            disabled={submitting}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 border border-[#1E3A5F] text-[#1E3A5F] px-6 py-3 rounded-xl text-sm font-semibold hover:bg-[#1E3A5F]/5 transition-colors disabled:opacity-50"
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Guardar como Rascunho
          </button>
          <button
            type="button"
            onClick={() => submit('POSTED')}
            disabled={submitting || !isBalanced}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-[#10B981] text-white px-6 py-3 rounded-xl text-sm font-semibold hover:bg-[#059669] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
            Lançar
          </button>
        </div>
      </div>
    </div>
  );
}
