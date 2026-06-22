import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/providers';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'LEXORA — Contabilidade Inteligente. Conformidade Automática.',
  description:
    'A primeira plataforma global de contabilidade com IA que adapta automaticamente planos de contas, impostos e relatórios fiscais para cada país.',
  keywords: 'contabilidade, software, SaaS, ERP, inteligência artificial, fiscal, relatórios',
  authors: [{ name: 'LEXORA' }],
  openGraph: {
    title: 'LEXORA — Contabilidade Inteligente',
    description: 'Plataforma global de contabilidade com IA',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt" suppressHydrationWarning>
      <body className={inter.className}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
