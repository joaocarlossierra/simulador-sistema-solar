type History = Array<{ role: 'user' | 'assistant'; text: string }>;

export async function streamOpenAI(
  prompt: string,
  locale: string,
  bodyName: string,
  history: History | undefined,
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

  const messages = [
    {
      role: 'system',
      content: `Você é um planeta/lua do sistema solar falando no idioma ${locale}. Seja curto, objetivo e educativo.`,
    },
    ...((history || []).map((m) => ({ role: m.role, content: m.text })) as any),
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


