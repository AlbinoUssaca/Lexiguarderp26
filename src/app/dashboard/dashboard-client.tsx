'use client';

import Link from 'next/link';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  BarChart3,
  FileText,
  AlertTriangle,
  ArrowRight,
  CheckCircle,
  Clock,
  XCircle,
  Crown,
  Plus,
} from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { FinancialSummary, KPIData, ChartDataPoint } from '@/types';

interface Props {
  company: { id: string; name: string; country: string; currency: string };
  summary: FinancialSummary;
  chartData: ChartDataPoint[];
  kpis: KPIData;
  recentEntries: any[];
  isPremium: boolean;
  freeLimitReached: boolean;
  totalEntries: number;
  currency: string;
}

const COLORS = ['#1E3A5F', '#F59E0B', '#10B981', '#EF4444', '#8B5CF6'];

function KPIBadge({ value, label, good, warning }: { value: number; label: string; good: boolean; warning: boolean }) {
  const color = good ? 'text-green-600 bg-green-50 border-green-200' : warning ? 'text-amber-600 bg-amber-50 border-amber-200' : 'text-red-600 bg-red-50 border-red-200';
  return (
    <div className={`border rounded-xl p-3 ${color}`}>
      <p className="text-xs font-medium opacity-70">{label}</p>
      <p className="text-xl font-bold">{value.toFixed(2)}</p>
    </div>
  );
}

