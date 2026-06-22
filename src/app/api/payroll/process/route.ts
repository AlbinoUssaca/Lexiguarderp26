import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (session.user.plan !== 'PREMIUM') return NextResponse.json({ error: 'Premium required' }, { status: 403 });

  const { month, year } = await req.json();
  const m = await prisma.companyMember.findFirst({ where: { userId: session.user.id } });
  if (!m) return NextResponse.json({ error: 'Company not found' }, { status: 404 });

  const employees = await prisma.employee.findMany({
    where: { companyId: m.companyId, isActive: true },
  });

  const payslips = [];
  for (const emp of employees) {
    const inss = emp.salary * 0.03;
    const netSalary = emp.salary - inss;
    const period = `${year}-${String(month).padStart(2, '0')}`;

    const existing = await prisma.payslip.findFirst({
      where: { employeeId: emp.id, year, month },
    });

    if (!existing) {
      const payslip = await prisma.payslip.create({
        data: {
          employeeId: emp.id,
          period,
          year,
          month,
          grossSalary: emp.salary,
          incomeTax: 0,
          socialSecurity: inss,
          otherDeductions: 0,
          netSalary,
          status: 'DRAFT',
        },
      });
      payslips.push(payslip);
    }
  }

  return NextResponse.json({ processed: payslips.length, payslips });
}
