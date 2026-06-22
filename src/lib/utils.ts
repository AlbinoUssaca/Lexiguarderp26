import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency = 'MZN', locale = 'pt-MZ') {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(date: Date | string, locale = 'pt-MZ') {
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(d);
}

export function formatDatetime(date: Date | string, locale = 'pt-MZ') {
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w ]+/g, '')
    .replace(/ +/g, '-');
}

export function generateEntryNumber(count: number): string {
  return String(count + 1).padStart(6, '0');
}

export const COUNTRIES = [
  { code: 'MZ', name: 'Moçambique', currency: 'MZN', locale: 'pt-MZ' },
  { code: 'PT', name: 'Portugal', currency: 'EUR', locale: 'pt-PT' },
  { code: 'BR', name: 'Brasil', currency: 'BRL', locale: 'pt-BR' },
  { code: 'AO', name: 'Angola', currency: 'AOA', locale: 'pt-AO' },
  { code: 'CV', name: 'Cabo Verde', currency: 'CVE', locale: 'pt-CV' },
  { code: 'ST', name: 'São Tomé e Príncipe', currency: 'STN', locale: 'pt-ST' },
  { code: 'GW', name: 'Guiné-Bissau', currency: 'XOF', locale: 'pt-GW' },
  { code: 'US', name: 'Estados Unidos', currency: 'USD', locale: 'en-US' },
  { code: 'GB', name: 'Reino Unido', currency: 'GBP', locale: 'en-GB' },
  { code: 'ZA', name: 'África do Sul', currency: 'ZAR', locale: 'en-ZA' },
  { code: 'KE', name: 'Quénia', currency: 'KES', locale: 'en-KE' },
  { code: 'TZ', name: 'Tanzânia', currency: 'TZS', locale: 'sw-TZ' },
  { code: 'NG', name: 'Nigéria', currency: 'NGN', locale: 'en-NG' },
  { code: 'GH', name: 'Gana', currency: 'GHS', locale: 'en-GH' },
];

export const CURRENCIES = [
  { code: 'MZN', name: 'Metical Moçambicano', symbol: 'MT' },
  { code: 'EUR', name: 'Euro', symbol: '€' },
  { code: 'USD', name: 'Dólar Americano', symbol: '$' },
  { code: 'BRL', name: 'Real Brasileiro', symbol: 'R$' },
  { code: 'AOA', name: 'Kwanza Angolano', symbol: 'Kz' },
  { code: 'GBP', name: 'Libra Esterlina', symbol: '£' },
  { code: 'ZAR', name: 'Rand Sul-Africano', symbol: 'R' },
  { code: 'KES', name: 'Xelim Queniano', symbol: 'KSh' },
];

export const FREE_PLAN_LIMITS = {
  companies: 1,
  journalEntries: 20,
};
