import * as React from 'react';
import { Menu } from '@/components/Menu';
import { LanguageModal } from '@/components/LanguageModal';

export default function HomePage() {
  const [langOpen, setLangOpen] = React.useState(false);

  const onNewConversation = React.useCallback(() => {
    try {
      const toRemove: string[] = [];
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        if (k && k.startsWith('chat:')) toRemove.push(k);
      }
      toRemove.forEach((k) => window.localStorage.removeItem(k));
    } catch {}
  }, []);

  return (
    <>
      <Menu onOpenLanguage={() => setLangOpen(true)} onNewConversation={onNewConversation} />
      <LanguageModal open={langOpen} onClose={() => setLangOpen(false)} />
    </>
  );
}
