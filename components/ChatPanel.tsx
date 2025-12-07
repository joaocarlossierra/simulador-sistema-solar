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
  const eventSourceRef = React.useRef<EventSource | null>(null);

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
    if (!input.trim() || !bodyId || loading) return;

    // Fechar conexão anterior se existir
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }

    const message = input.trim();
    setInput('');
    setMessages((m) => [...m, { role: 'user', text: message }, { role: 'assistant', text: '' }]);
    setLoading(true);

    // Streaming via SSE
    try {
      const params = new URLSearchParams({ bodyId, message, locale });
      // Adicionar histórico se disponível
      if (messages.length > 0) {
        // Enviar apenas as últimas 10 mensagens para não exceder limite de URL
        const recentHistory = messages.slice(-10);
        params.append('history', encodeURIComponent(JSON.stringify(recentHistory)));
      }
      const es = new EventSource(`/api/chat?${params.toString()}`);
      eventSourceRef.current = es;

      let isDone = false;
      let messageCount = 0; // Contador para detectar reconexões
      es.onmessage = (ev) => {
        if (isDone) return;
        try {
          const data = JSON.parse(ev.data);
          if (Array.isArray(data) && data[0] === 'done') {
            isDone = true;
            es.close();
            eventSourceRef.current = null;
            setLoading(false);
            messageCount = 0;
            return;
          }
          const delta: string | undefined = data?.delta;
          if (!delta) return;

          messageCount++;

          // Se receber muitas mensagens de uma vez (possível reconexão), verificar duplicação
          if (messageCount === 1) {
            // Primeira mensagem - verificar se já temos texto (reconexão)
            setMessages((m) => {
              const cp = m.slice();
              const last = cp[cp.length - 1];
              if (last && last.role === 'assistant' && last.text.trim().length > 10) {
                // Já temos texto - pode ser reconexão, fechar e usar fallback
                if (eventSourceRef.current) {
                  eventSourceRef.current.close();
                  eventSourceRef.current = null;
                }
                isDone = true;
                setLoading(false);
                return m;
              }
              return cp;
            });
            if (isDone) return;
          }

          setMessages((m) => {
            const cp = m.slice();
            const last = cp[cp.length - 1];
            if (last && last.role === 'assistant') {
              const newText = last.text + delta;
              const newTextTrimmed = newText.trim();
              const currentText = last.text.trim();
              const deltaTrimmed = delta.trim();

              // Verificar se o texto completo está sendo repetido (primeira metade = segunda metade)
              if (newTextTrimmed.length > 30) {
                const words = newTextTrimmed.split(/\s+/);
                if (words.length > 6) {
                  const mid = Math.floor(words.length / 2);
                  const firstHalf = words
                    .slice(0, mid)
                    .join(' ')
                    .replace(/[.,!?;:]/g, '')
                    .trim();
                  const secondHalf = words
                    .slice(mid)
                    .join(' ')
                    .replace(/[.,!?;:]/g, '')
                    .trim();

                  if (firstHalf === secondHalf && firstHalf.length > 15) {
                    // Texto completo duplicado - manter apenas a primeira parte
                    const firstOriginal = words.slice(0, mid).join(' ');
                    last.text = firstOriginal + (firstOriginal.match(/[.!?]$/) ? '' : '.');
                    return cp;
                  }
                }
              }

              // Verificar duplicação de frase completa (termina com ponto, exclamação ou interrogação)
              if (deltaTrimmed.length > 20 && /[.!?]\s*$/.test(deltaTrimmed)) {
                const sentences = currentText.split(/[.!?]\s*/).filter((s) => s.trim().length > 0);
                const deltaSentence = deltaTrimmed.replace(/[.!?]\s*$/, '').trim();
                if (sentences.some((s) => s.trim() === deltaSentence)) {
                  return m;
                }
              }

              // Verificar se o delta completo já está no texto (para evitar duplicação de texto completo)
              if (deltaTrimmed.length > 15 && currentText.includes(deltaTrimmed)) {
                // Verificar se não está apenas no final (que seria normal)
                const lastIndex = currentText.lastIndexOf(deltaTrimmed);
                const isAtEnd = lastIndex === currentText.length - deltaTrimmed.length;
                if (!isAtEnd) {
                  return m;
                }
              }

              // Verificar se o texto termina com o mesmo conteúdo (para deltas pequenos)
              if (deltaTrimmed.length <= 15 && currentText.endsWith(deltaTrimmed)) {
                return m;
              }

              last.text += delta;
            }
            return cp;
          });
        } catch {}
      };
      es.onerror = () => {
        if (!isDone) {
          isDone = true;
          es.close();
          eventSourceRef.current = null;
          setLoading(false);
        }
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

  // Limpar EventSource ao desmontar ou mudar bodyId
  React.useEffect(() => {
    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
    };
  }, [bodyId]);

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
          style={{
            flex: 1,
            padding: 8,
            borderRadius: 8,
            background: '#0b1020',
            color: '#fff',
            border: '1px solid #333',
          }}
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
                background: m.role === 'user' ? '#1f6feb' : 'rgba(11, 16, 32, 0.95)',
                color: '#fff',
                padding: '12px 16px',
                borderRadius: 8,
                maxWidth: '85%',
                wordWrap: 'break-word',
              }}
            >
              {m.text}
            </div>
          </div>
        ))}
        {loading ? (
          <div
            className="panel"
            style={{
              background: 'rgba(11, 16, 32, 0.95)',
              color: '#fff',
              padding: '12px 16px',
              borderRadius: 8,
              maxWidth: 180,
              opacity: 0.8,
            }}
          >
            {t('typing') || 'digitando...'}
          </div>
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
