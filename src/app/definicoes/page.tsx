'use client';

import { Suspense } from 'react';
import { useState, useEffect } from 'react';
import { useSession, signIn } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import {
  User,
  Building2,
  CreditCard,
  Shield,
  Crown,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Eye,
  EyeOff,
  ChevronRight,
  Star,
} from 'lucide-react';
import Link from 'next/link';
import { AppLayout } from '@/components/dashboard/app-layout';
import { COUNTRIES, CURRENCIES } from '@/lib/utils';

type TabId = 'perfil' | 'empresa' | 'billing' | 'seguranca';

interface Company {
  id: string;
  name: string;
  taxId: string | null;
  country: string;
  currency: string;
  address: string | null;
  phone: string | null;
  email: string | null;
  industry: string | null;
}

interface Toast {
  type: 'success' | 'error';
  message: string;
}

function ToastMessage({ toast, onDismiss }: { toast: Toast; onDismiss: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDismiss, 4000);
    return () => clearTimeout(t);
  }, [onDismiss]);

  return (
    <div
      className={`fixed bottom-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg text-sm font-medium transition-all ${
        toast.type === 'success'
          ? 'bg-[#10B981] text-white'
          : 'bg-red-500 text-white'
      }`}
    >
      {toast.type === 'success' ? (
        <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
      ) : (
        <AlertCircle className="w-4 h-4 flex-shrink-0" />
      )}
      {toast.message}
    </div>
  );
}

