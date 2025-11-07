import * as React from 'react';
import { Button } from '@/ui/Button';
import { bodies } from '@/lib/data/bodies';
import { useI18n } from '@/lib/i18n/LanguageProvider';

type Message = { role: 'user' | 'assistant'; text: string };

type ChatPanelProps = {
  bodyId?: string;
  onChangeBody?: (id: string) => void;
  clearSignal?: number;
  onClearAll?: () => void;
};

export function ChatPanel({ bodyId, onChangeBody, clearSignal, onClearAll }: ChatPanelProps) {
  const { t, locale } = useI18n();
  const [messages, setMessages] = React.useState<Message[]>([]);
  const [input, setInput] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  // Persistência por corpo
  React.useEffect(() => {
    if (!bodyId) return setMessages([]);
    const key = `chat:${bodyId}`;
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) setMessages(JSON.parse(raw));
      else setMessages([]);
    } catch {
      setMessages([]);
    }
  }, [bodyId]);

  React.useEffect(() => {
    if (!bodyId) return;
    const key = `chat:${bodyId}`;
    try {
      window.localStorage.setItem(key, JSON.stringify(messages));
    } catch {}
  }, [messages, bodyId]);

  // Limpeza global
  React.useEffect(() => {
    if (clearSignal === undefined) return;
    try {
      const toRemove: string[] = [];
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        if (k && k.startsWith('chat:')) toRemove.push(k);
      }
      toRemove.forEach((k) => window.localStorage.removeItem(k));
    } catch {}
    setMessages([]);
  }, [clearSignal]);

  const onSend = async () => {
    if (!input.trim() || !bodyId) return;
    const message = input.trim();
    setInput('');
    setMessages((m) => [...m, { role: 'user', text: message }, { role: 'assistant', text: '' }]);
    setLoading(true);

    // Streaming via SSE
    try {
      const params = new URLSearchParams({ bodyId, message, locale });
      const es = new EventSource(`/api/chat?${params.toString()}`);
      es.onmessage = (ev) => {
        try {
          const data = JSON.parse(ev.data);
          if (Array.isArray(data) && data[0] === 'done') {
            es.close();
            setLoading(false);
            return;
          }
          const delta: string | undefined = data?.delta;
          if (!delta) return;
          setMessages((m) => {
            const cp = m.slice();
            const last = cp[cp.length - 1];
            if (last && last.role === 'assistant') {
              last.text += delta;
            }
            return cp;
          });
        } catch {}
      };
      es.onerror = () => {
        es.close();
        setLoading(false);
      };
    } catch (e) {
      // Fallback não-stream (POST)
      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ bodyId, message, locale, history: messages }),
        });
        const data: { reply: string } = await res.json();
        setMessages((m) => {
          const cp = m.slice();
          cp[cp.length - 1] = { role: 'assistant', text: data.reply };
          return cp;
        });
      } catch {
        setMessages((m) => {
          const cp = m.slice();
          cp[cp.length - 1] = { role: 'assistant', text: 'Error: could not generate reply.' };
          return cp;
        });
      } finally {
        setLoading(false);
      }
    }
  };

  const onClear = () => {
    if (!bodyId) return;
    setMessages([]);
    try {
      window.localStorage.removeItem(`chat:${bodyId}`);
    } catch {}
  };

  return (
    <div
      className="panel"
      style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}
    >
      <div className="row" style={{ alignItems: 'center', marginBottom: 8 }}>
        <select
          value={bodyId || ''}
          onChange={(e) => onChangeBody && onChangeBody(e.target.value)}
          style={{ flex: 1, padding: 8, borderRadius: 8, background: '#0b1020', color: '#fff', border: '1px solid #333' }}
        >
          <option value="" disabled>
            {t('selectBody')}
          </option>
          {bodies.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name[locale] || Object.values(b.name)[0]}
            </option>
          ))}
        </select>
        <Button variant="secondary" onClick={onClear} disabled={!bodyId || loading}>
          {t('clear') || 'Limpar'}
        </Button>
        <Button variant="secondary" onClick={() => onClearAll && onClearAll()} disabled={loading}>
          Nova conversa
        </Button>
      </div>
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
        {loading ? (
          <div className="panel" style={{ opacity: 0.8, maxWidth: 180 }}>{t('typing') || 'digitando...'}</div>
        ) : null}
      </div>
      <div className="row">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              onSend();
            }
          }}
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
