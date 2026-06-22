import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

const ACCOUNTING_CONTEXT = `
Você é o assistente de IA contabilístico da LEXORA, especializado em:
- Contabilidade geral e planos de contas (PGC-NIRF de Moçambique, SNC de Portugal, CPC do Brasil, IFRS)
- Legislação fiscal de países africanos lusófonos e Portugal
- Lançamentos contabilísticos com partidas dobradas
- Declarações fiscais: IVA, INSS, IRPS, IRPC
- Relatórios financeiros: Balanço, DRE, Fluxo de Caixa, Balancete
- Indicadores financeiros: liquidez, rentabilidade, endividamento
Responda sempre em Português Europeu ou Português de Moçambique.
Seja conciso, técnico e profissional. Forneça exemplos de lançamentos quando relevante.
`;

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (session.user.plan !== 'PREMIUM') {
    return NextResponse.json({ error: 'Requer plano Premium' }, { status: 403 });
  }

  const { message, history = [] } = await req.json();

  if (!process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY === 'your_anthropic_api_key') {
    const responses: Record<string, string> = {
      'iva': 'Em Moçambique, o IVA é de 17%. Para registar uma venda com IVA:\n- Débito: 21x Clientes (valor total c/ IVA)\n- Crédito: 611 Vendas (valor s/ IVA)\n- Crédito: 242 IVA Liquidado (17% do valor)\n\nA declaração de IVA é mensal e deve ser submetida até ao último dia do mês seguinte.',
      'inss': 'O INSS em Moçambique é calculado sobre o salário bruto:\n- Trabalhador: 3%\n- Entidade empregadora: 4%\nTotal: 7% da massa salarial.\nO mapa de INSS é submetido mensalmente à INSS.',
      'balancete': 'O Balancete é um relatório que lista todas as contas do plano de contas com os respectivos saldos devedores e credores. Serve para verificar se a equação contabilística está equilibrada (Total Débitos = Total Créditos).',
    };

    const lowerMsg = message.toLowerCase();
    let response = 'Posso ajudá-lo com questões de contabilidade, fiscalidade e conformidade. Experimente perguntar sobre IVA, INSS, lançamentos contabilísticos, relatórios financeiros ou planos de contas.';

    for (const [key, value] of Object.entries(responses)) {
      if (lowerMsg.includes(key)) {
        response = value;
        break;
      }
    }

    return NextResponse.json({ response });
  }

  try {
    const Anthropic = (await import('@anthropic-ai/sdk')).default;
    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

    const messages = [
      ...history.map((msg: any) => ({
        role: msg.role as 'user' | 'assistant',
        content: msg.content,
      })),
      { role: 'user' as const, content: message },
    ];

    const response = await client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 1024,
      system: ACCOUNTING_CONTEXT,
      messages,
    });

    const text = response.content[0].type === 'text' ? response.content[0].text : '';
    return NextResponse.json({ response: text });
  } catch (error) {
    console.error('AI error:', error);
    return NextResponse.json({
      response: 'O assistente de IA não está disponível neste momento. Configure a chave ANTHROPIC_API_KEY para ativar esta funcionalidade.',
    });
  }
}
