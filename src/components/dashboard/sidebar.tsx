'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import {
  LayoutDashboard,
  Building2,
  BookOpen,
  FileEdit,
  FileText,
  Shield,
  Landmark,
  Users,
  TrendingUp,
  Brain,
  Settings,
  LogOut,
  Calculator,
  ChevronDown,
  Crown,
  Lock,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';

const navigation = [
  {
    name: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
    premium: false,
  },
  {
    name: 'Empresas',
    href: '/empresas',
    icon: Building2,
    premium: true,
  },
  {
    name: 'Plano de Contas',
    href: '/contas',
    icon: BookOpen,
    premium: false,
  },
  {
    name: 'Lançamentos',
    href: '/lancamentos',
    icon: FileEdit,
    premium: false,
  },
  {
    name: 'Relatórios',
    href: '/relatorios',
    icon: FileText,
    premium: true,
  },
  {
    name: 'Módulo Fiscal',
    href: '/fiscal',
    icon: Shield,
    premium: true,
  },
  {
    name: 'Bancário',
    href: '/bancario',
    icon: Landmark,
    premium: true,
  },
  {
    name: 'Pessoal / Payroll',
    href: '/pessoal',
    icon: Users,
    premium: true,
  },
  {
    name: 'Orçamento',
    href: '/orcamento',
    icon: TrendingUp,
    premium: true,
  },
  {
    name: 'IA Jurídica',
    href: '/ia',
    icon: Brain,
    premium: true,
  },
  {
    name: 'Definições',
    href: '/definicoes',
    icon: Settings,
    premium: false,
  },
];

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const isPremium = session?.user?.plan === 'PREMIUM';

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={cn(
          'fixed left-0 top-0 h-full w-64 bg-[#1E3A5F] z-50 flex flex-col transition-transform duration-300',
          'lg:relative lg:translate-x-0 lg:flex',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Logo */}
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#F59E0B] rounded-lg flex items-center justify-center">
              <Calculator className="w-4 h-4 text-[#1E3A5F]" />
            </div>
            <span className="text-white font-bold text-xl">LEXORA</span>
          </Link>
          <button
            onClick={onClose}
            className="lg:hidden text-white/60 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Plan badge */}
        <div className="px-4 py-3">
          <div
            className={cn(
              'flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium',
              isPremium
                ? 'bg-[#F59E0B]/20 text-[#F59E0B] border border-[#F59E0B]/30'
                : 'bg-white/10 text-white/70 border border-white/20'
            )}
          >
            <Crown className={cn('w-4 h-4', isPremium ? 'text-[#F59E0B]' : 'text-white/40')} />
            {isPremium ? 'Plano Premium' : 'Plano Gratuito'}
            {!isPremium && (
              <Link href="/definicoes?tab=billing" className="ml-auto text-[#F59E0B] text-xs hover:underline">
                Upgrade
              </Link>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-2 overflow-y-auto scrollbar-thin">
          <div className="space-y-1">
            {navigation.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== '/dashboard' && pathname.startsWith(item.href));
              const isLocked = item.premium && !isPremium;

              return (
                <Link
                  key={item.name}
                  href={isLocked ? '/definicoes?tab=billing' : item.href}
                  onClick={() => onClose()}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group',
                    isActive
                      ? 'bg-[#F59E0B] text-[#1E3A5F]'
                      : isLocked
                      ? 'text-white/30 hover:bg-white/5 cursor-not-allowed'
                      : 'text-white/70 hover:bg-white/10 hover:text-white'
                  )}
                >
                  <item.icon className="w-4 h-4 flex-shrink-0" />
                  <span className="truncate">{item.name}</span>
                  {isLocked && (
                    <Lock className="w-3 h-3 ml-auto text-white/30" />
                  )}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* User section */}
        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 bg-[#F59E0B]/20 rounded-full flex items-center justify-center">
              <span className="text-[#F59E0B] font-bold text-sm">
                {session?.user?.name?.charAt(0).toUpperCase() || 'U'}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-medium truncate">
                {session?.user?.name || 'Utilizador'}
              </p>
              <p className="text-white/50 text-xs truncate">
                {session?.user?.email}
              </p>
            </div>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: '/' })}
            className="flex items-center gap-2 w-full text-white/60 hover:text-white text-sm px-3 py-2 rounded-lg hover:bg-white/10 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sair
          </button>
        </div>
      </aside>
    </>
  );
}
