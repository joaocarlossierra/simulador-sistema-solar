import { getBodyById } from '@/lib/data/bodies';
import { matchFactsReply, maybePersonaGreetingReply, type PersonaFacts } from '@/lib/ai/prompt';

export async function generateReply({
  bodyId,
  message,
  locale,
  history,
}: {
  bodyId: string;
  message: string;
  locale: string;
  history?: Array<{ role: 'user' | 'assistant'; text: string }>;
}) {
  const body = getBodyById(bodyId);
  const displayName = body ? Object.values(body.name)[0] : 'Unknown';

  let facts: PersonaFacts | undefined;
  try {
    if (body) {
      const mod = await import(`@/lib/data/facts/${body.id}.json`);
      facts = mod.default as PersonaFacts;
    }
  } catch {}

  // 1) Facts
  const viaFacts = matchFactsReply(message, locale, facts);
  if (viaFacts) return viaFacts;

  // 2) Persona apenas se saudação/pergunta sobre o corpo
  const viaPersona = maybePersonaGreetingReply(message, locale, displayName, facts);
  if (viaPersona) return viaPersona;

  // 3) Sem resposta mock -> sinalizar para IA real (retornando null)
  return null as unknown as string;
}
