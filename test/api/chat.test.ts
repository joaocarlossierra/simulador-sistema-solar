import handler from '@/pages/api/chat';
import { createMocks } from 'node-mocks-http';

jest.mock('@/lib/ai/providers/OpenAIProvider', () => ({
  streamOpenAI: jest.fn(
    async (_p: string, _l: string, _b: string, _h: any, onDelta: (c: string) => void) => {
      onDelta('streamed');
    },
  ),
}));

jest.mock('@/lib/ai/AiProvider', () => ({
  generateReply: jest.fn().mockResolvedValue('OK'),
}));

describe('API /api/chat', () => {
  it('GET 400 quando faltam params', async () => {
    const { req, res } = createMocks({ method: 'GET' });
    await handler(req as any, res as any);
    expect(res._getStatusCode()).toBe(400);
  });

  it('GET stream com persona/facts', async () => {
    const { req, res } = createMocks({
      method: 'GET',
      query: { bodyId: 'earth', message: 'Olá', locale: 'pt-BR' },
    });
    await handler(req as any, res as any);
    const data = res._getData();
    // Deve conter dados e finalizar com done
    expect(String(data)).toContain('data:');
    expect(String(data)).toContain('["done"]');
  });

  it('POST 400 quando faltam campos', async () => {
    const { req, res } = createMocks({ method: 'POST', body: {} });
    await handler(req as any, res as any);
    expect(res._getStatusCode()).toBe(400);
  });

  it('POST 200 com reply', async () => {
    const { req, res } = createMocks({
      method: 'POST',
      body: { bodyId: 'earth', message: 'hi', locale: 'en-US' },
    });
    await handler(req as any, res as any);
    expect(res._getStatusCode()).toBe(200);
    expect(JSON.parse(res._getData()).reply).toBe('OK');
  });

  it('405 para método inválido', async () => {
    const { req, res } = createMocks({ method: 'PUT' });
    await handler(req as any, res as any);
    expect(res._getStatusCode()).toBe(405);
    expect(res.getHeader('Allow')).toBe('POST, GET');
  });
});
