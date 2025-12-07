import type { Locale } from '@/lib/i18n/I18nTypes';

export type PersonaFacts = {
  persona: Record<Locale, string>;
  facts: Array<{ q: string; a: Record<string, string> }>;
};

function locFor(locale: string, dict?: Record<string, string>) {
  return (dict && (dict[locale] || dict['en-US'])) || '';
}

export function matchFactsReply(
  userMessage: string,
  locale: string,
  data?: PersonaFacts,
): string | null {
  const msgLower = userMessage.toLowerCase();
  const match = data?.facts?.find((f) => msgLower.includes(f.q.toLowerCase()));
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