export function DashboardClient({
  company,
  summary,
  chartData,
  kpis,
  recentEntries,
  isPremium,
  freeLimitReached,
  totalEntries,
  currency,
}: Props) {
  const formatter = (v: number) => formatCurrency(v, currency);

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">{company.name} • {new Date().getFullYear()}</p>
        </div>
        <Link
          href="/lancamentos/novo"
          className="flex items-center gap-2 bg-[#1E3A5F] text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-[#0F2247] transition-colors"
        >
          <Plus className="w-4 h-4" />
          Novo Lançamento
        </Link>
      </div>

      {/* Free plan alert */}
      {freeLimitReached && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <p className="font-semibold text-amber-800">Limite do plano gratuito atingido</p>
            <p className="text-amber-700 text-sm mt-1">
              Atingiu o limite de 20 lançamentos. Faça upgrade para Premium para continuar.
            </p>
          </div>
          <Link
            href="/definicoes?tab=billing"
            className="flex items-center gap-1 bg-amber-500 text-white px-3 py-1.5 rounded-lg text-sm font-semibold whitespace-nowrap hover:bg-amber-600 transition-colors"
          >
            <Crown className="w-3 h-3" />
            Upgrade
          </Link>
        </div>
      )}

      {!isPremium && !freeLimitReached && (
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 flex items-center gap-3">
          <div className="flex-1">
            <p className="font-semibold text-blue-800">
              Plano gratuito: {totalEntries}/20 lançamentos usados
            </p>
            <div className="w-full bg-blue-200 rounded-full h-1.5 mt-2">
              <div
                className="bg-blue-600 h-1.5 rounded-full transition-all"
                style={{ width: `${Math.min((totalEntries / 20) * 100, 100)}%` }}
              />
            </div>
          </div>
          <Link
            href="/definicoes?tab=billing"
            className="text-blue-600 text-sm font-medium hover:underline whitespace-nowrap"
          >
            Fazer upgrade →
          </Link>
        </div>
      )}

      {/* Key metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-200 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm text-gray-500">Total Activos</p>
            <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
              <DollarSign className="w-4 h-4 text-blue-600" />
            </div>
          </div>
          <p className="text-xl font-bold text-gray-900">{formatCurrency(summary.totalAssets, currency)}</p>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm text-gray-500">Total Receitas</p>
            <div className="w-8 h-8 bg-green-50 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-green-600" />
            </div>
          </div>
          <p className="text-xl font-bold text-gray-900">{formatCurrency(summary.totalRevenue, currency)}</p>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm text-gray-500">Total Custos</p>
            <div className="w-8 h-8 bg-red-50 rounded-lg flex items-center justify-center">
              <TrendingDown className="w-4 h-4 text-red-600" />
            </div>
          </div>
          <p className="text-xl font-bold text-gray-900">{formatCurrency(summary.totalExpenses, currency)}</p>
        </div>

        <div className={`border rounded-2xl p-5 ${summary.netIncome >= 0 ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
          <div className="flex items-center justify-between mb-3">
            <p className={`text-sm ${summary.netIncome >= 0 ? 'text-green-600' : 'text-red-600'}`}>Resultado Líquido</p>
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${summary.netIncome >= 0 ? 'bg-green-100' : 'bg-red-100'}`}>
              <BarChart3 className={`w-4 h-4 ${summary.netIncome >= 0 ? 'text-green-700' : 'text-red-700'}`} />
            </div>
          </div>
          <p className={`text-xl font-bold ${summary.netIncome >= 0 ? 'text-green-700' : 'text-red-700'}`}>
            {formatCurrency(summary.netIncome, currency)}
          </p>
        </div>
      </div>

      {/* Charts and KPIs */}
      {isPremium ? (
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Revenue vs Expenses Chart */}
          <div className="lg:col-span-2 bg-white border border-gray-200 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-semibold text-gray-900">Receitas vs Custos</h3>
              <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-lg">{new Date().getFullYear()}</span>
            </div>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={chartData} margin={{ top: 5, right: 5, bottom: 5, left: 10 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#EF4444" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94A3B8' }} />
                <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                <Tooltip formatter={(v: any) => formatCurrency(v, currency)} />
                <Area type="monotone" dataKey="revenue" stroke="#10B981" strokeWidth={2} fill="url(#colorRevenue)" name="Receitas" />
                <Area type="monotone" dataKey="expenses" stroke="#EF4444" strokeWidth={2} fill="url(#colorExpenses)" name="Custos" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* KPIs */}
          <div className="bg-white border border-gray-200 rounded-2xl p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Indicadores Financeiros</h3>
            <div className="grid grid-cols-2 gap-3">
              <KPIBadge
                value={kpis.liquidityRatio}
                label="Liquidez Geral"
                good={kpis.liquidityRatio >= 1.5}
                warning={kpis.liquidityRatio >= 1 && kpis.liquidityRatio < 1.5}
              />
              <KPIBadge
                value={kpis.debtRatio * 100}
                label="Endividamento %"
                good={kpis.debtRatio < 0.5}
                warning={kpis.debtRatio >= 0.5 && kpis.debtRatio < 0.7}
              />
              <KPIBadge
                value={kpis.profitMargin}
                label="Margem Lucro %"
                good={kpis.profitMargin > 10}
                warning={kpis.profitMargin > 0 && kpis.profitMargin <= 10}
              />
              <KPIBadge
                value={kpis.returnOnEquity}
                label="ROE %"
                good={kpis.returnOnEquity > 15}
                warning={kpis.returnOnEquity > 0 && kpis.returnOnEquity <= 15}
              />
            </div>

            <div className="mt-4 p-3 bg-[#1E3A5F]/5 rounded-xl">
              <p className="text-xs font-medium text-[#1E3A5F] mb-1">Análise IA</p>
              <p className="text-xs text-gray-600">
                {kpis.profitMargin > 10
                  ? 'Boa margem de lucro. Mantenha o controlo de custos para maximizar resultados.'
                  : kpis.profitMargin > 0
                  ? 'Margem positiva mas baixa. Reveja os seus custos operacionais.'
                  : 'Resultado negativo. Atenção urgente aos custos e receitas.'}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-gradient-to-br from-[#1E3A5F] to-[#0F2247] rounded-2xl p-8 text-center">
          <Crown className="w-12 h-12 text-[#F59E0B] mx-auto mb-4" />
          <h3 className="text-white text-xl font-bold mb-2">Dashboards Executivos</h3>
          <p className="text-white/60 mb-6">
            Aceda a gráficos de receitas vs custos, KPIs financeiros, indicadores de liquidez e muito mais.
          </p>
          <Link
            href="/definicoes?tab=billing"
            className="inline-flex items-center gap-2 bg-[#F59E0B] text-[#1E3A5F] px-6 py-3 rounded-xl font-bold hover:bg-[#D97706] transition-colors"
          >
            <Crown className="w-4 h-4" />
            Upgrade para Premium
          </Link>
        </div>
      )}

      {/* Balance Summary */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white border border-gray-200 rounded-2xl p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Resumo do Balanço</h3>
          <div className="space-y-3">
            {[
              { label: 'Activos Totais', value: summary.totalAssets, color: 'text-blue-600', bg: 'bg-blue-100' },
              { label: 'Passivos Totais', value: summary.totalLiabilities, color: 'text-red-600', bg: 'bg-red-100' },
              { label: 'Capital Próprio', value: summary.totalEquity, color: 'text-green-600', bg: 'bg-green-100' },
              { label: 'Saldo de Caixa', value: summary.cashBalance, color: 'text-amber-600', bg: 'bg-amber-100' },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between">
                <span className="text-sm text-gray-600">{item.label}</span>
                <span className={`font-semibold ${item.color}`}>
                  {formatCurrency(item.value, currency)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Journal Entries */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Lançamentos Recentes</h3>
            <Link href="/lancamentos" className="text-sm text-[#1E3A5F] hover:underline flex items-center gap-1">
              Ver todos <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {recentEntries.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <FileText className="w-10 h-10 mx-auto mb-2 opacity-30" />
              <p className="text-sm">Nenhum lançamento ainda</p>
              <Link href="/lancamentos/novo" className="text-[#1E3A5F] text-sm hover:underline mt-1 block">
                Criar primeiro lançamento
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentEntries.map((entry) => (
                <div key={entry.id} className="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    entry.status === 'POSTED' ? 'bg-green-50' :
                    entry.status === 'CANCELLED' ? 'bg-red-50' : 'bg-gray-50'
                  }`}>
                    {entry.status === 'POSTED' ? (
                      <CheckCircle className="w-4 h-4 text-green-500" />
                    ) : entry.status === 'CANCELLED' ? (
                      <XCircle className="w-4 h-4 text-red-500" />
                    ) : (
                      <Clock className="w-4 h-4 text-gray-400" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">{entry.description}</p>
                    <p className="text-xs text-gray-400">
                      Nº {String(entry.number).padStart(6, '0')} • {formatDate(entry.date)}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-gray-700 whitespace-nowrap">
                    {formatCurrency(entry.totalDebit, currency)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
