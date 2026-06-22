import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

async function getCompany(userId: string) {
  const m = await prisma.companyMember.findFirst({
    where: { userId },
    include: { company: true },
  });
  return m?.company;
}

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const company = await getCompany(session.user.id);
  if (!company) return NextResponse.json({ accounts: [] });

  const accounts = await prisma.bankAccount.findMany({
    where: { companyId: company.id, isActive: true },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ accounts });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (session.user.plan !== 'PREMIUM') {
    return NextResponse.json({ error: 'Requer plano Premium' }, { status: 403 });
  }

  const company = await getCompany(session.user.id);
  if (!company) return NextResponse.json({ error: 'Empresa não encontrada' }, { status: 404 });

  const body = await req.json();
  const account = await prisma.bankAccount.create({
    data: {
      companyId: company.id,
      name: body.name,
      bankName: body.bankName,
      accountNumber: body.accountNumber || null,
      iban: body.iban || null,
      currency: body.currency || company.currency,
    },
  });

  return NextResponse.json(account);
}
