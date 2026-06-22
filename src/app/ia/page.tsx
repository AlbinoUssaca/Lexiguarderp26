'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { AppLayout } from '@/components/dashboard/app-layout';
import { PremiumGate } from '@/components/ui/premium-gate';
import {
  Brain,
  Upload,
  FileText,
  CheckCircle,
  Loader2,
  Sparkles,
  AlertCircle,
  BookOpen,
  ChevronRight,
  MessageSquare,
  Send,
} from 'lucide-react';
import toast from 'react-hot-toast';

interface AIMessage {
  role: 'user' | 'assistant';
  content: string;
}

export default function IAPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'assistant' | 'legislation' | 'library'>('assistant');
  const [messages, setMessages] = useState<AIMessage[]>([
    {
      role: 'assistant',
      content: 'Olá! Sou o assistente de IA contabilístico da LEXORA. Posso ajudá-lo com questões contabilísticas, fiscais e de conformidade. Como posso ajudar?',
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [uploadedDoc, setUploadedDoc] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [generatedAccounts, setGeneratedAccounts] = useState<any[]>([]);

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login');
  }, [status]);

  if (session?.user?.plan !== 'PREMIUM') {
    return (
      <AppLayout>
        <PremiumGate
          title="IA Jurídica e Contabilística"
          description="Carregue legislação fiscal em PDF e a IA gera automaticamente planos de contas e regras contabilísticas. Inclui assistente conversacional 24/7."
        />
      </AppLayout>
    );
  }

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;
    const userMessage = input.trim();
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMessage, history: messages }),
      });
      const data = await res.json();
      setMessages((prev) => [...prev, { role: 'assistant', content: data.response || 'Desculpe, não consegui processar a sua pergunta.' }]);
    } catch {
      setMessages((prev) => [...prev, { role: 'assistant', content: 'Erro de conexão. Tente novamente.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  const processLegislation = async () => {
    if (!uploadedDoc) return;
    setIsProcessing(true);
    const formData = new FormData();
    formData.append('file', uploadedDoc);

    try {
      const res = await fetch('/api/ai/legislation', { method: 'POST', body: formData });
      const data = await res.json();
      setGeneratedAccounts(data.accounts || []);
      toast.success(`${data.accounts?.length || 0} contas geradas com sucesso!`);
    } catch {
      toast.error('Erro ao processar legislação');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">IA Jurídica e Contabilística</h1>
          <p className="text-gray-500 text-sm mt-1">Motor de inteligência artificial para legislação e contabilidade</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit">
          {[
            { id: 'assistant', label: 'Assistente IA', icon: MessageSquare },
            { id: 'legislation', label: 'Processar Legislação', icon: FileText },
            { id: 'library', label: 'Biblioteca Global', icon: BookOpen },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === id
                  ? 'bg-white text-[#1E3A5F] shadow-sm'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        {/* Assistant Tab */}
        {activeTab === 'assistant' && (
          <div className="bg-white border border-gray-200 rounded-2xl flex flex-col h-[600px]">
            <div className="p-4 border-b border-gray-100 flex items-center gap-2">
              <div className="w-8 h-8 bg-[#1E3A5F] rounded-lg flex items-center justify-center">
                <Brain className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="font-semibold text-gray-900 text-sm">LEXORA AI</p>
                <p className="text-xs text-green-500">Online</p>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                    msg.role === 'user'
                      ? 'bg-[#1E3A5F] text-white rounded-br-sm'
                      : 'bg-gray-100 text-gray-800 rounded-bl-sm'
                  }`}>
                    <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 rounded-2xl rounded-bl-sm px-4 py-3">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-gray-100">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                  placeholder="Pergunte sobre contabilidade, fiscalidade, conformidade..."
                  className="flex-1 border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
                />
                <button
                  onClick={sendMessage}
                  disabled={!input.trim() || isLoading}
                  className="bg-[#1E3A5F] text-white p-2.5 rounded-xl hover:bg-[#0F2247] disabled:opacity-50 transition-colors"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {['Como criar um lançamento de venda?', 'Que impostos paga em Moçambique?', 'Como fazer a declaração de IVA?'].map((q) => (
                  <button
                    key={q}
                    onClick={() => { setInput(q); }}
                    className="text-xs text-[#1E3A5F] bg-blue-50 px-3 py-1 rounded-full hover:bg-blue-100 transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Legislation Tab */}
        {activeTab === 'legislation' && (
          <div className="space-y-6">
            <div className="bg-white border border-gray-200 rounded-2xl p-6">
              <h3 className="font-semibold text-gray-900 mb-2">Processar Documento Legal</h3>
              <p className="text-sm text-gray-500 mb-6">
                Carregue legislação fiscal em PDF, Word ou TXT. A IA irá extrair e gerar automaticamente o plano de contas.
              </p>

              <div className={`border-2 border-dashed rounded-2xl p-8 text-center transition-colors ${
                uploadedDoc ? 'border-[#10B981] bg-green-50' : 'border-gray-300 hover:border-[#1E3A5F]'
              }`}>
                {uploadedDoc ? (
                  <div>
                    <CheckCircle className="w-10 h-10 text-green-500 mx-auto mb-3" />
                    <p className="font-medium text-gray-900">{uploadedDoc.name}</p>
                    <p className="text-sm text-gray-500 mt-1">{(uploadedDoc.size / 1024).toFixed(1)} KB</p>
                    <button
                      onClick={() => setUploadedDoc(null)}
                      className="text-red-500 text-sm mt-2 hover:underline"
                    >
                      Remover
                    </button>
                  </div>
                ) : (
                  <label className="cursor-pointer">
                    <Upload className="w-10 h-10 text-gray-400 mx-auto mb-3" />
                    <p className="font-medium text-gray-700">Arrastar ou clicar para carregar</p>
                    <p className="text-sm text-gray-400 mt-1">PDF, DOC, DOCX, TXT (máx. 10MB)</p>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,.txt"
                      onChange={(e) => setUploadedDoc(e.target.files?.[0] || null)}
                      className="hidden"
                    />
                  </label>
                )}
              </div>

              {uploadedDoc && (
                <button
                  onClick={processLegislation}
                  disabled={isProcessing}
                  className="mt-4 w-full flex items-center justify-center gap-2 bg-[#1E3A5F] text-white py-3 rounded-xl font-semibold hover:bg-[#0F2247] disabled:opacity-50 transition-colors"
                >
                  {isProcessing ? (
                    <><Loader2 className="w-5 h-5 animate-spin" /> A processar...</>
                  ) : (
                    <><Sparkles className="w-5 h-5" /> Processar com IA</>
                  )}
                </button>
              )}
            </div>

            {generatedAccounts.length > 0 && (
              <div className="bg-white border border-gray-200 rounded-2xl p-6">
                <h3 className="font-semibold text-gray-900 mb-4">
                  Contas Geradas ({generatedAccounts.length})
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="text-left px-4 py-2 font-medium text-gray-600">Código</th>
                        <th className="text-left px-4 py-2 font-medium text-gray-600">Designação</th>
                        <th className="text-left px-4 py-2 font-medium text-gray-600">Tipo</th>
                        <th className="text-left px-4 py-2 font-medium text-gray-600">Natureza</th>
                      </tr>
                    </thead>
                    <tbody>
                      {generatedAccounts.map((acc, i) => (
                        <tr key={i} className="border-t border-gray-50">
                          <td className="px-4 py-2 font-mono text-[#1E3A5F] font-semibold">{acc.code}</td>
                          <td className="px-4 py-2 text-gray-800">{acc.name}</td>
                          <td className="px-4 py-2 text-gray-500">{acc.type}</td>
                          <td className="px-4 py-2 text-gray-500">{acc.nature}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <button className="mt-4 w-full border border-[#1E3A5F] text-[#1E3A5F] py-2.5 rounded-xl font-semibold hover:bg-[#1E3A5F]/5 transition-colors">
                  Importar para Plano de Contas
                </button>
              </div>
            )}
          </div>
        )}

        {/* Library Tab */}
        {activeTab === 'library' && (
          <div className="bg-white border border-gray-200 rounded-2xl p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Biblioteca Global de Planos de Contas</h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { country: 'Moçambique', code: 'MZ', plan: 'PGC-NIRF', year: 2017 },
                { country: 'Portugal', code: 'PT', plan: 'SNC', year: 2016 },
                { country: 'Brasil', code: 'BR', plan: 'CPC/IFRS', year: 2021 },
                { country: 'Angola', code: 'AO', plan: 'PGCA', year: 2019 },
                { country: 'Cabo Verde', code: 'CV', plan: 'PNCV', year: 2008 },
                { country: 'IFRS', code: 'UN', plan: 'IFRS Internacional', year: 2023 },
              ].map((item) => (
                <div key={item.code} className="border border-gray-200 rounded-xl p-4 hover:border-[#1E3A5F]/30 hover:bg-blue-50/30 transition-all cursor-pointer group">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-2xl">
                      {item.code === 'UN' ? '🌍' : '🏳️'}
                    </span>
                    <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-[#1E3A5F] transition-colors" />
                  </div>
                  <h4 className="font-semibold text-gray-900">{item.country}</h4>
                  <p className="text-sm text-gray-500">{item.plan}</p>
                  <p className="text-xs text-gray-400 mt-1">Actualizado em {item.year}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
