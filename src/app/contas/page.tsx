import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { ContasClient } from './contas-client';

export const metadata = {
  title: 'Plano de Contas | LEXORA',
};

export default async function ContasPage() {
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

  const accounts = await prisma.chartAccount.findMany({
    where: { companyId: company.id },
    orderBy: { code: 'asc' },
    include: {
      parent: { select: { id: true, code: true, name: true } },
      children: { select: { id: true } },
    },
  });

  const isPremium = session.user.plan === 'PREMIUM';

  return (
    <ContasClient
      accounts={accounts}
      companyId={company.id}
      companyName={company.name}
      isPremium={isPremium}
    />
  );
}
