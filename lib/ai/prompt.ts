import type { Locale } from '@/lib/i18n/I18nTypes';

export type PersonaFacts = {
  persona: Record<Locale, string>;
  facts: Array<{ q: string; aliases?: string[]; a: Record<string, string> }>;
};

function locFor(locale: string, dict?: Record<string, string>) {
  return (dict && (dict[locale] || dict['en-US'])) || '';
}

/**
 * Remove acentos e caracteres especiais para normalização de texto
 */
function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove acentos
    .replace(/[^\w\s]/g, ' ') // Remove pontuação
    .replace(/\s+/g, ' ') // Normaliza espaços
    .trim();
}

export function matchFactsReply(
  userMessage: string,
  locale: string,
  data?: PersonaFacts,
): string | null {
  const normalizedMsg = normalizeText(userMessage);

  const match = data?.facts?.find((f) => {
    const normalizedQ = normalizeText(f.q);

    // Verifica match na pergunta principal
    if (normalizedMsg.includes(normalizedQ) || normalizedQ.includes(normalizedMsg)) {
      return true;
    }

    // Verifica match nos aliases
    if (f.aliases && f.aliases.length > 0) {
      return f.aliases.some((alias) => {
        const normalizedAlias = normalizeText(alias);
        return normalizedMsg.includes(normalizedAlias) || normalizedAlias.includes(normalizedMsg);
      });
    }

    return false;
  });

  if (match) {
    const ans = locFor(locale, match.a);
    if (ans) return ans;
  }
  return null;
}

export function maybePersonaGreetingReply(
  userMessage: string,
  locale: string,
  bodyName: string,
  data?: PersonaFacts,
): string | null {
  const text = userMessage.toLowerCase();
  const greetings = ['oi', 'olá', 'ola', 'hello', 'hi', 'hey', 'salve', 'hola'];
  const aboutMe = [
    'quem é você',
    'quem é voce',
    'sobre você',
    'sobre voce',
    'about you',
    'who are you',
  ];
  const mentionsBody = bodyName.toLowerCase() && text.includes(bodyName.toLowerCase());
  const isGreeting = greetings.some((g) => text.startsWith(g));
  const asksAbout = aboutMe.some((p) => text.includes(p)) || mentionsBody;
  if (isGreeting || asksAbout) {
    const persona = data ? locFor(locale, data.persona) : '';
    if (persona) return persona;
  }
  return null;
}
