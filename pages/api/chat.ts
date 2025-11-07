import type { NextApiRequest, NextApiResponse } from 'next';
import { generateReply } from '@/lib/ai/AiProvider';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { bodyId, message, locale } = req.body as {
      bodyId?: string;
      message?: string;
      locale?: string;
    };
    if (!bodyId || !message || !locale) {
      return res.status(400).json({ error: 'Missing bodyId, message or locale' });
    }
    const reply = await generateReply({ bodyId, message, locale });
    return res.status(200).json({ reply });
  } catch (e) {
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}


