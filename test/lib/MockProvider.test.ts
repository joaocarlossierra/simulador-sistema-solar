import { generateReply } from '@/lib/ai/providers/MockProvider';

describe('MockProvider', () => {
  it('retorna persona para saudação', async () => {
    const res = await generateReply({ bodyId: 'earth', message: 'Olá', locale: 'pt-BR' });
    expect(typeof res).toBe('string');
    expect(res.length).toBeGreaterThan(0);
  });

  it('retorna null quando não encontra resposta', async () => {
    const res = await generateReply({ bodyId: 'unknown', message: 'xxxx', locale: 'pt-BR' } as any);
    expect(res).toBeNull();
  });
});
