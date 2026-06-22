'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import {
  Crown,
  Lock,
  ChevronRight,
  Shield,
  FileText,
  Users,
  Calendar,
  Plus,
  AlertCircle,
  CheckCircle2,
  Clock,
  X,
  Loader2,
} from 'lucide-react';
import Link from 'next/link';
import { AppLayout } from '@/components/dashboard/app-layout';
import { formatDate, formatCurrency } from '@/lib/utils';

type TabId = 'iva' | 'inss' | 'retencoes' | 'calendario';

interface Declaration {
  id: string;
  type: string;
  period: string;
  year: number;
  month: number | null;
  status: string;
  dueDate: string | null;
  data: string;
}

interface CalendarEvent {
  title: string;
  dueDate: string;
  type: string;
  status: 'overdue' | 'this-week' | 'ok';
}

const STATUS_CONFIG: Record<string, { label: string; class: string }> = {
  DRAFT: {
    label: 'Rascunho',
    class: 'bg-gray-100 text-gray-600',
  },
  READY: {
    label: 'Pronto',
    class: 'bg-blue-100 text-blue-700',
  },
  SUBMITTED: {
    label: 'Submetido',
    class: 'bg-[#F59E0B]/10 text-[#D97706]',
  },
  ACCEPTED: {
    label: 'Aceite',
    class: 'bg-[#10B981]/10 text-[#10B981]',
  },
  REJECTED: {
    label: 'Rejeitado',
    class: 'bg-red-100 text-red-700',
  },
};

const MONTH_NAMES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

