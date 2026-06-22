import Link from 'next/link';
import {
  Brain,
  Globe,
  Shield,
  TrendingUp,
  FileText,
  BarChart3,
  Users,
  CheckCircle,
  ArrowRight,
  Zap,
  Lock,
  BookOpen,
  Calculator,
  CreditCard,
  Building2,
  ChevronRight,
  Star,
  RefreshCw,
  Download,
  AlertCircle,
} from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header / Navbar */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#1E3A5F]/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 bg-[#F59E0B] rounded-lg flex items-center justify-center">
                <Calculator className="w-5 h-5 text-[#1E3A5F]" />
              </div>
              <span className="text-white font-bold text-xl tracking-tight">LEXORA</span>
            </div>
            <nav className="hidden md:flex items-center gap-8">
              <a href="#problema" className="text-white/80 hover:text-white text-sm transition-colors">Problema</a>
              <a href="#solucao" className="text-white/80 hover:text-white text-sm transition-colors">Solução</a>
              <a href="#funcionalidades" className="text-white/80 hover:text-white text-sm transition-colors">Funcionalidades</a>
              <a href="#precos" className="text-white/80 hover:text-white text-sm transition-colors">Preços</a>
            </nav>
            <div className="flex items-center gap-3">
              <Link
                href="/login"
                className="text-white/80 hover:text-white text-sm font-medium transition-colors hidden sm:block"
              >
                Entrar
              </Link>
              <Link
                href="/register"
                className="bg-[#F59E0B] text-[#1E3A5F] px-4 py-2 rounded-lg text-sm font-bold hover:bg-[#D97706] transition-colors"
              >
                Criar conta grátis
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-16 min-h-screen flex items-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#061126] via-[#1E3A5F] to-[#0F2247]" />
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-72 h-72 bg-[#F59E0B]/10 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-[#10B981]/10 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/5 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-2 mb-8">
              <Zap className="w-4 h-4 text-[#F59E0B]" />
              <span className="text-white/90 text-sm">Contabilidade com IA • Multi-país • Multi-empresa</span>
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-white mb-6 leading-tight">
              LEXORA
            </h1>
            <p className="text-2xl sm:text-3xl font-light text-[#F59E0B] mb-4">
              Contabilidade inteligente.
            </p>
            <p className="text-2xl sm:text-3xl font-light text-white/90 mb-8">
              Conformidade automática.
            </p>
            <p className="text-lg sm:text-xl text-white/70 mb-12 max-w-3xl mx-auto leading-relaxed">
              A primeira plataforma global de contabilidade com IA que adapta automaticamente
              planos de contas, impostos e relatórios fiscais para cada país.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/register"
                className="group inline-flex items-center justify-center gap-2 bg-[#F59E0B] text-[#1E3A5F] px-8 py-4 rounded-xl text-lg font-bold hover:bg-[#D97706] transition-all shadow-lg hover:shadow-xl hover:shadow-[#F59E0B]/25 hover:-translate-y-0.5"
              >
                Criar conta grátis
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center justify-center gap-2 border-2 border-white/30 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-white/10 transition-all"
              >
                Ver demonstração
              </Link>
            </div>

            <p className="mt-6 text-white/50 text-sm">
              Grátis para sempre • Sem cartão de crédito • Configuração em 2 minutos
            </p>
          </div>

          {/* Stats Row */}
          <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            {[
              { value: '50+', label: 'Países suportados' },
              { value: '100%', label: 'Conformidade fiscal' },
              { value: '99.9%', label: 'Disponibilidade' },
              { value: '0€', label: 'Para começar' },
            ].map((stat) => (
              <div key={stat.label} className="glass-card rounded-2xl p-6 text-center">
                <div className="text-3xl font-black text-[#F59E0B] mb-1">{stat.value}</div>
                <div className="text-white/60 text-sm">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Problem Section */}
      <section id="problema" className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 bg-red-50 border border-red-200 rounded-full px-4 py-2 mb-6">
              <AlertCircle className="w-4 h-4 text-red-500" />
              <span className="text-red-600 text-sm font-medium">O PROBLEMA</span>
            </div>
            <h2 className="text-4xl sm:text-5xl font-black text-[#1E3A5F] mb-6">
              Gerir contabilidade em diferentes
              <span className="text-red-500"> países</span> é caro,
              <br />confuso e propenso a erros.
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Empresas globais perdem tempo, dinheiro e dormem mal com a complexidade fiscal.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: RefreshCw,
                title: 'Regras fiscais mudam constantemente',
                description: 'Legislação actualiza sem aviso. Manter o compliance manual é impossível.',
                color: 'text-orange-500',
                bg: 'bg-orange-50',
                border: 'border-orange-200',
              },
              {
                icon: Globe,
                title: 'Cada país tem um plano de contas diferente',
                description: 'PGC-MZ, SNC, CPC, PCGE — sistemas incompatíveis que exigem especialistas locais.',
                color: 'text-blue-500',
                bg: 'bg-blue-50',
                border: 'border-blue-200',
              },
              {
                icon: AlertCircle,
                title: 'Multas por erros são frequentes',
                description: 'Um único erro numa declaração pode custar milhares em multas e juros.',
                color: 'text-red-500',
                bg: 'bg-red-50',
                border: 'border-red-200',
              },
              {
                icon: CreditCard,
                title: 'ERPs tradicionais são caros e complexos',
                description: 'SAP, Oracle — soluções que custam centenas de milhares e demoram anos a implementar.',
                color: 'text-purple-500',
                bg: 'bg-purple-50',
                border: 'border-purple-200',
              },
            ].map((item) => (
              <div key={item.title} className={`${item.bg} border ${item.border} rounded-2xl p-6 hover-lift`}>
                <div className={`${item.bg} w-12 h-12 rounded-xl flex items-center justify-center mb-4`}>
                  <item.icon className={`w-6 h-6 ${item.color}`} />
                </div>
                <h3 className="font-bold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-gray-600 text-sm">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Solution Section */}
      <section id="solucao" className="py-24 bg-[#1E3A5F]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 bg-[#F59E0B]/20 border border-[#F59E0B]/30 rounded-full px-4 py-2 mb-6">
              <Brain className="w-4 h-4 text-[#F59E0B]" />
              <span className="text-[#F59E0B] text-sm font-medium">A SOLUÇÃO</span>
            </div>
            <h2 className="text-4xl sm:text-5xl font-black text-white mb-6">
              A LEXORA resolve isso com
              <span className="text-[#F59E0B]"> Inteligência Artificial</span>.
            </h2>
            <p className="text-xl text-white/70 max-w-2xl mx-auto">
              Tudo numa única plataforma — adaptada ao seu país, ao seu negócio, ao seu idioma.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Brain,
                title: 'Converte legislação fiscal em regras operacionais',
                description: 'A nossa IA lê documentos legais e extrai automaticamente regras contabilísticas.',
              },
              {
                icon: BookOpen,
                title: 'Gera automaticamente planos de contas por país',
                description: 'PGC-MZ, SNC Portugal, CPC Brasil — configurados com um clique.',
              },
              {
                icon: Calculator,
                title: 'Cria lançamentos com partidas dobradas',
                description: 'Validação em tempo real. Zero erros de equilíbrio. Sempre.',
              },
              {
                icon: FileText,
                title: 'Produz relatórios contabilísticos oficiais',
                description: 'Balancete, DRE, Balanço, DMPL, Fluxo de Caixa prontos para submissão.',
              },
              {
                icon: Shield,
                title: 'Automatiza declarações fiscais',
                description: 'IVA, IRPS, INSS — preenchidos automaticamente segundo a legislação vigente.',
              },
              {
                icon: BarChart3,
                title: 'Mostra KPIs financeiros em tempo real',
                description: 'Dashboards executivos com alertas inteligentes quando métricas saem das faixas seguras.',
              },
            ].map((item) => (
              <div key={item.title} className="glass-card rounded-2xl p-6 hover-lift group">
                <div className="w-12 h-12 bg-[#F59E0B]/20 rounded-xl flex items-center justify-center mb-4 group-hover:bg-[#F59E0B]/30 transition-colors">
                  <item.icon className="w-6 h-6 text-[#F59E0B]" />
                </div>
                <h3 className="font-bold text-white mb-2">{item.title}</h3>
                <p className="text-white/60 text-sm">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="funcionalidades" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-200 rounded-full px-4 py-2 mb-6">
              <Zap className="w-4 h-4 text-blue-600" />
              <span className="text-blue-600 text-sm font-medium">FUNCIONALIDADES</span>
            </div>
            <h2 className="text-4xl sm:text-5xl font-black text-[#1E3A5F] mb-6">
              Tudo o que precisa.
              <span className="text-[#F59E0B]"> Numa única plataforma.</span>
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { icon: BookOpen, text: 'Plano de contas dinâmico por país' },
              { icon: Calculator, text: 'Lançamentos contabilísticos inteligentes' },
              { icon: FileText, text: 'Relatórios financeiros formais' },
              { icon: BarChart3, text: 'Dashboards executivos com gráficos' },
              { icon: Shield, text: 'Declarações fiscais automáticas' },
              { icon: RefreshCw, text: 'Reconciliação bancária com IA' },
              { icon: TrendingUp, text: 'Orçamento e planeamento financeiro' },
              { icon: Download, text: 'Exportação em PDF e Excel' },
              { icon: Lock, text: 'Auditoria completa e imutável' },
              { icon: RefreshCw, text: 'Backup automático' },
              { icon: Brain, text: 'Assistente de IA contabilística' },
              { icon: Users, text: 'Multi-utilizador com perfis de acesso' },
            ].map((feature) => (
              <div
                key={feature.text}
                className="flex items-center gap-3 bg-gray-50 border border-gray-100 rounded-xl p-4 hover:border-[#1E3A5F]/20 hover:bg-blue-50/50 transition-all"
              >
                <div className="w-8 h-8 bg-[#1E3A5F]/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <feature.icon className="w-4 h-4 text-[#1E3A5F]" />
                </div>
                <span className="text-gray-800 font-medium text-sm">{feature.text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Who Is It For */}
      <section className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-black text-[#1E3A5F] mb-4">
              PARA QUEM É
            </h2>
            <p className="text-xl text-gray-600">
              Se você precisa cumprir leis fiscais, a LEXORA é para si.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
            {[
              {
                icon: Building2,
                title: 'Pequenas e médias empresas',
                description: 'Contabilidade profissional sem precisar de um departamento inteiro.',
              },
              {
                icon: Zap,
                title: 'Startups',
                description: 'Comece grátis e escale conforme o seu crescimento.',
              },
              {
                icon: Users,
                title: 'Freelancers',
                description: 'Mantenha as suas contas organizadas e cumpra as obrigações fiscais.',
              },
              {
                icon: Globe,
                title: 'ONGs',
                description: 'Relatórios de conformidade para doadores e autoridades regulatórias.',
              },
              {
                icon: Calculator,
                title: 'Contabilistas',
                description: 'Gerencie múltiplos clientes numa única plataforma eficiente.',
              },
              {
                icon: Building2,
                title: 'Empresas multi-país',
                description: 'Consolide operações internacionais com compliance local automático.',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="bg-white border border-gray-200 rounded-2xl p-6 hover-lift hover:border-[#1E3A5F]/30 transition-all"
              >
                <div className="w-12 h-12 bg-[#1E3A5F]/10 rounded-xl flex items-center justify-center mb-4">
                  <item.icon className="w-6 h-6 text-[#1E3A5F]" />
                </div>
                <h3 className="font-bold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-gray-600 text-sm">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="precos" className="py-24 bg-[#1E3A5F]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 bg-[#F59E0B]/20 border border-[#F59E0B]/30 rounded-full px-4 py-2 mb-6">
              <Star className="w-4 h-4 text-[#F59E0B]" />
              <span className="text-[#F59E0B] text-sm font-medium">MODELO FREEMIUM</span>
            </div>
            <h2 className="text-4xl sm:text-5xl font-black text-white mb-4">
              Comece grátis.
            </h2>
            <p className="text-xl text-white/70">
              Sem cartão de crédito para começar.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {/* Free Plan */}
            <div className="glass-card rounded-2xl p-8">
              <div className="mb-6">
                <h3 className="text-white font-bold text-xl mb-2">Gratuito</h3>
                <div className="flex items-baseline gap-1 mb-4">
                  <span className="text-5xl font-black text-white">0</span>
                  <span className="text-white/60">USD/mês</span>
                </div>
                <p className="text-white/60 text-sm">Para começar a explorar</p>
              </div>
              <ul className="space-y-3 mb-8">
                {[
                  '1 empresa',
                  'Até 20 lançamentos',
                  'Cadastro de contas',
                  'Lançamentos básicos',
                  'Visualização de saldos',
                ].map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-white/70 text-sm">
                    <CheckCircle className="w-4 h-4 text-[#10B981] flex-shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Link
                href="/register"
                className="block w-full text-center border-2 border-white/30 text-white py-3 rounded-xl font-semibold hover:bg-white/10 transition-colors"
              >
                Começar grátis
              </Link>
            </div>

            {/* Monthly Plan */}
            <div className="bg-[#F59E0B] rounded-2xl p-8 relative">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="bg-[#1E3A5F] text-white text-xs font-bold px-3 py-1 rounded-full">
                  MAIS POPULAR
                </span>
              </div>
              <div className="mb-6">
                <h3 className="text-[#1E3A5F] font-bold text-xl mb-2">Premium Mensal</h3>
                <div className="flex items-baseline gap-1 mb-4">
                  <span className="text-5xl font-black text-[#1E3A5F]">19</span>
                  <span className="text-[#1E3A5F]/70">USD/mês</span>
                </div>
                <p className="text-[#1E3A5F]/70 text-sm">Tudo desbloqueado</p>
              </div>
              <ul className="space-y-3 mb-8">
                {[
                  'Multi-empresa',
                  'Lançamentos ilimitados',
                  'Relatórios completos',
                  'Dashboards executivos',
                  'Exportação PDF e Excel',
                  'Módulo fiscal',
                  'Reconciliação bancária',
                  'IA jurídica completa',
                  'Auditoria e backups',
                ].map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-[#1E3A5F] text-sm">
                    <CheckCircle className="w-4 h-4 text-[#1E3A5F] flex-shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Link
                href="/register"
                className="block w-full text-center bg-[#1E3A5F] text-white py-3 rounded-xl font-bold hover:bg-[#0F2247] transition-colors"
              >
                Iniciar Premium
              </Link>
            </div>

            {/* Annual Plan */}
            <div className="glass-card rounded-2xl p-8 border border-[#F59E0B]/30">
              <div className="mb-6">
                <h3 className="text-white font-bold text-xl mb-2">Premium Anual</h3>
                <div className="flex items-baseline gap-1 mb-1">
                  <span className="text-5xl font-black text-white">190</span>
                  <span className="text-white/60">USD/ano</span>
                </div>
                <p className="text-[#F59E0B] text-sm font-medium mb-3">≈ 15.8 USD/mês — Poupe 2 meses!</p>
                <p className="text-white/60 text-sm">Tudo do plano mensal</p>
              </div>
              <ul className="space-y-3 mb-8">
                {[
                  'Tudo do plano mensal',
                  '2 meses grátis',
                  'Suporte prioritário',
                  'Onboarding dedicado',
                  'Acesso antecipado',
                ].map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-white/70 text-sm">
                    <CheckCircle className="w-4 h-4 text-[#F59E0B] flex-shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Link
                href="/register"
                className="block w-full text-center border-2 border-[#F59E0B] text-[#F59E0B] py-3 rounded-xl font-semibold hover:bg-[#F59E0B]/10 transition-colors"
              >
                Iniciar Anual
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Differentiators Section */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-black text-[#1E3A5F] mb-4">
              DIFERENCIAIS
            </h2>
            <p className="text-xl text-gray-600">O que nos torna únicos no mercado global</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Globe,
                title: 'Multi-país nativo',
                description: 'Suporte a legislação contabilística e fiscal de mais de 50 países desde o início.',
                color: 'bg-blue-50 text-blue-600 border-blue-200',
              },
              {
                icon: Brain,
                title: 'IA aplicada à legislação',
                description: 'Motor de NLP jurídico que converte documentos legais em regras operacionais.',
                color: 'bg-purple-50 text-purple-600 border-purple-200',
              },
              {
                icon: Shield,
                title: 'Compliance fiscal automático',
                description: 'Declarações preenchidas automaticamente. Zero erros. Zero multas.',
                color: 'bg-green-50 text-green-600 border-green-200',
              },
              {
                icon: FileText,
                title: 'Relatórios oficiais prontos',
                description: 'Documentos com formato legal aceites pelas autoridades fiscais.',
                color: 'bg-amber-50 text-amber-600 border-amber-200',
              },
              {
                icon: BarChart3,
                title: 'Dashboards executivos',
                description: 'KPIs financeiros em tempo real com alertas inteligentes.',
                color: 'bg-rose-50 text-rose-600 border-rose-200',
              },
              {
                icon: CreditCard,
                title: 'Preço acessível globalmente',
                description: 'Plataforma enterprise a preço de PME. USD 19/mês tudo incluído.',
                color: 'bg-teal-50 text-teal-600 border-teal-200',
              },
              {
                icon: Lock,
                title: 'Segurança e auditoria profissional',
                description: 'Logs imutáveis, encriptação em repouso e em trânsito, GDPR compliance.',
                color: 'bg-indigo-50 text-indigo-600 border-indigo-200',
              },
              {
                icon: Zap,
                title: 'Configuração em minutos',
                description: 'Sem implementações demoradas. Comece a lançar no mesmo dia do registo.',
                color: 'bg-orange-50 text-orange-600 border-orange-200',
              },
            ].map((item) => (
              <div
                key={item.title}
                className={`border rounded-2xl p-6 hover-lift ${item.color.split(' ')[0]} border-${item.color.split(' ')[2]?.split('-')[0]}-200`}
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 bg-white/60`}>
                  <item.icon className={`w-6 h-6 ${item.color.split(' ')[1]}`} />
                </div>
                <h3 className="font-bold text-gray-900 mb-2 text-sm">{item.title}</h3>
                <p className="text-gray-600 text-xs">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-br from-[#1E3A5F] to-[#061126]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl sm:text-5xl font-black text-white mb-6">
            Pronto para simplificar
            <br />a sua contabilidade?
          </h2>
          <p className="text-xl text-white/70 mb-12 max-w-2xl mx-auto">
            Junte-se a empresas de todo o mundo que confiam na LEXORA
            para a sua conformidade fiscal automática.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/register"
              className="group inline-flex items-center justify-center gap-2 bg-[#F59E0B] text-[#1E3A5F] px-10 py-5 rounded-xl text-lg font-black hover:bg-[#D97706] transition-all shadow-2xl hover:shadow-[#F59E0B]/25 hover:-translate-y-1"
            >
              Criar conta grátis
              <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center justify-center gap-2 border-2 border-white/30 text-white px-10 py-5 rounded-xl text-lg font-semibold hover:bg-white/10 transition-all"
            >
              Falar com um especialista
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#061126] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-[#F59E0B] rounded-lg flex items-center justify-center">
                  <Calculator className="w-4 h-4 text-[#1E3A5F]" />
                </div>
                <span className="text-white font-bold text-lg">LEXORA</span>
              </div>
              <p className="text-white/50 text-sm">
                Contabilidade inteligente para o mundo moderno.
              </p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Produto</h4>
              <ul className="space-y-2 text-white/50 text-sm">
                <li><a href="#funcionalidades" className="hover:text-white transition-colors">Funcionalidades</a></li>
                <li><a href="#precos" className="hover:text-white transition-colors">Preços</a></li>
                <li><Link href="/register" className="hover:text-white transition-colors">Criar conta</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Empresa</h4>
              <ul className="space-y-2 text-white/50 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">Sobre nós</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contacto</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-white/50 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">Privacidade</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Termos de uso</a></li>
                <li><a href="#" className="hover:text-white transition-colors">RGPD</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/10 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-white/40 text-sm">
              © {new Date().getFullYear()} LEXORA. Todos os direitos reservados.
            </p>
            <p className="text-white/40 text-sm">
              Construído com ❤️ para empresas globais
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
