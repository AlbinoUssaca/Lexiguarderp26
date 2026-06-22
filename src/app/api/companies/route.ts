import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { seedDefaultChartOfAccounts } from '@/lib/accounting';
import { FREE_PLAN_LIMITS } from '@/lib/utils';

// GET /api/companies — list the authenticated user's companies
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }

  const isPremium = session.user.plan === 'PREMIUM';

  const memberships = await prisma.companyMember.findMany({
    where: { userId: session.user.id },
    include: {
      company: {
        include: {
          _count: {
            select: {
              journalEntries: true,
              chartAccounts: true,
              employees: true,
            },
          },
        },
      },
    },
    orderBy: { createdAt: 'asc' },
    // Free plan: cap at 1
    ...(!isPremium ? { take: FREE_PLAN_LIMITS.companies } : {}),
  });

  const companies = memberships.map((m) => ({
    ...m.company,
    role: m.role,
  }));

  return NextResponse.json({ companies, isPremium });
}

// POST /api/companies — create a new company (premium only, respects limit)
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }

  const isPremium = session.user.plan === 'PREMIUM';
  if (!isPremium) {
    return NextResponse.json(
      { error: 'A criação de múltiplas empresas requer plano Premium' },
      { status: 403 }
    );
  }

  // Count existing companies
  const existingCount = await prisma.companyMember.count({
    where: { userId: session.user.id },
  });

  // Premium users have no hard company cap, but guard against abuse
  const PREMIUM_COMPANY_LIMIT = 50;
  if (existingCount >= PREMIUM_COMPANY_LIMIT) {
    return NextResponse.json(
      { error: `Limite de ${PREMIUM_COMPANY_LIMIT} empresas atingido` },
      { status: 422 }
    );
  }

  let body: {
    name?: string;
    taxId?: string;
    country?: string;
    currency?: string;
    address?: string;
    phone?: string;
    email?: string;
    website?: string;
    industry?: string;
  };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Corpo da requisição inválido' }, { status: 400 });
  }

  const { name, taxId, country, currency, address, phone, email, website, industry } = body;

  if (!name || name.trim().length < 2) {
    return NextResponse.json(
      { error: 'O nome da empresa deve ter pelo menos 2 caracteres' },
      { status: 422 }
    );
  }

  try {
    const company = await prisma.company.create({
      data: {
        name: name.trim(),
        taxId: taxId?.trim() || null,
        country: country || 'MZ',
        currency: currency || 'MZN',
        address: address?.trim() || null,
        phone: phone?.trim() || null,
        email: email?.trim() || null,
        website: website?.trim() || null,
        industry: industry?.trim() || null,
        members: {
          create: {
            userId: session.user.id,
            role: 'OWNER',
          },
        },
      },
    });

    // Seed default chart of accounts asynchronously (don't block response)
    seedDefaultChartOfAccounts(company.id).catch((err) =>
      console.error('[SEED_ACCOUNTS]', err)
    );

    return NextResponse.json({ company }, { status: 201 });
  } catch (err: any) {
    console.error('[COMPANIES_POST]', err);
    return NextResponse.json(
      { error: 'Erro interno ao criar empresa' },
      { status: 500 }
    );
  }
}
