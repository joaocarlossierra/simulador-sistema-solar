import * as React from 'react';
import { Button } from '@/ui/Button';
import { useRouter } from 'next/router';
import { useI18n } from '@/lib/i18n/LanguageProvider';

type MenuProps = {
  onOpenLanguage: () => void;
};

export function Menu({ onOpenLanguage }: MenuProps) {
  const router = useRouter();
  const { t } = useI18n();

  return (
    <div className="container" style={{ textAlign: 'center', marginTop: 80 }}>
      <h1 style={{ fontSize: 32, marginBottom: 24 }}>{t('title')}</h1>
      <div className="row" style={{ justifyContent: 'center' }}>
        <Button onClick={() => router.push('/simulador')} style={{ minWidth: 160 }}>
          {t('play')}
        </Button>
        <Button variant="secondary" onClick={onOpenLanguage} style={{ minWidth: 160 }}>
          {t('language')}
        </Button>
      </div>
    </div>
  );
}


