import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { seedDefaultChartOfAccounts } from '../src/lib/accounting';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  const password = await bcrypt.hash('lexora123', 12);

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@lexora.app' },
    update: {},
    create: {
      name: 'Admin LEXORA',
      email: 'admin@lexora.app',
      password,
      plan: 'PREMIUM',
      subscriptionStatus: 'ACTIVE',
    },
  });

  const demoUser = await prisma.user.upsert({
    where: { email: 'demo@lexora.app' },
    update: {},
    create: {
      name: 'Utilizador Demo',
      email: 'demo@lexora.app',
      password,
      plan: 'FREE',
      subscriptionStatus: 'INACTIVE',
    },
  });

  let adminCompany = await prisma.company.findFirst({
    where: { members: { some: { userId: adminUser.id, role: 'OWNER' } } },
  });

  if (!adminCompany) {
    adminCompany = await prisma.company.create({
      data: {
        name: 'LEXORA Demo Lda',
        taxId: '400000000',
        country: 'MZ',
        currency: 'MZN',
        address: 'Av. 25 de Setembro, 1000, Maputo',
        industry: 'Tecnologia',
        members: {
          create: { userId: adminUser.id, role: 'OWNER' },
        },
      },
    });
    await seedDefaultChartOfAccounts(adminCompany.id);
  }

  let demoCompany = await prisma.company.findFirst({
    where: { members: { some: { userId: demoUser.id, role: 'OWNER' } } },
  });

  if (!demoCompany) {
    demoCompany = await prisma.company.create({
      data: {
        name: 'Demo Empresa',
        country: 'MZ',
        currency: 'MZN',
        members: {
          create: { userId: demoUser.id, role: 'OWNER' },
        },
      },
    });
    await seedDefaultChartOfAccounts(demoCompany.id);
  }

  // Create demo journal entries for admin company
  const accounts = await prisma.chartAccount.findMany({
    where: { companyId: adminCompany.id, allowEntries: true },
  });

  const getAccount = (code: string) => accounts.find((a) => a.code === code);

  const entries = [
    {
      description: 'Abertura de capital social',
      type: 'OPENING',
      lines: [
        { accountCode: '112', debit: 500000, credit: 0 },
        { accountCode: '511', debit: 0, credit: 500000 },
      ],
    },
    {
      description: 'Venda de serviços de consultoria',
      type: 'GENERAL',
      lines: [
        { accountCode: '211', debit: 170000, credit: 0 },
        { accountCode: '242', debit: 0, credit: 24490 },
        { accountCode: '62', debit: 0, credit: 145510 },
      ],
    },
    {
      description: 'Pagamento de renda das instalações',
      type: 'GENERAL',
      lines: [
        { accountCode: '733', debit: 50000, credit: 0 },
        { accountCode: '112', debit: 0, credit: 50000 },
      ],
    },
    {
      description: 'Processamento de salários - Janeiro',
      type: 'GENERAL',
      lines: [
        { accountCode: '721', debit: 120000, credit: 0 },
        { accountCode: '231', debit: 0, credit: 116400 },
        { accountCode: '243', debit: 0, credit: 3600 },
      ],
    },
  ];

  let entryNumber = await prisma.journalEntry.count({ where: { companyId: adminCompany.id } });

  for (const entry of entries) {
    const validLines = entry.lines.filter((l) => getAccount(l.accountCode));
    if (validLines.length !== entry.lines.length) continue;

    entryNumber++;
    const totalDebit = entry.lines.reduce((s, l) => s + l.debit, 0);
    const totalCredit = entry.lines.reduce((s, l) => s + l.credit, 0);

    await prisma.journalEntry.create({
      data: {
        companyId: adminCompany.id,
        number: entryNumber,
        date: new Date(2026, 0, entryNumber),
        description: entry.description,
        type: entry.type,
        status: 'POSTED',
        totalDebit,
        totalCredit,
        createdBy: adminUser.id,
        lines: {
          create: entry.lines.map((l) => ({
            accountId: getAccount(l.accountCode)!.id,
            debit: l.debit,
            credit: l.credit,
            currency: 'MZN',
          })),
        },
      },
    });
  }

  console.log('✅ Seed completed!');
  console.log('📧 Admin: admin@lexora.app / lexora123 (PREMIUM)');
  console.log('📧 Demo:  demo@lexora.app / lexora123 (FREE)');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
