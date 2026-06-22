import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { z } from 'zod';

// ─── Validation ───────────────────────────────────────────────────────────────

const createAccountSchema = z.object({
  code: z.string().min(1, 'Código obrigatório').max(20),
  name: z.string().min(1, 'Nome obrigatório').max(100),
  nature: z.enum(['DEBIT', 'CREDIT']),
  type: z.enum(['ASSET', 'LIABILITY', 'EQUITY', 'REVENUE', 'EXPENSE']),
  parentId: z.string().nullable().optional(),
  description: z.string().max(500).nullable().optional(),
  allowEntries: z.boolean().optional(),
});

// ─── Helper: get user's first company ────────────────────────────────────────

async function getUserCompany(userId: string) {
  const membership = await prisma.companyMember.findFirst({
    where: { userId },
    include: { company: true },
    orderBy: { createdAt: 'asc' },
  });
  return membership?.company ?? null;
}

// ─── GET /api/accounts ────────────────────────────────────────────────────────

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const company = await getUserCompany(session.user.id);
    if (!company) {
      return NextResponse.json({ error: 'Empresa não encontrada' }, { status: 404 });
    }

    const accounts = await prisma.chartAccount.findMany({
      where: { companyId: company.id },
      orderBy: { code: 'asc' },
      include: {
        parent: { select: { id: true, code: true, name: true } },
        children: { select: { id: true } },
      },
    });

    return NextResponse.json({ accounts, companyId: company.id });
  } catch (error) {
    console.error('[GET /api/accounts]', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

// ─── POST /api/accounts ───────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const company = await getUserCompany(session.user.id);
    if (!company) {
      return NextResponse.json({ error: 'Empresa não encontrada' }, { status: 404 });
    }

    const body = await req.json();
    const data = createAccountSchema.parse(body);

    // Check code uniqueness within the company
    const existing = await prisma.chartAccount.findUnique({
      where: { companyId_code: { companyId: company.id, code: data.code } },
    });
    if (existing) {
      return NextResponse.json(
        { error: `O código "${data.code}" já existe no plano de contas.` },
        { status: 409 }
      );
    }

    // Validate parentId if provided
    let level = 1;
    if (data.parentId) {
      const parent = await prisma.chartAccount.findFirst({
        where: { id: data.parentId, companyId: company.id },
      });
      if (!parent) {
        return NextResponse.json({ error: 'Conta mãe não encontrada.' }, { status: 400 });
      }
      level = parent.level + 1;
    }

    const account = await prisma.chartAccount.create({
      data: {
        companyId: company.id,
        code: data.code,
        name: data.name,
        nature: data.nature,
        type: data.type,
        parentId: data.parentId ?? null,
        description: data.description ?? null,
        level,
        isActive: true,
        allowEntries: data.allowEntries ?? (level >= 3),
      },
      include: {
        parent: { select: { id: true, code: true, name: true } },
        children: { select: { id: true } },
      },
    });

    return NextResponse.json({ account }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      );
    }
    console.error('[POST /api/accounts]', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

// ─── DELETE /api/accounts?id=xxx ─────────────────────────────────────────────

export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'ID da conta obrigatório.' }, { status: 400 });
    }

    const company = await getUserCompany(session.user.id);
    if (!company) {
      return NextResponse.json({ error: 'Empresa não encontrada' }, { status: 404 });
    }

    // Check ownership
    const account = await prisma.chartAccount.findFirst({
      where: { id, companyId: company.id },
      include: { children: { select: { id: true } }, journalLines: { take: 1 } },
    });
    if (!account) {
      return NextResponse.json({ error: 'Conta não encontrada.' }, { status: 404 });
    }

    if (account.children.length > 0) {
      return NextResponse.json(
        { error: 'Não é possível eliminar uma conta com sub-contas.' },
        { status: 400 }
      );
    }

    if (account.journalLines.length > 0) {
      return NextResponse.json(
        { error: 'Não é possível eliminar uma conta com lançamentos associados.' },
        { status: 400 }
      );
    }

    await prisma.chartAccount.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[DELETE /api/accounts]', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
