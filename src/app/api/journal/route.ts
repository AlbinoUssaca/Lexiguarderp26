import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { z } from 'zod';

const FREE_PLAN_LIMIT = 20;

// ─── Validation ───────────────────────────────────────────────────────────────

const journalLineSchema = z.object({
  accountId: z.string().min(1, 'Conta obrigatória'),
  description: z.string().max(500).nullable().optional(),
  debit: z.number().min(0).default(0),
  credit: z.number().min(0).default(0),
  costCenter: z.string().max(100).nullable().optional(),
  currency: z.string().max(10).optional(),
  exchangeRate: z.number().positive().optional(),
});

const createJournalSchema = z.object({
  date: z.string().min(1, 'Data obrigatória'),
  description: z.string().min(1, 'Descrição obrigatória').max(500),
  reference: z.string().max(100).nullable().optional(),
  type: z.enum(['GENERAL', 'OPENING', 'CLOSING', 'ADJUSTMENT', 'REVERSAL']).default('GENERAL'),
  status: z.enum(['DRAFT', 'POSTED']).default('DRAFT'),
  lines: z.array(journalLineSchema).min(2, 'Mínimo de 2 linhas'),
});

// ─── Helper: get user's first company ────────────────────────────────────────

async function getUserCompanyAndPlan(userId: string) {
  const [membership, user] = await Promise.all([
    prisma.companyMember.findFirst({
      where: { userId },
      include: { company: true },
      orderBy: { createdAt: 'asc' },
    }),
    prisma.user.findUnique({ where: { id: userId }, select: { plan: true } }),
  ]);
  return {
    company: membership?.company ?? null,
    isPremium: user?.plan === 'PREMIUM',
  };
}

// ─── GET /api/journal ─────────────────────────────────────────────────────────

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const { company, isPremium } = await getUserCompanyAndPlan(session.user.id);
    if (!company) {
      return NextResponse.json({ error: 'Empresa não encontrada' }, { status: 404 });
    }

    const { searchParams } = new URL(req.url);
    const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
    const pageSize = Math.min(100, Math.max(1, parseInt(searchParams.get('pageSize') || '25')));
    const status = searchParams.get('status') || undefined;
    const type = searchParams.get('type') || undefined;
    const dateFrom = searchParams.get('dateFrom') || undefined;
    const dateTo = searchParams.get('dateTo') || undefined;

    const where: Record<string, unknown> = { companyId: company.id };
    if (status) where.status = status;
    if (type) where.type = type;
    if (dateFrom || dateTo) {
      const dateFilter: Record<string, Date> = {};
      if (dateFrom) dateFilter.gte = new Date(dateFrom);
      if (dateTo) {
        const to = new Date(dateTo);
        to.setHours(23, 59, 59, 999);
        dateFilter.lte = to;
      }
      where.date = dateFilter;
    }

    const [entries, total] = await Promise.all([
      prisma.journalEntry.findMany({
        where,
        orderBy: [{ date: 'desc' }, { number: 'desc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: {
          lines: {
            include: {
              account: { select: { id: true, code: true, name: true, type: true } },
            },
            orderBy: { debit: 'desc' },
          },
        },
      }),
      prisma.journalEntry.count({ where }),
    ]);

    const totalAll = await prisma.journalEntry.count({ where: { companyId: company.id } });
    const freeLimitReached = !isPremium && totalAll >= FREE_PLAN_LIMIT;

    return NextResponse.json({
      entries,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
      isPremium,
      freeLimitReached,
      currency: company.currency,
    });
  } catch (error) {
    console.error('[GET /api/journal]', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

// ─── POST /api/journal ────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const { company, isPremium } = await getUserCompanyAndPlan(session.user.id);
    if (!company) {
      return NextResponse.json({ error: 'Empresa não encontrada' }, { status: 404 });
    }

    // Free plan limit check
    if (!isPremium) {
      const count = await prisma.journalEntry.count({ where: { companyId: company.id } });
      if (count >= FREE_PLAN_LIMIT) {
        return NextResponse.json(
          {
            error: `Limite do plano gratuito atingido (${FREE_PLAN_LIMIT} lançamentos). Faça upgrade para Premium para continuar.`,
          },
          { status: 403 }
        );
      }
    }

    const body = await req.json();
    const data = createJournalSchema.parse(body);

    // Validate accounts belong to the company
    const accountIds = Array.from(new Set(data.lines.map((l) => l.accountId)));
    const dbAccounts = await prisma.chartAccount.findMany({
      where: { id: { in: accountIds }, companyId: company.id },
      select: { id: true },
    });
    if (dbAccounts.length !== accountIds.length) {
      return NextResponse.json(
        { error: 'Uma ou mais contas são inválidas ou não pertencem a esta empresa.' },
        { status: 400 }
      );
    }

    // Calculate totals
    const totalDebit = data.lines.reduce((s, l) => s + (l.debit ?? 0), 0);
    const totalCredit = data.lines.reduce((s, l) => s + (l.credit ?? 0), 0);

    // Validate balance only for POSTED entries
    if (data.status === 'POSTED' && Math.abs(totalDebit - totalCredit) > 0.01) {
      return NextResponse.json(
        {
          error: `O lançamento não está equilibrado. Débito: ${totalDebit.toFixed(2)}, Crédito: ${totalCredit.toFixed(2)}. Diferença: ${Math.abs(totalDebit - totalCredit).toFixed(2)}`,
        },
        { status: 400 }
      );
    }

    // Each line needs either debit or credit > 0
    for (const line of data.lines) {
      if ((line.debit ?? 0) === 0 && (line.credit ?? 0) === 0) {
        return NextResponse.json(
          { error: 'Cada linha deve ter um valor em Débito ou Crédito.' },
          { status: 400 }
        );
      }
    }

    // Auto-calculate entry number (max + 1)
    const lastEntry = await prisma.journalEntry.findFirst({
      where: { companyId: company.id },
      orderBy: { number: 'desc' },
      select: { number: true },
    });
    const nextNumber = (lastEntry?.number ?? 0) + 1;

    const entry = await prisma.journalEntry.create({
      data: {
        companyId: company.id,
        number: nextNumber,
        date: new Date(data.date),
        description: data.description,
        reference: data.reference ?? null,
        type: data.type,
        status: data.status,
        totalDebit,
        totalCredit,
        createdBy: session.user.id,
        lines: {
          create: data.lines.map((l) => ({
            accountId: l.accountId,
            description: l.description ?? null,
            debit: l.debit ?? 0,
            credit: l.credit ?? 0,
            costCenter: l.costCenter ?? null,
            currency: l.currency ?? company.currency,
            exchangeRate: l.exchangeRate ?? 1,
          })),
        },
      },
      include: {
        lines: {
          include: {
            account: { select: { id: true, code: true, name: true, type: true } },
          },
        },
      },
    });

    return NextResponse.json({ entry }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      );
    }
    console.error('[POST /api/journal]', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
