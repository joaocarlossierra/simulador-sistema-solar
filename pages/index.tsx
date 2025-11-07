import * as React from 'react';
import { Menu } from '@/components/Menu';
import { LanguageModal } from '@/components/LanguageModal';

export default function HomePage() {
  const [langOpen, setLangOpen] = React.useState(false);

  return (
    <>
      <Menu onOpenLanguage={() => setLangOpen(true)} />
      <LanguageModal open={langOpen} onClose={() => setLangOpen(false)} />
    </>
  );
}