function StatusBadge({ status }: { status: string }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.DRAFT;
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${cfg.class}`}>
      {cfg.label}
    </span>
  );
}

function CalendarBadge({ status }: { status: CalendarEvent['status'] }) {
  if (status === 'overdue')
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700">
        <AlertCircle className="w-3 h-3" />
        Em Atraso
      </span>
    );
  if (status === 'this-week')
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#F59E0B]/10 text-[#D97706]">
        <Clock className="w-3 h-3" />
        Esta Semana
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#10B981]/10 text-[#10B981]">
      <CheckCircle2 className="w-3 h-3" />
      OK
    </span>
  );
}

// New declaration modal
interface NewDeclarationModalProps {
  onClose: () => void;
  onCreated: () => void;
}

function NewDeclarationModal({ onClose, onCreated }: NewDeclarationModalProps) {
  const [type, setType] = useState<'VAT' | 'SOCIAL_SECURITY' | 'WITHHOLDING_TAX'>('VAT');
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/fiscal/declarations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, year, month }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Erro ao criar declaração');
      }
      onCreated();
      onClose();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-lg font-bold text-[#1E3A5F]">Nova Declaração</h2>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-3 flex items-center gap-2 text-sm text-red-700">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Tipo de Declaração
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as typeof type)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/20 focus:border-[#1E3A5F]"
            >
              <option value="VAT">IVA — Imposto sobre o Valor Acrescentado</option>
              <option value="SOCIAL_SECURITY">INSS — Instituto Nacional de Segurança Social</option>
              <option value="WITHHOLDING_TAX">Retenções na Fonte</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Ano</label>
              <input
                type="number"
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                min={2020}
                max={2030}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/20 focus:border-[#1E3A5F]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Mês</label>
              <select
                value={month}
                onChange={(e) => setMonth(Number(e.target.value))}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/20 focus:border-[#1E3A5F]"
              >
                {MONTH_NAMES.map((m, i) => (
                  <option key={i} value={i + 1}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 border border-gray-200 text-gray-700 text-sm font-medium rounded-xl hover:bg-gray-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2.5 bg-[#1E3A5F] text-white text-sm font-medium rounded-xl hover:bg-[#16304f] transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Criar Declaração
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function FiscalPage() {
  const { data: session } = useSession();
  const isPremium = session?.user?.plan === 'PREMIUM';

  const [activeTab, setActiveTab] = useState<TabId>('iva');
  const [declarations, setDeclarations] = useState<Declaration[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const fetchDeclarations = async () => {
    if (!isPremium) return;
    setLoading(true);
    try {
      const res = await fetch('/api/fiscal/declarations');
      if (res.ok) {
        const json = await res.json();
        setDeclarations(json.declarations || []);
      }
    } catch {
      // silence
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isPremium) fetchDeclarations();
    else setLoading(false);
  }, [isPremium]);

  const ivaDeclarations = declarations.filter((d) => d.type === 'VAT');
  const inssDeclarations = declarations.filter((d) => d.type === 'SOCIAL_SECURITY');
  const retDeclarations = declarations.filter((d) => d.type === 'WITHHOLDING_TAX');

  // Build calendar events from declarations
  const now = new Date();
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const calendarEvents: CalendarEvent[] = declarations
    .filter((d) => d.dueDate && d.status !== 'ACCEPTED')
    .map((d) => {
      const due = new Date(d.dueDate!);
      const status: CalendarEvent['status'] =
        due < now ? 'overdue' : due <= nextWeek ? 'this-week' : 'ok';
      const typeLabel =
        d.type === 'VAT'
          ? 'IVA'
          : d.type === 'SOCIAL_SECURITY'
          ? 'INSS'
          : 'Retenções';
      return {
        title: `${typeLabel} — ${d.period}`,
        dueDate: d.dueDate!,
        type: typeLabel,
        status,
      };
    })
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

  const TABS = [
    { id: 'iva' as TabId, label: 'Declarações IVA', icon: FileText, count: ivaDeclarations.length },
    { id: 'inss' as TabId, label: 'INSS', icon: Users, count: inssDeclarations.length },
    { id: 'retencoes' as TabId, label: 'Retenções', icon: Shield, count: retDeclarations.length },
    { id: 'calendario' as TabId, label: 'Calendário Fiscal', icon: Calendar },
  ];

  const renderDeclarationTable = (decls: Declaration[]) => {
    if (loading) {
      return (
        <div className="p-10 text-center">
          <div className="w-6 h-6 border-2 border-[#1E3A5F]/20 border-t-[#1E3A5F] rounded-full animate-spin mx-auto mb-2" />
          <p className="text-sm text-gray-400">A carregar declarações...</p>
        </div>
      );
    }

    if (decls.length === 0) {
      return (
        <div className="p-10 text-center text-gray-400">
          <FileText className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="font-medium text-gray-500">Sem declarações</p>
          <p className="text-sm mt-1">Clique em "Nova Declaração" para começar.</p>
        </div>
      );
    }

    return (
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Período
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Estado
              </th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Data Limite
              </th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Acções
              </th>
            </tr>
          </thead>
          <tbody>
            {decls.map((decl) => (
              <tr
                key={decl.id}
                className="border-t border-gray-50 hover:bg-gray-50/60 transition-colors"
              >
                <td className="px-4 py-3 font-medium text-[#1E3A5F]">
                  {decl.month ? `${MONTH_NAMES[decl.month - 1]} ${decl.year}` : decl.year}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={decl.status} />
                </td>
                <td className="px-4 py-3 text-right text-gray-500">
                  {decl.dueDate ? formatDate(decl.dueDate) : '—'}
                </td>
                <td className="px-4 py-3 text-right">
                  <button className="text-xs text-[#1E3A5F] hover:underline font-medium">
                    Ver detalhes
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#1E3A5F]">Módulo Fiscal</h1>
            <p className="text-sm text-gray-500 mt-1">
              Gestão de obrigações fiscais e declarações
            </p>
          </div>
          {isPremium && (
            <button
              onClick={() => setShowModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#1E3A5F] text-white text-sm font-medium rounded-xl hover:bg-[#16304f] transition-colors"
            >
              <Plus className="w-4 h-4" />
              Nova Declaração
            </button>
          )}
        </div>

        {/* Premium Gate */}
        {!isPremium && (
          <div className="bg-white rounded-2xl border border-[#F59E0B]/30 shadow-sm p-10 text-center">
            <div className="w-16 h-16 bg-[#F59E0B]/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Crown className="w-8 h-8 text-[#F59E0B]" />
            </div>
            <h2 className="text-xl font-bold text-[#1E3A5F] mb-2">
              Módulo Fiscal — Premium
            </h2>
            <p className="text-gray-500 text-sm max-w-md mx-auto mb-6">
              O módulo fiscal inclui gestão de declarações IVA, INSS, retenções na
              fonte e um calendário fiscal integrado com alertas de vencimento.
            </p>
            <div className="flex flex-wrap justify-center gap-2 text-xs text-gray-400 mb-6">
              {['IVA', 'INSS', 'Retenções', 'Calendário Fiscal', 'Alertas'].map((f) => (
                <span key={f} className="inline-flex items-center gap-1 bg-gray-100 px-2.5 py-1 rounded-full">
                  <Lock className="w-3 h-3" /> {f}
                </span>
              ))}
            </div>
            <Link
              href="/definicoes?tab=billing"
              className="inline-flex items-center gap-2 bg-[#F59E0B] hover:bg-[#D97706] text-white font-semibold px-6 py-3 rounded-xl transition-colors"
            >
              <Crown className="w-4 h-4" />
              Fazer Upgrade para Premium
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        {/* Premium Content */}
        {isPremium && (
          <>
            {/* Tabs */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              {/* Tab Bar */}
              <div className="flex overflow-x-auto border-b border-gray-100">
                {TABS.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-5 py-4 text-sm font-medium whitespace-nowrap transition-colors border-b-2 ${
                      activeTab === tab.id
                        ? 'border-[#1E3A5F] text-[#1E3A5F] bg-blue-50/30'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <tab.icon className="w-4 h-4" />
                    {tab.label}
                    {'count' in tab && tab.count !== undefined && tab.count > 0 && (
                      <span className="bg-[#1E3A5F] text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                        {tab.count}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {/* Tab Content */}
              <div className="min-h-[320px]">
                {activeTab === 'iva' && renderDeclarationTable(ivaDeclarations)}
                {activeTab === 'inss' && renderDeclarationTable(inssDeclarations)}
                {activeTab === 'retencoes' && renderDeclarationTable(retDeclarations)}

                {activeTab === 'calendario' && (
                  <div className="p-5 space-y-3">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold text-[#1E3A5F]">
                        Próximos Vencimentos Fiscais
                      </h3>
                      <div className="flex items-center gap-3 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-red-500" /> Em atraso
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-[#F59E0B]" /> Esta semana
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-[#10B981]" /> OK
                        </span>
                      </div>
                    </div>

                    {loading && (
                      <div className="text-center py-8">
                        <div className="w-6 h-6 border-2 border-[#1E3A5F]/20 border-t-[#1E3A5F] rounded-full animate-spin mx-auto" />
                      </div>
                    )}

                    {!loading && calendarEvents.length === 0 && (
                      <div className="text-center py-10 text-gray-400">
                        <Calendar className="w-10 h-10 mx-auto mb-3 opacity-30" />
                        <p className="font-medium text-gray-500">
                          Sem vencimentos pendentes
                        </p>
                        <p className="text-sm mt-1">
                          Crie declarações para ver o calendário fiscal.
                        </p>
                      </div>
                    )}

                    {calendarEvents.map((ev, idx) => (
                      <div
                        key={idx}
                        className={`flex items-center justify-between p-4 rounded-xl border ${
                          ev.status === 'overdue'
                            ? 'border-red-200 bg-red-50'
                            : ev.status === 'this-week'
                            ? 'border-[#F59E0B]/30 bg-[#F59E0B]/5'
                            : 'border-gray-100 bg-gray-50'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-2 h-8 rounded-full ${
                              ev.status === 'overdue'
                                ? 'bg-red-500'
                                : ev.status === 'this-week'
                                ? 'bg-[#F59E0B]'
                                : 'bg-[#10B981]'
                            }`}
                          />
                          <div>
                            <p className="font-medium text-gray-800 text-sm">{ev.title}</p>
                            <p className="text-xs text-gray-500 mt-0.5">
                              Vence em {formatDate(ev.dueDate)}
                            </p>
                          </div>
                        </div>
                        <CalendarBadge status={ev.status} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>

      {showModal && (
        <NewDeclarationModal
          onClose={() => setShowModal(false)}
          onCreated={fetchDeclarations}
        />
      )}
    </AppLayout>
  );
}
