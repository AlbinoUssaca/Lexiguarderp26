import { prisma } from './db';
import type { AccountBalance, FinancialSummary, KPIData, ChartDataPoint } from '@/types';

export async function getAccountBalances(
  companyId: string,
  startDate?: Date,
  endDate?: Date
): Promise<AccountBalance[]> {
  const whereDate: Record<string, unknown> = {};
  if (startDate) whereDate.gte = startDate;
  if (endDate) whereDate.lte = endDate;

  const accounts = await prisma.chartAccount.findMany({
    where: { companyId, isActive: true },
    include: {
      journalLines: {
        include: {
          journalEntry: {
            select: { status: true, date: true },
          },
        },
        where: {
          journalEntry: {
            status: 'POSTED',
            ...(startDate || endDate ? { date: whereDate } : {}),
          },
        },
      },
    },
    orderBy: { code: 'asc' },
  });

  return accounts.map((account) => {
    const debit = account.journalLines.reduce((sum, line) => sum + line.debit, 0);
    const credit = account.journalLines.reduce((sum, line) => sum + line.credit, 0);
    const balance =
      account.nature === 'DEBIT' ? debit - credit : credit - debit;

    return {
      accountId: account.id,
      code: account.code,
      name: account.name,
      type: account.type as any,
      nature: account.nature as any,
      debit,
      credit,
      balance,
    };
  });
}

export async function getFinancialSummary(
  companyId: string,
  startDate?: Date,
  endDate?: Date
): Promise<FinancialSummary> {
  const balances = await getAccountBalances(companyId, startDate, endDate);

  const totalAssets = balances
    .filter((b) => b.type === 'ASSET')
    .reduce((sum, b) => sum + Math.max(0, b.balance), 0);

  const totalLiabilities = balances
    .filter((b) => b.type === 'LIABILITY')
    .reduce((sum, b) => sum + Math.max(0, b.balance), 0);

  const totalEquity = balances
    .filter((b) => b.type === 'EQUITY')
    .reduce((sum, b) => sum + Math.max(0, b.balance), 0);

  const totalRevenue = balances
    .filter((b) => b.type === 'REVENUE')
    .reduce((sum, b) => sum + Math.max(0, b.balance), 0);

  const totalExpenses = balances
    .filter((b) => b.type === 'EXPENSE')
    .reduce((sum, b) => sum + Math.max(0, b.balance), 0);

  const netIncome = totalRevenue - totalExpenses;

  const cashAccounts = balances.filter(
    (b) => b.type === 'ASSET' && (b.code.startsWith('11') || b.code.startsWith('12'))
  );
  const cashBalance = cashAccounts.reduce((sum, b) => sum + b.balance, 0);

  return {
    totalAssets,
    totalLiabilities,
    totalEquity,
    totalRevenue,
    totalExpenses,
    netIncome,
    cashBalance,
  };
}

export async function getMonthlyChartData(
  companyId: string,
  year: number
): Promise<ChartDataPoint[]> {
  const months = [
    'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
    'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez',
  ];

  const data: ChartDataPoint[] = [];

  for (let m = 0; m < 12; m++) {
    const start = new Date(year, m, 1);
    const end = new Date(year, m + 1, 0, 23, 59, 59);
    const summary = await getFinancialSummary(companyId, start, end);

    data.push({
      month: months[m],
      revenue: summary.totalRevenue,
      expenses: summary.totalExpenses,
      profit: summary.netIncome,
    });
  }

  return data;
}

export async function calculateKPIs(
  companyId: string,
  startDate?: Date,
  endDate?: Date
): Promise<KPIData> {
  const summary = await getFinancialSummary(companyId, startDate, endDate);

  const currentAssets = summary.cashBalance;
  const liquidityRatio = summary.totalLiabilities > 0
    ? currentAssets / summary.totalLiabilities
    : 0;

  const debtRatio = summary.totalAssets > 0
    ? summary.totalLiabilities / summary.totalAssets
    : 0;

  const profitMargin = summary.totalRevenue > 0
    ? (summary.netIncome / summary.totalRevenue) * 100
    : 0;

  const returnOnEquity = summary.totalEquity > 0
    ? (summary.netIncome / summary.totalEquity) * 100
    : 0;

  return {
    liquidityRatio: Math.round(liquidityRatio * 100) / 100,
    debtRatio: Math.round(debtRatio * 100) / 100,
    profitMargin: Math.round(profitMargin * 100) / 100,
    returnOnEquity: Math.round(returnOnEquity * 100) / 100,
    revenueGrowth: 0,
    expenseGrowth: 0,
  };
}

