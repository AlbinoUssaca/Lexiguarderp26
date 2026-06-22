import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { MOZAMBIQUE_CHART_OF_ACCOUNTS } from '@/lib/accounting';

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (session.user.plan !== 'PREMIUM') {
    return NextResponse.json({ error: 'Requer plano Premium' }, { status: 403 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'Ficheiro não encontrado' }, { status: 400 });
    }

    const text = await file.text();

    if (!process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY === 'your_anthropic_api_key') {
      const accounts = MOZAMBIQUE_CHART_OF_ACCOUNTS.slice(0, 20).map((a) => ({
        code: a.code,
        name: a.name,
        type: a.type,
        nature: a.nature,
      }));
      return NextResponse.json({ accounts, source: 'default' });
    }

    const Anthropic = (await import('@anthropic-ai/sdk')).default;
    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

    const prompt = `Analise este documento de legislação contabilística e extraia as contas contabilísticas.

Para cada conta extraída, forneça um JSON com:
- code: código numérico da conta
- name: designação da conta
- type: ASSET | LIABILITY | EQUITY | REVENUE | EXPENSE
- nature: DEBIT | CREDIT
- parentCode: código da conta pai (se existir)
- description: descrição breve (opcional)

Responda APENAS com um array JSON válido, sem texto adicional.

Documento:
${text.substring(0, 8000)}`;

    const response = await client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 4096,
      messages: [{ role: 'user', content: prompt }],
    });

    const content = response.content[0].type === 'text' ? response.content[0].text : '[]';

    let accounts = [];
    try {
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        accounts = JSON.parse(jsonMatch[0]);
      }
    } catch {
      accounts = MOZAMBIQUE_CHART_OF_ACCOUNTS.slice(0, 10).map((a) => ({
        code: a.code, name: a.name, type: a.type, nature: a.nature,
      }));
    }

    return NextResponse.json({ accounts, source: 'ai' });
  } catch (error) {
    console.error('Legislation processing error:', error);
    return NextResponse.json({ error: 'Erro ao processar documento' }, { status: 500 });
  }
}
