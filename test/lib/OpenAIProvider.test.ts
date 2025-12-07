import { streamOpenAI } from '@/lib/ai/providers/OpenAIProvider';

describe('OpenAIProvider.streamOpenAI', () => {
  const env = process.env;
  beforeEach(() => {
    jest.resetModules();
    process.env = { ...env };
  });
  afterAll(() => {
    process.env = env;
  });

  it('usa fallback quando não há API key', async () => {
    delete process.env.OPENAI_API_KEY;
    const chunks: string[] = [];
    await streamOpenAI('texto', 'pt-BR', 'Terra', [], (c) => chunks.push(c));
    expect(chunks.length).toBeGreaterThan(0);
  });

  it('processa stream quando API responde com SSE', async () => {
    process.env.OPENAI_API_KEY = 'x';
    const encoder = new TextEncoder();
    const lines = [
      'data: ' + JSON.stringify({ choices: [{ delta: { content: 'Olá' } }] }),
      'data: [DONE]',
      '',
    ].join('\n');

    const chunks = [encoder.encode(lines)];
    // @ts-expect-error - mock global fetch
    global.fetch = jest.fn(async () => ({
      ok: true,
      body: {
        getReader() {
          let i = 0;
          return {
            async read() {
              if (i < chunks.length) {
                return { value: chunks[i++], done: false };
              }
              return { value: undefined, done: true };
            },
          };
        },
      },
    }));

    const received: string[] = [];
    await streamOpenAI('pergunta', 'pt-BR', 'Terra', [], (d) => received.push(d));
    expect(received).toEqual(['Olá']);
  });
});
