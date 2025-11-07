import { generateReply as mockGenerateReply } from '@/lib/ai/providers/MockProvider';

export type GenerateReplyParams = {
  bodyId: string;
  message: string;
  locale: string;
  history?: Array<{ role: 'user' | 'assistant'; text: string }>;
};

export async function generateReply(params: GenerateReplyParams): Promise<string> {
  // Futuro: aqui poderíamos trocar por OpenAI/Groq com base em env vars.
  return mockGenerateReply(params);
}
