'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import {
  Crown,
  FileText,
  TrendingUp,
  BarChart2,
  BookOpen,
  ArrowRightLeft,
  PieChart,
  Lock,
  ChevronRight,
  Calendar,
} from 'lucide-react';
import { AppLayout } from '@/components/dashboard/app-layout';

const REPORT_CARDS = [
  {
    type: 'balancete',
    title: 'Balancete de Verificação',
    description: 'Resumo de todos os saldos devedores e credores das contas do plano contabilístico.',
    icon: BarChart2,
    color: 'text-blue-600',
    bg: 'bg-blue-50',
  },
  {
    type: 'dre',
    title: 'Demonstração de Resultados',
    description: 'Demonstração do desempenho financeiro: receitas, custos e resultado do período.',
    icon: TrendingUp,
    color: 'text-emerald-600',
    bg: 'bg-emerald-50',
  },
  {
    type: 'balanco',
    title: 'Balanço Patrimonial',
    description: 'Posição financeira da empresa: activos, passivos e capital próprio.',
    icon: PieChart,
    color: 'text-purple-600',
    bg: 'bg-purple-50',
  },
  {
    type: 'razao',
    title: 'Razão Geral',
    description: 'Historial detalhado de todos os movimentos por conta contabilística.',
    icon: BookOpen,
    color: 'text-orange-600',
    bg: 'bg-orange-50',
  },
  {
    type: 'fluxo-caixa',
    title: 'Fluxo de Caixa',
    description: 'Entradas e saídas de caixa agrupadas por actividades operacionais, de investimento e financiamento.',
    icon: ArrowRightLeft,
    color: 'text-cyan-600',
    bg: 'bg-cyan-50',
  },
  {
    type: 'dmpl',
    title: 'DMPL',
    description: 'Demonstração das mutações no patrimônio líquido durante o exercício.',
    icon: FileText,
    color: 'text-rose-600',
    bg: 'bg-rose-50',
  },
];

export default function RelatoriosPage() {
  const { data: session } = useSession();
  const isPremium = session?.user?.plan === 'PREMIUM';

  const today = new Date();
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
  const [startDate, setStartDate] = useState(firstDay.toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(today.toISOString().split('T')[0]);

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#1E3A5F]">Relatórios</h1>
            <p className="text-sm text-gray-500 mt-1">
              Gere e exporte relatórios financeiros do seu negócio
            </p>
          </div>
          {isPremium && (
            <div className="flex items-center gap-1.5 bg-[#F59E0B]/10 text-[#F59E0B] border border-[#F59E0B]/30 rounded-xl px-3 py-1.5 text-sm font-medium">
              <Crown className="w-4 h-4" />
              Premium Activo
            </div>
          )}
        </div>

        {/* Date filters */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-wrap gap-4 items-end">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Calendar className="w-4 h-4" />
            <span className="font-medium">Período:</span>
          </div>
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
        </div>

        {/* Premium Gate */}
        {!isPremium && (
          <div className="relative">
            {/* Blurred background cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 blur-sm pointer-events-none select-none">
              {REPORT_CARDS.map((card) => (
                <div key={card.type} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                  <div className={`w-11 h-11 ${card.bg} rounded-xl flex items-center justify-center mb-4`}>
                    <card.icon className={`w-5 h-5 ${card.color}`} />
                  </div>
                  <h3 className="font-semibold text-[#1E3A5F] mb-1">{card.title}</h3>
                  <p className="text-sm text-gray-500 mb-4">{card.description}</p>
                  <div className="w-full bg-[#1E3A5F] text-white text-sm font-medium rounded-xl py-2.5 text-center">
                    Gerar Relatório
                  </div>
                </div>
              ))}
            </div>

            {/* Overlay */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="bg-white rounded-2xl shadow-2xl border border-[#F59E0B]/30 p-8 text-center max-w-sm mx-4">
                <div className="w-16 h-16 bg-[#F59E0B]/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Crown className="w-8 h-8 text-[#F59E0B]" />
                </div>
                <h2 className="text-xl font-bold text-[#1E3A5F] mb-2">
                  Funcionalidade Premium
                </h2>
                <p className="text-gray-500 text-sm mb-6">
                  Os relatórios financeiros estão disponíveis apenas no plano Premium.
                  Actualize agora para aceder a todos os relatórios.
                </p>
                <div className="flex items-center gap-2 text-xs text-gray-400 justify-center mb-6">
                  <Lock className="w-3.5 h-3.5" />
                  Balancete, DRE, Balanço, Razão, Fluxo de Caixa, DMPL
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
            </div>
          </div>
        )}

        {/* Report Cards Grid (Premium) */}
        {isPremium && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {REPORT_CARDS.map((card) => (
              <div
                key={card.type}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition-shadow group"
              >
                <div className={`w-11 h-11 ${card.bg} rounded-xl flex items-center justify-center mb-4`}>
                  <card.icon className={`w-5 h-5 ${card.color}`} />
                </div>
                <h3 className="font-semibold text-[#1E3A5F] mb-1">{card.title}</h3>
                <p className="text-sm text-gray-500 mb-5 leading-relaxed">{card.description}</p>
                <Link
                  href={`/relatorios/${card.type}?startDate=${startDate}&endDate=${endDate}`}
                  className="inline-flex items-center gap-2 w-full justify-center bg-[#1E3A5F] hover:bg-[#16304f] text-white text-sm font-medium rounded-xl py-2.5 transition-colors group-hover:bg-[#F59E0B]"
                >
                  Gerar Relatório
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
