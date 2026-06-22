import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

async function getCompany(userId: string) {
  const m = await prisma.companyMember.findFirst({ where: { userId }, include: { company: true } });
  return m?.company;
}

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const company = await getCompany(session.user.id);
  if (!company) return NextResponse.json({ budgets: [] });

  const budgets = await prisma.budget.findMany({
    where: { companyId: company.id },
    include: { lines: true },
    orderBy: { year: 'desc' },
  });
  return NextResponse.json({ budgets });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (session.user.plan !== 'PREMIUM') return NextResponse.json({ error: 'Premium required' }, { status: 403 });

  const company = await getCompany(session.user.id);
  if (!company) return NextResponse.json({ error: 'Company not found' }, { status: 404 });

  const body = await req.json();
  const budget = await prisma.budget.create({
    data: {
      companyId: company.id,
      name: body.name,
      year: parseInt(body.year),
      description: body.description || null,
    },
    include: { lines: true },
  });
  return NextResponse.json(budget);
}
