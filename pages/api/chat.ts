import type { NextApiRequest, NextApiResponse } from 'next';
import { generateReply } from '@/lib/ai/AiProvider';
import { getBodyById } from '@/lib/data/bodies';
import { matchFactsReply, maybePersonaGreetingReply } from '@/lib/ai/prompt';
import { streamOpenAI } from '@/lib/ai/providers/OpenAIProvider';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // SSE via GET
  if (req.method === 'GET') {
    const { bodyId, message, locale, history } = req.query as {
      bodyId?: string;
      message?: string;
      locale?: string;
      history?: string;
    };
    if (!bodyId || !message || !locale) {
      res.status(400).end('Missing params');
      return;
    }

    let parsedHistory: Array<{ role: 'user' | 'assistant'; text: string }> | undefined;
    if (history) {
      try {
        parsedHistory = JSON.parse(decodeURIComponent(history));
      } catch {
        parsedHistory = undefined;
      }
    }
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    });

    const send = (chunk: string) => {
      res.write(`data: ${JSON.stringify({ delta: chunk })}\n\n`);
    };

    try {
      const body = getBodyById(bodyId);
      // Tentar facts/persona primeiro (sem repetição de persona)
      let sent = false;
      const facts = matchFactsReply(
        message,
        locale,
        body ? (await import(`@/lib/data/facts/${body.id}.json`)).default : undefined,
      );
      if (facts) {
        for (const part of facts.split(' ')) {
          send(part + ' ');
          // pequeno atraso para simular stream
        }
        sent = true;
      } else if (body) {
        const persona = maybePersonaGreetingReply(
          message,
          locale,
          Object.values(body.name)[0],
          (await import(`@/lib/data/facts/${body.id}.json`)).default,
        );
        if (persona) {
          for (const part of persona.split(' ')) send(part + ' ');
          sent = true;
        }
      }

      if (!sent) {
        // Carregar facts para contexto
        let factsData: any = undefined;
        if (body) {
          try {
            factsData = (await import(`@/lib/data/facts/${body.id}.json`)).default;
          } catch {
            factsData = undefined;
          }
        }

        await streamOpenAI(
          message,
          locale,
          body ? Object.values(body.name)[0] : 'body',
          parsedHistory,
          body,
          factsData,
          send,
        );
      }
      res.write('data: ["done"]\n\n');
      res.end();
    } catch (e) {
      res.write(`data: ${JSON.stringify({ error: 'stream-error' })}\n\n`);
      res.end();
    }
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { bodyId, message, locale, history } = req.body as {
      bodyId?: string;
      message?: string;
      locale?: string;
      history?: Array<{ role: 'user' | 'assistant'; text: string }>;
    };
    if (!bodyId || !message || !locale) {
      return res.status(400).json({ error: 'Missing bodyId, message or locale' });
    }
    const reply = await generateReply({ bodyId, message, locale, history });
    return res.status(200).json({ reply });
  } catch (e) {
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}
