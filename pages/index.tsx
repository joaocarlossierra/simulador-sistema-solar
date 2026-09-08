import * as React from 'react';
import { Menu } from '@/components/Menu';
import { LanguageModal } from '@/components/LanguageModal';
import { Seo } from '@/components/Seo';
import RedeSites from '@/components/RedeSites';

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
      <Seo
        titulo="Simulador do Sistema Solar — planetas em escala"
        descricao="Simulador interativo do Sistema Solar: percorra os planetas, veja dados de cada um e converse sobre astronomia. Funciona no navegador, de graça."
        caminho="/"
      />
      {/* O `body` do app é overflow:hidden por causa do simulador em tela cheia;
          a home precisa rolar para alcançar a rede de sites no rodapé. */}
      <div style={{ height: '100%', overflowY: 'auto' }}>
        <Menu onOpenLanguage={() => setLangOpen(true)} onNewConversation={onNewConversation} />
        <LanguageModal open={langOpen} onClose={() => setLangOpen(false)} />
        <RedeSites />
      </div>
    </>
  );
}
