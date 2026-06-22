'use client';

import { Suspense } from 'react';
import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Printer,
  RefreshCw,
  AlertCircle,
  TrendingUp,
  ChevronLeft,
  TrendingDown,
  Minus,
} from 'lucide-react';
import Link from 'next/link';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { AppLayout } from '@/components/dashboard/app-layout';
import { formatCurrency } from '@/lib/utils';

interface DRESection {
  label: string;
  amount: number;
  percentage: number;
  isSubtotal?: boolean;
  isTotal?: boolean;
  sign?: '+' | '-' | '=';
}

interface DREData {
  sections: DRESection[];
  chartData: { name: string; valor: number }[];
  currency: string;
  companyName: string;
  period: string;
  totalRevenue: number;
  netIncome: number;
}

const formatPct = (pct: number) =>
  pct === 0 ? '—' : `${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%`;

const CustomTooltip = ({
  active,
  payload,
  label,
  currency,
}: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-3 text-sm">
        <p className="font-semibold text-[#1E3A5F] mb-1">{label}</p>
        {payload.map((p: any) => (
          <p key={p.name} style={{ color: p.color }}>
            {formatCurrency(p.value, currency)}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

function DrePage() {
  const searchParams = useSearchParams();
  const today = new Date();
  const firstDay = new Date(today.getFullYear(), 0, 1);

  const [startDate, setStartDate] = useState(
    searchParams.get('startDate') || firstDay.toISOString().split('T')[0]
  );
  const [endDate, setEndDate] = useState(
    searchParams.get('endDate') || today.toISOString().split('T')[0]
  );
  const [data, setData] = useState<DREData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/reports?type=dre&startDate=${startDate}&endDate=${endDate}`
      );
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Erro ao carregar DRE');
      }
      const json = await res.json();
      setData(json);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const getRowStyle = (section: DRESection) => {
    if (section.isTotal)
      return 'bg-[#1E3A5F] text-white font-bold';
    if (section.isSubtotal)
      return 'bg-gray-50 text-[#1E3A5F] font-semibold border-t-2 border-[#1E3A5F]/20';
    return 'text-gray-700 hover:bg-blue-50/30 transition-colors';
  };

  const getAmountStyle = (section: DRESection) => {
    if (section.isTotal) return 'text-white';
    if (section.amount < 0) return 'text-red-500';
    if (section.amount > 0 && section.isSubtotal) return 'text-[#10B981] font-semibold';
    return '';
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 print:hidden">
          <Link
            href="/relatorios"
            className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-[#1E3A5F] transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            Relatórios
          </Link>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 bg-emerald-50 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-[#1E3A5F]">
                  Demonstração de Resultados
                </h1>
                <p className="text-xs text-gray-500">DRE — Exercício económico</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={fetchData}
              className="inline-flex items-center gap-2 px-3 py-2 text-sm text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Actualizar
            </button>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-[#1E3A5F] text-white rounded-xl hover:bg-[#16304f] transition-colors"
            >
              <Printer className="w-4 h-4" />
              Exportar PDF
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-wrap gap-4 items-end print:hidden">
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-600 whitespace-nowrap">Data Início</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/20 focus:border-[#1E3A5F]"
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-600 whitespace-nowrap">Data Fim</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/20 focus:border-[#1E3A5F]"
            />
          </div>
          <button
            onClick={fetchData}
            className="px-4 py-2 bg-[#1E3A5F] text-white text-sm font-medium rounded-xl hover:bg-[#16304f] transition-colors"
          >
            Filtrar
          </button>
        </div>

        {/* Print Header */}
        <div className="hidden print:block text-center mb-6">
          <h2 className="text-2xl font-bold text-[#1E3A5F]">
            {data?.companyName || 'LEXORA'}
          </h2>
          <h3 className="text-lg font-semibold mt-1">
            Demonstração de Resultados (DRE)
          </h3>
          <p className="text-sm text-gray-500 mt-1">{data?.period}</p>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center">
            <div className="w-8 h-8 border-2 border-[#1E3A5F]/20 border-t-[#1E3A5F] rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm text-gray-500">A calcular demonstração de resultados...</p>
          </div>
        )}

        {!loading && data && (
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {/* DRE Table */}
            <div className="lg:col-span-3 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-100">
                <h2 className="font-semibold text-[#1E3A5F]">Demonstração de Resultados</h2>
                {data.period && (
                  <p className="text-xs text-gray-400 mt-0.5">{data.period}</p>
                )}
              </div>
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      Rubrica
                    </th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide w-40">
                      Valor
                    </th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide w-24">
                      % Receita
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.sections.map((section, idx) => (
                    <tr
                      key={idx}
                      className={`border-t border-gray-50 ${getRowStyle(section)}`}
                    >
                      <td className="px-5 py-3 flex items-center gap-2">
                        {section.sign === '+' && (
                          <span className="text-[#10B981] text-xs font-bold w-4">+</span>
                        )}
                        {section.sign === '-' && (
                          <span className="text-red-500 text-xs font-bold w-4">−</span>
                        )}
                        {section.sign === '=' && (
                          <span className="text-[#1E3A5F] text-xs font-bold w-4">=</span>
                        )}
                        {!section.sign && <span className="w-4" />}
                        {section.label}
                      </td>
                      <td
                        className={`px-4 py-3 text-right font-mono ${getAmountStyle(section)}`}
                      >
                        {formatCurrency(section.amount, data.currency)}
                      </td>
                      <td
                        className={`px-4 py-3 text-right font-mono text-xs ${
                          section.isTotal ? 'text-white/80' : 'text-gray-400'
                        }`}
                      >
                        {formatPct(section.percentage)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Chart + KPIs */}
            <div className="lg:col-span-2 space-y-4">
              {/* KPI Cards */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
                  <p className="text-xs text-gray-500 mb-1">Total Receitas</p>
                  <p className="font-bold text-[#10B981] text-sm">
                    {formatCurrency(data.totalRevenue, data.currency)}
                  </p>
                  <TrendingUp className="w-4 h-4 text-[#10B981] mt-1" />
                </div>
                <div
                  className={`bg-white rounded-2xl border shadow-sm p-4 ${
                    data.netIncome >= 0
                      ? 'border-[#10B981]/30'
                      : 'border-red-200'
                  }`}
                >
                  <p className="text-xs text-gray-500 mb-1">Resultado Líquido</p>
                  <p
                    className={`font-bold text-sm ${
                      data.netIncome >= 0 ? 'text-[#10B981]' : 'text-red-500'
                    }`}
                  >
                    {formatCurrency(data.netIncome, data.currency)}
                  </p>
                  {data.netIncome >= 0 ? (
                    <TrendingUp className="w-4 h-4 text-[#10B981] mt-1" />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-red-500 mt-1" />
                  )}
                </div>
              </div>

              {/* Bar Chart */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 print:hidden">
                <h3 className="text-sm font-semibold text-[#1E3A5F] mb-4">
                  Visão Comparativa
                </h3>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart
                    data={data.chartData}
                    margin={{ top: 5, right: 10, left: 0, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 11, fill: '#6b7280' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 10, fill: '#6b7280' }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) =>
                        v >= 1000000
                          ? `${(v / 1000000).toFixed(1)}M`
                          : v >= 1000
                          ? `${(v / 1000).toFixed(0)}K`
                          : String(v)
                      }
                    />
                    <Tooltip
                      content={<CustomTooltip currency={data.currency} />}
                    />
                    <Bar
                      dataKey="valor"
                      fill="#1E3A5F"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {!loading && data && (
          <p className="text-xs text-gray-400 text-center print:block">
            Relatório gerado em {new Date().toLocaleDateString('pt-MZ')} •
            LEXORA Accounting
          </p>
        )}
      </div>
    </AppLayout>
  );
}

export default function DreSuspensePage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-screen"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#1E3A5F]" /></div>}>
      <DrePage />
    </Suspense>
  );
}
