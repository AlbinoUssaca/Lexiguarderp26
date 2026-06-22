import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const accountId = req.nextUrl.searchParams.get('accountId');
  if (!accountId) return NextResponse.json({ transactions: [] });

  const account = await prisma.bankAccount.findFirst({
    where: { id: accountId },
    include: { company: { include: { members: { where: { userId: session.user.id } } } } },
  });

  if (!account || account.company.members.length === 0) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const transactions = await prisma.bankTransaction.findMany({
    where: { bankAccountId: accountId },
    orderBy: { date: 'desc' },
    take: 50,
  });

  return NextResponse.json({ transactions });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  const { bankAccountId, date, description, amount, type, reference } = body;

  const tx = await prisma.bankTransaction.create({
    data: {
      bankAccountId,
      date: new Date(date),
      description,
      amount: parseFloat(amount),
      type,
      reference: reference || null,
    },
  });

  return NextResponse.json(tx);
}
