import * as React from 'react';
import { Button } from '@/ui/Button';
import { useI18n } from '@/lib/i18n/LanguageProvider';

type Message = { role: 'user' | 'assistant'; text: string };

type ChatPanelProps = {
  bodyId?: string;
};

export function ChatPanel({ bodyId }: ChatPanelProps) {
  const { t, locale } = useI18n();
  const [messages, setMessages] = React.useState<Message[]>([]);
  const [input, setInput] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  const onSend = async () => {
    if (!input.trim() || !bodyId) return;
    const message = input.trim();
    setInput('');
    setMessages((m) => [...m, { role: 'user', text: message }]);
    setLoading(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bodyId, message, locale }),
      });
      const data: { reply: string } = await res.json();
      setMessages((m) => [...m, { role: 'assistant', text: data.reply }]);
    } catch (e) {
      setMessages((m) => [...m, { role: 'assistant', text: 'Error: could not generate reply.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="panel"
      style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}
    >
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {messages.map((m, i) => (
          <div key={i} style={{ alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
            <div
              className="panel"
              style={{
                background: m.role === 'user' ? '#1f6feb' : 'rgba(255,255,255,0.06)',
                color: '#fff',
              }}
            >
              {m.text}
            </div>
          </div>
        ))}
      </div>
      <div className="row">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t('chat')}
          style={{ flex: 1, padding: 10, borderRadius: 8, border: '1px solid #333' }}
        />
        <Button disabled={!bodyId || loading} onClick={onSend}>
          {t('send')}
        </Button>
      </div>
    </div>
  );
}