function DefinicoesPageContent() {
  const { data: session, update: updateSession } = useSession();
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<TabId>(
    (searchParams.get('tab') as TabId) || 'perfil'
  );
  const [toast, setToast] = useState<Toast | null>(null);

  const isPremium = session?.user?.plan === 'PREMIUM';

  const showToast = (type: Toast['type'], message: string) => {
    setToast({ type, message });
  };

  // --- Perfil ---
  const [profileName, setProfileName] = useState(session?.user?.name || '');
  const [profileEmail, setProfileEmail] = useState(session?.user?.email || '');
  const [profileLoading, setProfileLoading] = useState(false);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileLoading(true);
    try {
      const res = await fetch('/api/user/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: profileName, email: profileEmail }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Erro ao actualizar perfil');
      }
      await updateSession({ name: profileName });
      showToast('success', 'Perfil actualizado com sucesso!');
    } catch (e: any) {
      showToast('error', e.message);
    } finally {
      setProfileLoading(false);
    }
  };

  // --- Empresa ---
  const [company, setCompany] = useState<Company | null>(null);
  const [companyLoading, setCompanyLoading] = useState(true);
  const [companySaving, setCompanySaving] = useState(false);

  useEffect(() => {
    const fetchCompany = async () => {
      try {
        const res = await fetch('/api/companies');
        if (res.ok) {
          const data = await res.json();
          if (data.companies?.length > 0) {
            setCompany(data.companies[0]);
          }
        }
      } catch {}
      finally {
        setCompanyLoading(false);
      }
    };
    fetchCompany();
  }, []);

  const handleCompanySave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!company) return;
    setCompanySaving(true);
    try {
      const res = await fetch(`/api/companies/${company.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(company),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Erro ao guardar empresa');
      }
      showToast('success', 'Dados da empresa actualizados!');
    } catch (e: any) {
      showToast('error', e.message);
    } finally {
      setCompanySaving(false);
    }
  };

  // --- Segurança ---
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      showToast('error', 'As passwords não coincidem');
      return;
    }
    if (newPassword.length < 8) {
      showToast('error', 'A nova password deve ter no mínimo 8 caracteres');
      return;
    }
    setPasswordLoading(true);
    try {
      const res = await fetch('/api/user/password', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Erro ao alterar password');
      }
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      showToast('success', 'Password alterada com sucesso!');
    } catch (e: any) {
      showToast('error', e.message);
    } finally {
      setPasswordLoading(false);
    }
  };

  const TABS = [
    { id: 'perfil' as TabId, label: 'Perfil', icon: User },
    { id: 'empresa' as TabId, label: 'Empresa', icon: Building2 },
    { id: 'billing' as TabId, label: 'Plano & Faturação', icon: CreditCard },
    { id: 'seguranca' as TabId, label: 'Segurança', icon: Shield },
  ];

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div>
          <h1 className="text-2xl font-bold text-[#1E3A5F]">Definições</h1>
          <p className="text-sm text-gray-500 mt-1">
            Gerir perfil, empresa, plano e segurança
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar Tabs */}
          <nav className="lg:w-52 flex-shrink-0">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-2 space-y-1">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-3 w-full px-3 py-2.5 text-sm font-medium rounded-xl transition-colors text-left ${
                    activeTab === tab.id
                      ? 'bg-[#1E3A5F] text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <tab.icon className="w-4 h-4 flex-shrink-0" />
                  {tab.label}
                </button>
              ))}
            </div>
          </nav>

          {/* Content */}
          <div className="flex-1 min-w-0">
            {/* --- PERFIL --- */}
            {activeTab === 'perfil' && (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h2 className="text-lg font-bold text-[#1E3A5F] mb-6">Informações do Perfil</h2>

                {/* Avatar Placeholder */}
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-20 h-20 bg-[#1E3A5F] rounded-2xl flex items-center justify-center text-white text-2xl font-bold">
                    {session?.user?.name?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <div>
                    <button className="text-sm font-medium text-[#1E3A5F] hover:underline">
                      Alterar foto de perfil
                    </button>
                    <p className="text-xs text-gray-400 mt-0.5">
                      JPG, PNG ou GIF. Máx. 2MB.
                    </p>
                  </div>
                </div>

                <form onSubmit={handleProfileSave} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Nome Completo
                    </label>
                    <input
                      type="text"
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/20 focus:border-[#1E3A5F]"
                      placeholder="O seu nome"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Endereço de Email
                    </label>
                    <input
                      type="email"
                      value={profileEmail}
                      onChange={(e) => setProfileEmail(e.target.value)}
                      className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/20 focus:border-[#1E3A5F]"
                      placeholder="email@exemplo.com"
                    />
                  </div>
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={profileLoading}
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1E3A5F] text-white text-sm font-medium rounded-xl hover:bg-[#16304f] transition-colors disabled:opacity-50"
                    >
                      {profileLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                      Guardar Alterações
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* --- EMPRESA --- */}
            {activeTab === 'empresa' && (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h2 className="text-lg font-bold text-[#1E3A5F] mb-6">Dados da Empresa</h2>

                {companyLoading ? (
                  <div className="text-center py-10">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-[#1E3A5F]/40" />
                  </div>
                ) : !company ? (
                  <p className="text-gray-500 text-sm">
                    Nenhuma empresa encontrada.
                  </p>
                ) : (
                  <form onSubmit={handleCompanySave} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="sm:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">
                          Nome da Empresa
                        </label>
                        <input
                          type="text"
                          value={company.name}
                          onChange={(e) =>
                            setCompany({ ...company, name: e.target.value })
                          }
                          className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/20 focus:border-[#1E3A5F]"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">
                          NIF / NUIT
                        </label>
                        <input
                          type="text"
                          value={company.taxId || ''}
                          onChange={(e) =>
                            setCompany({ ...company, taxId: e.target.value })
                          }
                          className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/20 focus:border-[#1E3A5F]"
                          placeholder="Ex: 400123456"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">
                          País
                        </label>
                        <select
                          value={company.country}
                          onChange={(e) =>
                            setCompany({ ...company, country: e.target.value })
                          }
                          className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/20 focus:border-[#1E3A5F]"
                        >
                          {COUNTRIES.map((c) => (
                            <option key={c.code} value={c.code}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">
                          Moeda
                        </label>
                        <select
                          value={company.currency}
                          onChange={(e) =>
                            setCompany({ ...company, currency: e.target.value })
                          }
                          className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/20 focus:border-[#1E3A5F]"
                        >
                          {CURRENCIES.map((c) => (
                            <option key={c.code} value={c.code}>
                              {c.code} — {c.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">
                          Telefone
                        </label>
                        <input
                          type="tel"
                          value={company.phone || ''}
                          onChange={(e) =>
                            setCompany({ ...company, phone: e.target.value })
                          }
                          className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/20 focus:border-[#1E3A5F]"
                          placeholder="+258 84 000 0000"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">
                          Email da Empresa
                        </label>
                        <input
                          type="email"
                          value={company.email || ''}
                          onChange={(e) =>
                            setCompany({ ...company, email: e.target.value })
                          }
                          className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/20 focus:border-[#1E3A5F]"
                          placeholder="empresa@exemplo.com"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">
                          Morada
                        </label>
                        <textarea
                          value={company.address || ''}
                          onChange={(e) =>
                            setCompany({ ...company, address: e.target.value })
                          }
                          rows={2}
                          className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/20 focus:border-[#1E3A5F] resize-none"
                          placeholder="Av. 25 de Setembro, Maputo"
                        />
                      </div>
                    </div>
                    <div className="pt-2">
                      <button
                        type="submit"
                        disabled={companySaving}
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1E3A5F] text-white text-sm font-medium rounded-xl hover:bg-[#16304f] transition-colors disabled:opacity-50"
                      >
                        {companySaving && <Loader2 className="w-4 h-4 animate-spin" />}
                        Guardar Empresa
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* --- PLANO & FATURAÇÃO --- */}
            {activeTab === 'billing' && (
              <div className="space-y-4">
                {/* Current Plan */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                  <h2 className="text-lg font-bold text-[#1E3A5F] mb-4">
                    Plano Actual
                  </h2>

                  <div
                    className={`flex items-center gap-4 p-4 rounded-xl border ${
                      isPremium
                        ? 'border-[#F59E0B]/30 bg-[#F59E0B]/5'
                        : 'border-gray-200 bg-gray-50'
                    }`}
                  >
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                        isPremium ? 'bg-[#F59E0B]/15' : 'bg-gray-200'
                      }`}
                    >
                      <Crown
                        className={`w-6 h-6 ${
                          isPremium ? 'text-[#F59E0B]' : 'text-gray-400'
                        }`}
                      />
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-[#1E3A5F]">
                        {isPremium ? 'Plano Premium' : 'Plano Gratuito'}
                      </p>
                      <p className="text-sm text-gray-500 mt-0.5">
                        {isPremium
                          ? 'Acesso a todas as funcionalidades LEXORA'
                          : 'Limitado a 1 empresa e 20 lançamentos'}
                      </p>
                    </div>
                    {isPremium && (
                      <span className="inline-flex items-center gap-1 bg-[#10B981]/10 text-[#10B981] text-xs font-semibold px-2.5 py-1 rounded-full">
                        <CheckCircle2 className="w-3 h-3" />
                        Activo
                      </span>
                    )}
                  </div>

                  {!isPremium && (
                    <div className="mt-6">
                      <h3 className="font-semibold text-[#1E3A5F] mb-3">
                        O que está incluído no Premium:
                      </h3>
                      <ul className="space-y-2">
                        {[
                          'Empresas ilimitadas',
                          'Lançamentos ilimitados',
                          'Relatórios financeiros completos (DRE, Balancete, Balanço)',
                          'Módulo Fiscal (IVA, INSS, Retenções)',
                          'Calendário fiscal com alertas',
                          'Módulo bancário e pessoal/payroll',
                          'Exportação PDF e Excel',
                          'IA Jurídica integrada',
                        ].map((feature) => (
                          <li
                            key={feature}
                            className="flex items-center gap-2 text-sm text-gray-600"
                          >
                            <Star className="w-4 h-4 text-[#F59E0B] flex-shrink-0" />
                            {feature}
                          </li>
                        ))}
                      </ul>
                      <Link
                        href="#"
                        className="inline-flex items-center gap-2 mt-5 bg-[#F59E0B] hover:bg-[#D97706] text-white font-semibold px-6 py-3 rounded-xl transition-colors"
                      >
                        <Crown className="w-4 h-4" />
                        Activar Premium — 2.999 MT/mês
                        <ChevronRight className="w-4 h-4" />
                      </Link>
                    </div>
                  )}

                  {isPremium && (
                    <div className="mt-4 space-y-2 text-sm text-gray-600">
                      <div className="flex justify-between py-2 border-b border-gray-100">
                        <span>Estado da subscrição</span>
                        <span className="font-medium text-[#10B981]">
                          {session?.user?.subscriptionStatus || 'ACTIVE'}
                        </span>
                      </div>
                      <div className="flex justify-between py-2">
                        <span>Próxima renovação</span>
                        <span className="font-medium text-gray-800">—</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Billing History */}
                {isPremium && (
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                    <h2 className="text-lg font-bold text-[#1E3A5F] mb-4">
                      Histórico de Faturação
                    </h2>
                    <div className="text-center py-8 text-gray-400">
                      <CreditCard className="w-10 h-10 mx-auto mb-3 opacity-30" />
                      <p className="text-sm font-medium text-gray-500">
                        Sem faturas disponíveis
                      </p>
                      <p className="text-xs mt-1">
                        O seu histórico de pagamentos aparecerá aqui.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* --- SEGURANÇA --- */}
            {activeTab === 'seguranca' && (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h2 className="text-lg font-bold text-[#1E3A5F] mb-2">
                  Alterar Password
                </h2>
                <p className="text-sm text-gray-500 mb-6">
                  A password deve ter no mínimo 8 caracteres.
                </p>

                <form onSubmit={handlePasswordChange} className="space-y-4 max-w-md">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Password Actual
                    </label>
                    <div className="relative">
                      <input
                        type={showCurrent ? 'text' : 'password'}
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        required
                        className="w-full border border-gray-200 rounded-xl px-3 py-2.5 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/20 focus:border-[#1E3A5F]"
                        placeholder="••••••••"
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrent(!showCurrent)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {showCurrent ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Nova Password
                    </label>
                    <div className="relative">
                      <input
                        type={showNew ? 'text' : 'password'}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                        minLength={8}
                        className="w-full border border-gray-200 rounded-xl px-3 py-2.5 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/20 focus:border-[#1E3A5F]"
                        placeholder="••••••••"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNew(!showNew)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {showNew ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Confirmar Nova Password
                    </label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      minLength={8}
                      className={`w-full border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/20 focus:border-[#1E3A5F] ${
                        confirmPassword && confirmPassword !== newPassword
                          ? 'border-red-300 bg-red-50'
                          : 'border-gray-200'
                      }`}
                      placeholder="••••••••"
                    />
                    {confirmPassword && confirmPassword !== newPassword && (
                      <p className="text-xs text-red-500 mt-1">
                        As passwords não coincidem
                      </p>
                    )}
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={
                        passwordLoading ||
                        (!!confirmPassword && confirmPassword !== newPassword)
                      }
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1E3A5F] text-white text-sm font-medium rounded-xl hover:bg-[#16304f] transition-colors disabled:opacity-50"
                    >
                      {passwordLoading && (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      )}
                      Alterar Password
                    </button>
                  </div>
                </form>

                <div className="mt-8 pt-6 border-t border-gray-100">
                  <h3 className="font-semibold text-gray-700 mb-3">
                    Sessões Activas
                  </h3>
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl text-sm">
                    <div>
                      <p className="font-medium text-gray-800">Este dispositivo</p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        Sessão actual
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#10B981] bg-[#10B981]/10 px-2.5 py-1 rounded-full">
                      <CheckCircle2 className="w-3 h-3" />
                      Activo
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {toast && (
        <ToastMessage toast={toast} onDismiss={() => setToast(null)} />
      )}
    </AppLayout>
  );
}

export default function DefinicoesPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-screen"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#1E3A5F]" /></div>}>
      <DefinicoesPageContent />
    </Suspense>
  );
}
