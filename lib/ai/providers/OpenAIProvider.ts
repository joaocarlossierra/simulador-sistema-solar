import type { Body } from '@/lib/data/bodies';
import type { PersonaFacts } from '@/lib/ai/prompt';

type History = Array<{ role: 'user' | 'assistant'; text: string }>;

function formatNumber(num: number): string {
  if (num >= 1e30) return `${(num / 1e30).toFixed(2)}×10³⁰`;
  if (num >= 1e27) return `${(num / 1e27).toFixed(2)}×10²⁷`;
  if (num >= 1e24) return `${(num / 1e24).toFixed(2)}×10²⁴`;
  if (num >= 1e21) return `${(num / 1e21).toFixed(2)}×10²¹`;
  if (num >= 1e18) return `${(num / 1e18).toFixed(2)}×10¹⁸`;
  if (num >= 1e15) return `${(num / 1e15).toFixed(2)}×10¹⁵`;
  if (num >= 1e12) return `${(num / 1e12).toFixed(2)}×10¹²`;
  if (num >= 1e9) return `${(num / 1e9).toFixed(2)}×10⁹`;
  if (num >= 1e6) return `${(num / 1e6).toFixed(2)}×10⁶`;
  if (num >= 1e3) return `${(num / 1e3).toFixed(2)}×10³`;
  return num.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
}

export async function streamOpenAI(
  prompt: string,
  locale: string,
  bodyName: string,
  history: History | undefined,
  body: Body | undefined,
  factsData: PersonaFacts | undefined,
  onDelta: (chunk: string) => void,
): Promise<void> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    // Sem chave: stream simples do prompt-processado (fallback)
    const fallback = `Posso falar mais sobre ${bodyName}. ${prompt}`;
    for (const ch of fallback.split(' ')) {
      await new Promise((r) => setTimeout(r, 30));
      onDelta(ch + ' ');
    }
    return;
  }

  // Construir system prompt com contexto
  let systemContent = `Você é ${bodyName}, um ${body?.type === 'star' ? 'estrela' : body?.type === 'planet' ? 'planeta' : 'lua'} do sistema solar. Fale no idioma ${locale}. Seja curto, objetivo e educativo.\n\n`;

  // Adicionar persona se disponível
  if (factsData?.persona) {
    const persona =
      factsData.persona[locale as keyof typeof factsData.persona] ||
      factsData.persona['en-US'] ||
      '';
    if (persona) {
      systemContent += `Sobre você: ${persona}\n\n`;
    }
  }

  // Adicionar informações do corpo
  if (body) {
    systemContent += `Informações sobre você:\n`;
    systemContent += `- Nome: ${Object.values(body.name).join(', ')}\n`;
    systemContent += `- Tipo: ${body.type === 'star' ? 'Estrela' : body.type === 'planet' ? 'Planeta' : 'Lua'}\n`;
    systemContent += `- Raio: ${formatNumber(body.radiusKm)} km\n`;
    systemContent += `- Massa: ${formatNumber(body.massKg)} kg\n`;
    if (body.meanDistanceKm) {
      systemContent += `- Distância média: ${formatNumber(body.meanDistanceKm)} km\n`;
    }
    systemContent += `\n`;
  }

  // Adicionar lista de facts disponíveis
  if (factsData?.facts && factsData.facts.length > 0) {
    const factQuestions = factsData.facts.map((f) => f.q).join(', ');
    systemContent += `Tópicos sobre os quais você tem conhecimento específico: ${factQuestions}\n\n`;
  }

  // Adicionar histórico se disponível
  if (history && history.length > 0) {
    systemContent += `Histórico da conversa:\n`;
    history.forEach((msg) => {
      systemContent += `${msg.role === 'user' ? 'Usuário' : 'Você'}: ${msg.text}\n`;
    });
    systemContent += `\n`;
  }

  systemContent += `Responda de forma natural e educativa, como se você fosse realmente ${bodyName}.`;

  const messages = [
    {
      role: 'system',
      content: systemContent,
    },
    { role: 'user', content: prompt },
  ];

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      stream: true,
      messages,
    }),
  });

  if (!res.ok || !res.body) throw new Error('OpenAI request failed');

  const reader = res.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let done = false;
  let buffer = '';
  while (!done) {
    const { value, done: doneRead } = await reader.read();
    done = doneRead;
    buffer += decoder.decode(value || new Uint8Array(), { stream: !done });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || !trimmed.startsWith('data:')) continue;
      const data = trimmed.slice(5).trim();
      if (data === '[DONE]') {
        done = true;
        break;
      }
      try {
        const json = JSON.parse(data);
        const delta = json.choices?.[0]?.delta?.content;
        if (delta) onDelta(delta);
      } catch {}
    }
  }
}
