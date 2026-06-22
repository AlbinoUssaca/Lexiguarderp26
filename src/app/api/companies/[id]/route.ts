import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

interface RouteParams {
  params: { id: string };
}

// GET /api/companies/[id]
export async function GET(req: NextRequest, { params }: RouteParams) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }

  const membership = await prisma.companyMember.findUnique({
    where: {
      userId_companyId: { userId: session.user.id, companyId: params.id },
    },
    include: { company: true },
  });

  if (!membership) {
    return NextResponse.json({ error: 'Empresa não encontrada' }, { status: 404 });
  }

  return NextResponse.json({ company: membership.company, role: membership.role });
}

// PATCH /api/companies/[id]
export async function PATCH(req: NextRequest, { params }: RouteParams) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }

  // Must be OWNER or ADMIN
  const membership = await prisma.companyMember.findUnique({
    where: {
      userId_companyId: { userId: session.user.id, companyId: params.id },
    },
  });

  if (!membership || !['OWNER', 'ADMIN'].includes(membership.role)) {
    return NextResponse.json(
      { error: 'Sem permissões para editar esta empresa' },
      { status: 403 }
    );
  }

  let body: {
    name?: string;
    taxId?: string | null;
    country?: string;
    currency?: string;
    address?: string | null;
    phone?: string | null;
    email?: string | null;
    website?: string | null;
    industry?: string | null;
  };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Corpo inválido' }, { status: 400 });
  }

  if (body.name !== undefined && body.name.trim().length < 2) {
    return NextResponse.json(
      { error: 'O nome deve ter pelo menos 2 caracteres' },
      { status: 422 }
    );
  }

  try {
    const company = await prisma.company.update({
      where: { id: params.id },
      data: {
        ...(body.name ? { name: body.name.trim() } : {}),
        ...(body.taxId !== undefined ? { taxId: body.taxId } : {}),
        ...(body.country ? { country: body.country } : {}),
        ...(body.currency ? { currency: body.currency } : {}),
        ...(body.address !== undefined ? { address: body.address } : {}),
        ...(body.phone !== undefined ? { phone: body.phone } : {}),
        ...(body.email !== undefined ? { email: body.email } : {}),
        ...(body.website !== undefined ? { website: body.website } : {}),
        ...(body.industry !== undefined ? { industry: body.industry } : {}),
      },
    });

    return NextResponse.json({ company });
  } catch (err: any) {
    console.error('[COMPANIES_PATCH]', err);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}

// DELETE /api/companies/[id] — owner only
export async function DELETE(req: NextRequest, { params }: RouteParams) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }

  const membership = await prisma.companyMember.findUnique({
    where: {
      userId_companyId: { userId: session.user.id, companyId: params.id },
    },
  });

  if (!membership || membership.role !== 'OWNER') {
    return NextResponse.json(
      { error: 'Apenas o proprietário pode eliminar a empresa' },
      { status: 403 }
    );
  }

  // Prevent deletion of last company
  const companyCount = await prisma.companyMember.count({
    where: { userId: session.user.id },
  });

  if (companyCount <= 1) {
    return NextResponse.json(
      { error: 'Não é possível eliminar a única empresa da conta' },
      { status: 422 }
    );
  }

  await prisma.company.delete({ where: { id: params.id } });

  return NextResponse.json({ success: true });
}
