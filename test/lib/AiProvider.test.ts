jest.mock('@/lib/ai/providers/MockProvider', () => ({
  generateReply: jest.fn().mockResolvedValue('ok'),
}));
import { generateReply } from '@/lib/ai/AiProvider';

describe('AiProvider', () => {
  it('delegates para MockProvider.generateReply', async () => {
    const res = await generateReply({ bodyId: 'earth', message: 'hi', locale: 'en-US' });
    expect(res).toBe('ok');
  });
});
