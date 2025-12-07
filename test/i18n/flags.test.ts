import { getLocaleFlag } from '@/lib/i18n/flags';

describe('flags', () => {
  it('retorna bandeira por locale conhecido', () => {
    expect(getLocaleFlag('pt-BR')).toBe('🇧🇷');
  });

  it('fallback para desconhecido', () => {
    expect(getLocaleFlag('xx-YY' as any)).toBe('🏳️');
  });
});
