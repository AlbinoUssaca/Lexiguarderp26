import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { LancamentosClient } from './lancamentos-client';

export const metadata = {
  title: 'Lançamentos | LEXORA',
};

export default async function LancamentosPage() {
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
  const isPremium = session.user.plan === 'PREMIUM';
  const totalEntries = await prisma.journalEntry.count({
    where: { companyId: company.id },
  });

  // Initial page of entries (most recent first)
  const entries = await prisma.journalEntry.findMany({
    where: { companyId: company.id },
    orderBy: [{ date: 'desc' }, { number: 'desc' }],
    take: 25,
    include: {
      lines: {
        include: {
          account: { select: { id: true, code: true, name: true, type: true } },
        },
        orderBy: { debit: 'desc' },
      },
    },
  });

  return (
    <LancamentosClient
      entries={entries}
      companyId={company.id}
      companyName={company.name}
      currency={company.currency}
      isPremium={isPremium}
      totalEntries={totalEntries}
    />
  );
}
