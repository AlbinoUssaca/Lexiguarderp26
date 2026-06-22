import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { DashboardClient } from './dashboard-client';
import { getFinancialSummary, getMonthlyChartData, calculateKPIs } from '@/lib/accounting';

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect('/login');

  const membership = await prisma.companyMember.findFirst({
    where: { userId: session.user.id },
    include: { company: true },
    orderBy: { createdAt: 'asc' },
  });

  if (!membership) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <h2 className="text-xl font-bold text-gray-700 mb-2">Nenhuma empresa encontrada</h2>
          <p className="text-gray-500">Registe-se novamente para criar uma empresa.</p>
        </div>
      </div>
    );
  }

  const company = membership.company;
  const currentYear = new Date().getFullYear();
  const startOfYear = new Date(currentYear, 0, 1);
  const endOfYear = new Date(currentYear, 11, 31);

  const [summary, chartData, kpis, totalEntries] = await Promise.all([
    getFinancialSummary(company.id, startOfYear, endOfYear),
    getMonthlyChartData(company.id, currentYear),
    calculateKPIs(company.id, startOfYear, endOfYear),
    prisma.journalEntry.count({ where: { companyId: company.id } }),
  ]);

  const recentEntries = await prisma.journalEntry.findMany({
    where: { companyId: company.id },
    orderBy: { createdAt: 'desc' },
    take: 5,
    include: {
      lines: {
        include: { account: { select: { code: true, name: true } } },
        take: 2,
      },
    },
  });

  const isPremium = session.user.plan === 'PREMIUM';
  const freeLimitReached = !isPremium && totalEntries >= 20;

  return (
    <DashboardClient
      company={company}
      summary={summary}
      chartData={chartData}
      kpis={kpis}
      recentEntries={recentEntries}
      isPremium={isPremium}
      freeLimitReached={freeLimitReached}
      totalEntries={totalEntries}
      currency={company.currency}
    />
  );
}