export const MOZAMBIQUE_CHART_OF_ACCOUNTS = [
  { code: '1', name: 'MEIOS LIBERTOS', nature: 'DEBIT', type: 'ASSET', level: 1 },
  { code: '11', name: 'Caixa e equivalentes de caixa', nature: 'DEBIT', type: 'ASSET', level: 2, parentCode: '1' },
  { code: '111', name: 'Caixa', nature: 'DEBIT', type: 'ASSET', level: 3, parentCode: '11' },
  { code: '112', name: 'Depósitos à ordem', nature: 'DEBIT', type: 'ASSET', level: 3, parentCode: '11' },
  { code: '113', name: 'Depósitos a prazo', nature: 'DEBIT', type: 'ASSET', level: 3, parentCode: '11' },
  { code: '12', name: 'Aplicações de capital', nature: 'DEBIT', type: 'ASSET', level: 2, parentCode: '1' },
  { code: '121', name: 'Títulos negociáveis', nature: 'DEBIT', type: 'ASSET', level: 3, parentCode: '12' },
  { code: '2', name: 'CONTAS DE TERCEIROS', nature: 'DEBIT', type: 'ASSET', level: 1 },
  { code: '21', name: 'Clientes', nature: 'DEBIT', type: 'ASSET', level: 2, parentCode: '2' },
  { code: '211', name: 'Clientes nacionais', nature: 'DEBIT', type: 'ASSET', level: 3, parentCode: '21' },
  { code: '212', name: 'Clientes estrangeiros', nature: 'DEBIT', type: 'ASSET', level: 3, parentCode: '21' },
  { code: '22', name: 'Fornecedores', nature: 'CREDIT', type: 'LIABILITY', level: 2, parentCode: '2' },
  { code: '221', name: 'Fornecedores nacionais', nature: 'CREDIT', type: 'LIABILITY', level: 3, parentCode: '22' },
  { code: '222', name: 'Fornecedores estrangeiros', nature: 'CREDIT', type: 'LIABILITY', level: 3, parentCode: '22' },
  { code: '23', name: 'Pessoal', nature: 'CREDIT', type: 'LIABILITY', level: 2, parentCode: '2' },
  { code: '231', name: 'Remunerações a pagar', nature: 'CREDIT', type: 'LIABILITY', level: 3, parentCode: '23' },
  { code: '24', name: 'Estado e outros entes públicos', nature: 'CREDIT', type: 'LIABILITY', level: 2, parentCode: '2' },
  { code: '241', name: 'Imposto sobre o rendimento', nature: 'CREDIT', type: 'LIABILITY', level: 3, parentCode: '24' },
  { code: '242', name: 'IVA', nature: 'CREDIT', type: 'LIABILITY', level: 3, parentCode: '24' },
  { code: '243', name: 'INSS', nature: 'CREDIT', type: 'LIABILITY', level: 3, parentCode: '24' },
  { code: '3', name: 'EXISTÊNCIAS', nature: 'DEBIT', type: 'ASSET', level: 1 },
  { code: '31', name: 'Mercadorias', nature: 'DEBIT', type: 'ASSET', level: 2, parentCode: '3' },
  { code: '32', name: 'Matérias-primas', nature: 'DEBIT', type: 'ASSET', level: 2, parentCode: '3' },
  { code: '33', name: 'Produtos em vias de fabrico', nature: 'DEBIT', type: 'ASSET', level: 2, parentCode: '3' },
  { code: '34', name: 'Produtos acabados', nature: 'DEBIT', type: 'ASSET', level: 2, parentCode: '3' },
  { code: '4', name: 'IMOBILIZAÇÕES', nature: 'DEBIT', type: 'ASSET', level: 1 },
  { code: '41', name: 'Imobilizações incorpóreas', nature: 'DEBIT', type: 'ASSET', level: 2, parentCode: '4' },
  { code: '42', name: 'Imobilizações corpóreas', nature: 'DEBIT', type: 'ASSET', level: 2, parentCode: '4' },
  { code: '421', name: 'Terrenos e recursos naturais', nature: 'DEBIT', type: 'ASSET', level: 3, parentCode: '42' },
  { code: '422', name: 'Edifícios', nature: 'DEBIT', type: 'ASSET', level: 3, parentCode: '42' },
  { code: '423', name: 'Equipamento', nature: 'DEBIT', type: 'ASSET', level: 3, parentCode: '42' },
  { code: '424', name: 'Viaturas', nature: 'DEBIT', type: 'ASSET', level: 3, parentCode: '42' },
  { code: '5', name: 'CAPITAL E RESERVAS', nature: 'CREDIT', type: 'EQUITY', level: 1 },
  { code: '51', name: 'Capital', nature: 'CREDIT', type: 'EQUITY', level: 2, parentCode: '5' },
  { code: '511', name: 'Capital subscrito', nature: 'CREDIT', type: 'EQUITY', level: 3, parentCode: '51' },
  { code: '52', name: 'Reservas', nature: 'CREDIT', type: 'EQUITY', level: 2, parentCode: '5' },
  { code: '521', name: 'Reserva legal', nature: 'CREDIT', type: 'EQUITY', level: 3, parentCode: '52' },
  { code: '53', name: 'Resultados transitados', nature: 'CREDIT', type: 'EQUITY', level: 2, parentCode: '5' },
  { code: '6', name: 'PROVEITOS', nature: 'CREDIT', type: 'REVENUE', level: 1 },
  { code: '61', name: 'Vendas', nature: 'CREDIT', type: 'REVENUE', level: 2, parentCode: '6' },
  { code: '611', name: 'Vendas de mercadorias', nature: 'CREDIT', type: 'REVENUE', level: 3, parentCode: '61' },
  { code: '612', name: 'Vendas de produtos', nature: 'CREDIT', type: 'REVENUE', level: 3, parentCode: '61' },
  { code: '62', name: 'Prestações de serviços', nature: 'CREDIT', type: 'REVENUE', level: 2, parentCode: '6' },
  { code: '63', name: 'Outros proveitos operacionais', nature: 'CREDIT', type: 'REVENUE', level: 2, parentCode: '6' },
  { code: '69', name: 'Outros proveitos e ganhos financeiros', nature: 'CREDIT', type: 'REVENUE', level: 2, parentCode: '6' },
  { code: '7', name: 'CUSTOS', nature: 'DEBIT', type: 'EXPENSE', level: 1 },
  { code: '71', name: 'Custo das mercadorias vendidas', nature: 'DEBIT', type: 'EXPENSE', level: 2, parentCode: '7' },
  { code: '72', name: 'Custos com o pessoal', nature: 'DEBIT', type: 'EXPENSE', level: 2, parentCode: '7' },
  { code: '721', name: 'Remunerações', nature: 'DEBIT', type: 'EXPENSE', level: 3, parentCode: '72' },
  { code: '722', name: 'Encargos sociais', nature: 'DEBIT', type: 'EXPENSE', level: 3, parentCode: '72' },
  { code: '73', name: 'Fornecimentos e serviços externos', nature: 'DEBIT', type: 'EXPENSE', level: 2, parentCode: '7' },
  { code: '731', name: 'Electricidade e água', nature: 'DEBIT', type: 'EXPENSE', level: 3, parentCode: '73' },
  { code: '732', name: 'Comunicações', nature: 'DEBIT', type: 'EXPENSE', level: 3, parentCode: '73' },
  { code: '733', name: 'Rendas e alugueres', nature: 'DEBIT', type: 'EXPENSE', level: 3, parentCode: '73' },
  { code: '74', name: 'Amortizações do exercício', nature: 'DEBIT', type: 'EXPENSE', level: 2, parentCode: '7' },
  { code: '75', name: 'Impostos', nature: 'DEBIT', type: 'EXPENSE', level: 2, parentCode: '7' },
  { code: '79', name: 'Outros custos e perdas financeiras', nature: 'DEBIT', type: 'EXPENSE', level: 2, parentCode: '7' },
];

export async function seedDefaultChartOfAccounts(companyId: string): Promise<void> {
  const codeToId = new Map<string, string>();

  // Sort by level to ensure parents created first
  const sorted = [...MOZAMBIQUE_CHART_OF_ACCOUNTS].sort((a, b) => a.level - b.level);

  for (const account of sorted) {
    const parentCode = (account as any).parentCode;
    const parentId = parentCode ? codeToId.get(parentCode) : undefined;

    const created = await prisma.chartAccount.upsert({
      where: { companyId_code: { companyId, code: account.code } },
      create: {
        companyId,
        code: account.code,
        name: account.name,
        nature: account.nature,
        type: account.type,
        level: account.level,
        parentId: parentId || null,
        allowEntries: account.level >= 3,
      },
      update: {},
    });

    codeToId.set(account.code, created.id);
  }
}
