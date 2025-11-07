import { getBodyById } from '@/lib/data/bodies';

export async function generateReply({
  bodyId,
  message,
  locale,
}: {
  bodyId: string;
  message: string;
  locale: string;
}) {
  const body = getBodyById(bodyId);
  const displayName = body ? Object.values(body.name)[0] : 'Unknown';

  const templates: Record<string, (name: string, user: string) => string> = {
    'pt-BR': (n, u) => `Olá! Eu sou ${n}. Você disse: "${u}". O que mais quer saber?`,
    'pt-PT': (n, u) => `Olá! Eu sou ${n}. Disseste: "${u}". O que mais queres saber?`,
    'en-US': (n, u) => `Hello! I'm ${n}. You said: "${u}". What else would you like to know?`,
    'en-GB': (n, u) => `Hello! I'm ${n}. You said: "${u}". What else would you like to know?`,
    'es-ES': (n, u) => `¡Hola! Soy ${n}. Dijiste: "${u}". ¿Qué más quieres saber?`,
    'es-MX': (n, u) => `¡Hola! Soy ${n}. Dijiste: "${u}". ¿Qué más quieres saber?`,
    'es-UY': (n, u) => `¡Hola! Soy ${n}. Dijiste: "${u}". ¿Qué más querés saber?`,
  };

  const render = templates[locale] ?? templates['en-US'];
  return render(displayName, message);
}
