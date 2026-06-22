import type { DefaultSession } from 'next-auth';

declare module 'next-auth' {
  interface Session {
    user: DefaultSession['user'] & {
      id: string;
      plan: 'FREE' | 'PREMIUM';
      subscriptionStatus: string;
    };
  }
}

export type Plan = 'FREE' | 'PREMIUM';
export type CompanyRole = 'OWNER' | 'ADMIN' | 'USER' | 'VIEWER';
export type AccountNature = 'DEBIT' | 'CREDIT';
export type AccountType = 'ASSET' | 'LIABILITY' | 'EQUITY' | 'REVENUE' | 'EXPENSE';
export type JournalType = 'GENERAL' | 'OPENING' | 'CLOSING' | 'ADJUSTMENT' | 'REVERSAL';
export type EntryStatus = 'DRAFT' | 'POSTED' | 'CANCELLED';
export type FiscalType = 'VAT' | 'INCOME_TAX' | 'SOCIAL_SECURITY' | 'WITHHOLDING_TAX';
export type DeclarationStatus = 'DRAFT' | 'READY' | 'SUBMITTED' | 'ACCEPTED' | 'REJECTED';

export interface AccountBalance {
  accountId: string;
  code: string;
  name: string;
  type: AccountType;
  nature: AccountNature;
  debit: number;
  credit: number;
  balance: number;
}

export interface FinancialSummary {
  totalAssets: number;
  totalLiabilities: number;
  totalEquity: number;
  totalRevenue: number;
  totalExpenses: number;
  netIncome: number;
  cashBalance: number;
}

export interface KPIData {
  liquidityRatio: number;
  debtRatio: number;
  profitMargin: number;
  returnOnEquity: number;
  revenueGrowth: number;
  expenseGrowth: number;
}

export interface ChartDataPoint {
  month: string;
  revenue: number;
  expenses: number;
  profit: number;
}
