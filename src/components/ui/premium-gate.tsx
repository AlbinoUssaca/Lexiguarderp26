import Link from 'next/link';
import { Crown, Lock } from 'lucide-react';

interface PremiumGateProps {
  title?: string;
  description?: string;
}

export function PremiumGate({
  title = 'Funcionalidade Premium',
  description = 'Esta funcionalidade está disponível apenas para utilizadores Premium.',
}: PremiumGateProps) {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="text-center max-w-md mx-auto p-8 bg-gradient-to-br from-[#1E3A5F] to-[#061126] rounded-2xl">
        <div className="w-16 h-16 bg-[#F59E0B]/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Crown className="w-8 h-8 text-[#F59E0B]" />
        </div>
        <h3 className="text-white text-xl font-bold mb-2">{title}</h3>
        <p className="text-white/60 mb-6">{description}</p>
        <div className="space-y-3">
          <Link
            href="/definicoes?tab=billing"
            className="block w-full bg-[#F59E0B] text-[#1E3A5F] py-3 rounded-xl font-bold hover:bg-[#D97706] transition-colors"
          >
            Fazer Upgrade — USD 19/mês
          </Link>
          <p className="text-white/40 text-xs">
            Cancele quando quiser • Sem compromisso
          </p>
        </div>
      </div>
    </div>
  );
}

export function PremiumBadge() {
  return (
    <span className="inline-flex items-center gap-1 bg-[#F59E0B]/20 text-[#F59E0B] text-xs font-bold px-2 py-0.5 rounded-full border border-[#F59E0B]/30">
      <Crown className="w-2.5 h-2.5" />
      PREMIUM
    </span>
  );
}
