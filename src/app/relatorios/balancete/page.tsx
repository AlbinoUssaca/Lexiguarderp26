'use client';

import { Suspense } from 'react';
import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Printer,
  Download,
  RefreshCw,
  AlertCircle,
  BarChart2,
  ChevronLeft,
} from 'lucide-react';
import Link from 'next/link';
import { AppLayout } from '@/components/dashboard/app-layout';
import { formatCurrency } from '@/lib/utils';

interface BalanceteRow {
  code: string;
  name: string;
  type: string;
  debit: number;
  credit: number;
  balance: number;
}

interface BalanceteData {
  rows: BalanceteRow[];
  totals: { debit: number; credit: number; balance: number };
  currency: string;
  companyName: string;
  period: string;
}

const TYPE_LABELS: Record<string, string> = {
  ASSET: 'Activo',
  LIABILITY: 'Passivo',
  EQUITY: 'Capital Próprio',
  REVENUE: 'Proveitos',
  EXPENSE: 'Custos',
};

const TYPE_ORDER = ['ASSET', 'LIABILITY', 'EQUITY', 'REVENUE', 'EXPENSE'];

function BalancetePage() {
  const searchParams = useSearchParams();
  const today = new Date();
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);

  const [startDate, setStartDate] = useState(
    searchParams.get('startDate') || firstDay.toISOString().split('T')[0]
  );
  const [endDate, setEndDate] = useState(
    searchParams.get('endDate') || today.toISOString().split('T')[0]
  );
  const [data, setData] = useState<BalanceteData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/reports?type=balancete&startDate=${startDate}&endDate=${endDate}`
      );
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Erro ao carregar relatório');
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

  const handlePrint = () => {
    window.print();
  };

  const groupedRows = data
    ? TYPE_ORDER.reduce<Record<string, BalanceteRow[]>>((acc, type) => {
        const rows = data.rows.filter((r) => r.type === type);
        if (rows.length > 0) acc[type] = rows;
        return acc;
      }, {})
    : {};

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
              <div className="w-9 h-9 bg-blue-50 rounded-xl flex items-center justify-center">
                <BarChart2 className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-[#1E3A5F]">Balancete de Verificação</h1>
                <p className="text-xs text-gray-500">
                  Resumo de saldos por conta contabilística
                </p>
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
              onClick={handlePrint}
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
          <h3 className="text-lg font-semibold mt-1">Balancete de Verificação</h3>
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
            <p className="text-sm text-gray-500">A carregar balancete...</p>
          </div>
        )}

        {/* Table */}
        {!loading && data && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-[#1E3A5F] text-white">
                    <th className="text-left px-4 py-3 font-semibold w-24">Código</th>
                    <th className="text-left px-4 py-3 font-semibold">Designação da Conta</th>
                    <th className="text-left px-4 py-3 font-semibold w-32">Tipo</th>
                    <th className="text-right px-4 py-3 font-semibold w-36">Débito</th>
                    <th className="text-right px-4 py-3 font-semibold w-36">Crédito</th>
                    <th className="text-right px-4 py-3 font-semibold w-36">Saldo</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(groupedRows).map(([type, rows]) => (
                    <>
                      {/* Group Header */}
                      <tr key={`group-${type}`} className="bg-gray-50 border-t border-gray-100">
                        <td
                          colSpan={6}
                          className="px-4 py-2 text-xs font-bold text-[#1E3A5F] uppercase tracking-wider"
                        >
                          {TYPE_LABELS[type] || type}
                        </td>
                      </tr>
                      {rows.map((row, idx) => (
                        <tr
                          key={`${row.code}-${idx}`}
                          className="border-t border-gray-50 hover:bg-blue-50/30 transition-colors"
                        >
                          <td className="px-4 py-2.5 font-mono text-gray-600">{row.code}</td>
                          <td className="px-4 py-2.5 text-gray-800">{row.name}</td>
                          <td className="px-4 py-2.5 text-gray-500">
                            {TYPE_LABELS[row.type] || row.type}
                          </td>
                          <td className="px-4 py-2.5 text-right font-mono text-gray-700">
                            {row.debit > 0 ? formatCurrency(row.debit, data.currency) : '—'}
                          </td>
                          <td className="px-4 py-2.5 text-right font-mono text-gray-700">
                            {row.credit > 0 ? formatCurrency(row.credit, data.currency) : '—'}
                          </td>
                          <td
                            className={`px-4 py-2.5 text-right font-mono font-medium ${
                              row.balance < 0 ? 'text-red-600' : 'text-gray-800'
                            }`}
                          >
                            {formatCurrency(row.balance, data.currency)}
                          </td>
                        </tr>
                      ))}
                      {/* Subtotal */}
                      <tr key={`subtotal-${type}`} className="bg-gray-50/80 border-t border-gray-200">
                        <td colSpan={3} className="px-4 py-2 text-xs font-semibold text-gray-600 uppercase">
                          Subtotal — {TYPE_LABELS[type]}
                        </td>
                        <td className="px-4 py-2 text-right font-mono text-sm font-semibold text-gray-700">
                          {formatCurrency(
                            rows.reduce((s, r) => s + r.debit, 0),
                            data.currency
                          )}
                        </td>
                        <td className="px-4 py-2 text-right font-mono text-sm font-semibold text-gray-700">
                          {formatCurrency(
                            rows.reduce((s, r) => s + r.credit, 0),
                            data.currency
                          )}
                        </td>
                        <td className="px-4 py-2 text-right font-mono text-sm font-semibold text-gray-800">
                          {formatCurrency(
                            rows.reduce((s, r) => s + r.balance, 0),
                            data.currency
                          )}
                        </td>
                      </tr>
                    </>
                  ))}
                </tbody>
                {/* Grand Totals */}
                <tfoot>
                  <tr className="bg-[#1E3A5F] text-white">
                    <td colSpan={3} className="px-4 py-3 font-bold text-sm uppercase tracking-wide">
                      TOTAIS GERAIS
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-sm">
                      {formatCurrency(data.totals.debit, data.currency)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-sm">
                      {formatCurrency(data.totals.credit, data.currency)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-sm">
                      {formatCurrency(data.totals.balance, data.currency)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {data.rows.length === 0 && (
              <div className="p-12 text-center text-gray-500">
                <BarChart2 className="w-10 h-10 mx-auto mb-3 text-gray-300" />
                <p className="font-medium">Sem movimentos no período seleccionado</p>
                <p className="text-sm mt-1">Ajuste as datas e tente novamente.</p>
              </div>
            )}
          </div>
        )}

        {/* Footer note */}
        {!loading && data && (
          <p className="text-xs text-gray-400 text-center print:block">
            Relatório gerado em {new Date().toLocaleDateString('pt-MZ')} • LEXORA Accounting
          </p>
        )}
      </div>
    </AppLayout>
  );
}

export default function BalanceteSuspensePage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-screen"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#1E3A5F]" /></div>}>
      <BalancetePage />
    </Suspense>
  );
}
