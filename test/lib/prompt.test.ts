import { matchFactsReply, maybePersonaGreetingReply, type PersonaFacts } from '@/lib/ai/prompt';

const facts: PersonaFacts = {
  persona: {
    'pt-BR': 'Sou um corpo celeste.',
    'pt-PT': 'Sou um corpo celeste.',
    'en-US': 'I am a celestial body.',
    'en-GB': 'I am a celestial body.',
    'es-ES': 'Soy un cuerpo celeste.',
    'es-MX': 'Soy un cuerpo celeste.',
    'es-UY': 'Soy un cuerpo celeste.',
  },
  facts: [{ q: 'distância', a: { 'pt-BR': 'Muito longe', 'en-US': 'Very far' } }],
};

describe('prompt helpers', () => {
  it('matchFactsReply encontra resposta por palavra-chave', () => {
    expect(matchFactsReply('Qual a distância?', 'pt-BR', facts)).toBe('Muito longe');
    expect(matchFactsReply('nada relacionado', 'pt-BR', facts)).toBeNull();
  });

  it('maybePersonaGreetingReply retorna persona em saudações/menções', () => {
    expect(maybePersonaGreetingReply('Olá!', 'pt-BR', 'Terra', facts)).toContain('Sou um corpo');
    expect(maybePersonaGreetingReply('Fale sobre Terra', 'pt-BR', 'Terra', facts)).toContain(
      'Sou um corpo',
    );
    expect(maybePersonaGreetingReply('texto aleatório', 'pt-BR', 'Terra', facts)).toBeNull();
  });
});
