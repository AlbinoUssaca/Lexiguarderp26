import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

// GET /api/fiscal/declarations
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }

  if (session.user.plan !== 'PREMIUM') {
    return NextResponse.json({ error: 'Requer plano Premium' }, { status: 403 });
  }

  const membership = await prisma.companyMember.findFirst({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'asc' },
  });

  if (!membership) {
    return NextResponse.json({ declarations: [] });
  }

  const { searchParams } = new URL(req.url);
  const type = searchParams.get('type');

  const declarations = await prisma.fiscalDeclaration.findMany({
    where: {
      companyId: membership.companyId,
      ...(type ? { type } : {}),
    },
    orderBy: [{ year: 'desc' }, { month: 'desc' }],
  });

  return NextResponse.json({ declarations });
}

// POST /api/fiscal/declarations
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }

  if (session.user.plan !== 'PREMIUM') {
    return NextResponse.json({ error: 'Requer plano Premium' }, { status: 403 });
  }

  const membership = await prisma.companyMember.findFirst({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'asc' },
  });

  if (!membership) {
    return NextResponse.json({ error: 'Nenhuma empresa encontrada' }, { status: 404 });
  }

  let body: { type?: string; year?: number; month?: number };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Corpo inválido' }, { status: 400 });
  }

  const { type = 'VAT', year = new Date().getFullYear(), month } = body;

  const monthNames = [
    'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
    'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez',
  ];
  const periodLabel =
    month ? `${monthNames[month - 1]}/${year}` : String(year);

  // Calculate due date (25th of following month for VAT/INSS, or end of year for annual)
  let dueDate: Date | null = null;
  if (month) {
    const nextMonth = month === 12 ? 1 : month + 1;
    const nextYear = month === 12 ? year + 1 : year;
    dueDate = new Date(nextYear, nextMonth - 1, 25);
  }

  try {
    const declaration = await prisma.fiscalDeclaration.create({
      data: {
        companyId: membership.companyId,
        type,
        period: periodLabel,
        year,
        month: month || null,
        status: 'DRAFT',
        dueDate,
      },
    });

    return NextResponse.json({ declaration }, { status: 201 });
  } catch (err: any) {
    console.error('[FISCAL_DECLARATIONS_POST]', err);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
