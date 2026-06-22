import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { getAccountBalances, getFinancialSummary } from '@/lib/accounting';
import type { AccountBalance } from '@/types';

// GET /api/reports?type=balancete|dre|balanco&startDate=&endDate=&companyId=
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }

  if (session.user.plan !== 'PREMIUM') {
    return NextResponse.json(
      { error: 'Esta funcionalidade requer plano Premium' },
      { status: 403 }
    );
  }

  const { searchParams } = new URL(req.url);
  const type = searchParams.get('type') || 'balancete';
  const startDateParam = searchParams.get('startDate');
  const endDateParam = searchParams.get('endDate');
  const companyIdParam = searchParams.get('companyId');

  // Resolve company
  let companyId: string;
  if (companyIdParam) {
    // Verify membership
    const membership = await prisma.companyMember.findUnique({
      where: { userId_companyId: { userId: session.user.id, companyId: companyIdParam } },
    });
    if (!membership) {
      return NextResponse.json({ error: 'Empresa não encontrada' }, { status: 404 });
    }
    companyId = companyIdParam;
  } else {
    // Default to first company
    const membership = await prisma.companyMember.findFirst({
      where: { userId: session.user.id },
      include: { company: true },
      orderBy: { createdAt: 'asc' },
    });
    if (!membership) {
      return NextResponse.json({ error: 'Nenhuma empresa encontrada' }, { status: 404 });
    }
    companyId = membership.companyId;
  }

  const company = await prisma.company.findUnique({ where: { id: companyId } });
  if (!company) {
    return NextResponse.json({ error: 'Empresa não encontrada' }, { status: 404 });
  }

  const startDate = startDateParam ? new Date(startDateParam) : undefined;
  const endDate = endDateParam ? new Date(endDateParam + 'T23:59:59') : undefined;

  const periodLabel = (() => {
    const opts: Intl.DateTimeFormatOptions = { day: '2-digit', month: '2-digit', year: 'numeric' };
    const locale = 'pt-MZ';
    const start = startDate
      ? startDate.toLocaleDateString(locale, opts)
      : 'Início';
    const end = endDate
      ? endDate.toLocaleDateString(locale, opts)
      : 'Hoje';
    return `Período: ${start} a ${end}`;
  })();

  try {
    if (type === 'balancete') {
      const balances = await getAccountBalances(companyId, startDate, endDate);

      const totals = balances.reduce(
        (acc, b) => ({
          debit: acc.debit + b.debit,
          credit: acc.credit + b.credit,
          balance: acc.balance + b.balance,
        }),
        { debit: 0, credit: 0, balance: 0 }
      );

      return NextResponse.json({
        rows: balances.map((b) => ({
          code: b.code,
          name: b.name,
          type: b.type,
          debit: b.debit,
          credit: b.credit,
          balance: b.balance,
        })),
        totals,
        currency: company.currency,
        companyName: company.name,
        period: periodLabel,
      });
    }

    if (type === 'dre') {
      const summary = await getFinancialSummary(companyId, startDate, endDate);

      const grossResult = summary.totalRevenue - 0; // CMV separate if needed
      const ebit = summary.totalRevenue - summary.totalExpenses;
      const netIncome = ebit; // simplified (no tax line in basic model)

      const pct = (val: number) =>
        summary.totalRevenue > 0
          ? Math.round((val / summary.totalRevenue) * 1000) / 10
          : 0;

      const sections = [
        {
          label: 'Proveitos Operacionais (Vendas e Serviços)',
          amount: summary.totalRevenue,
          percentage: 100,
          sign: '+',
        },
        {
          label: '(-) Custos Operacionais',
          amount: -summary.totalExpenses,
          percentage: -pct(summary.totalExpenses),
          sign: '-',
        },
        {
          label: 'Resultado Operacional (EBIT)',
          amount: ebit,
          percentage: pct(ebit),
          isSubtotal: true,
          sign: '=',
        },
        {
          label: 'Resultado Antes de Impostos',
          amount: ebit,
          percentage: pct(ebit),
          sign: '=',
        },
        {
          label: '(-) Imposto sobre o Rendimento (estimado)',
          amount: 0,
          percentage: 0,
          sign: '-',
        },
        {
          label: 'RESULTADO LÍQUIDO DO PERÍODO',
          amount: netIncome,
          percentage: pct(netIncome),
          isTotal: true,
          sign: '=',
        },
      ];

      const chartData = [
        { name: 'Receitas', valor: summary.totalRevenue },
        { name: 'Custos', valor: summary.totalExpenses },
        { name: 'Resultado', valor: Math.max(0, netIncome) },
      ];

      return NextResponse.json({
        sections,
        chartData,
        currency: company.currency,
        companyName: company.name,
        period: periodLabel,
        totalRevenue: summary.totalRevenue,
        netIncome,
      });
    }

    if (type === 'balanco') {
      const summary = await getFinancialSummary(companyId, startDate, endDate);
      const balances = await getAccountBalances(companyId, startDate, endDate);

      const assets = balances.filter((b) => b.type === 'ASSET');
      const liabilities = balances.filter((b) => b.type === 'LIABILITY');
      const equity = balances.filter((b) => b.type === 'EQUITY');

      return NextResponse.json({
        assets,
        liabilities,
        equity,
        summary,
        currency: company.currency,
        companyName: company.name,
        period: periodLabel,
      });
    }

    return NextResponse.json({ error: 'Tipo de relatório inválido' }, { status: 400 });
  } catch (err: any) {
    console.error('[REPORTS_GET]', err);
    return NextResponse.json(
      { error: 'Erro interno ao gerar relatório' },
      { status: 500 }
    );
  }
}
