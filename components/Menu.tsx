import * as React from 'react';
import { Button } from '@/ui/Button';
import { useRouter } from 'next/router';
import { useI18n } from '@/lib/i18n/LanguageProvider';
import { getLocaleFlag } from '@/lib/i18n/flags';

type MenuProps = {
  onOpenLanguage: () => void;
  onNewConversation?: () => void;
};

export function Menu({ onOpenLanguage, onNewConversation }: MenuProps) {
  const router = useRouter();
  const { t, locale } = useI18n();

  return (
    <div className="container" style={{ textAlign: 'center', marginTop: 80 }}>
      <h1 style={{ fontSize: 32, marginBottom: 24 }}>{t('title')}</h1>
      {/* Sem quebra de linha, os três botões somam mais que a largura de um
          celular e o de idioma ficava cortado fora da tela. */}
      <div className="row" style={{ justifyContent: 'center', flexWrap: 'wrap' }}>
        <Button onClick={() => router.push('/simulador')} style={{ minWidth: 160 }}>
          {t('play')}
        </Button>
        {onNewConversation ? (
          <Button variant="secondary" onClick={onNewConversation} style={{ minWidth: 160 }}>
            {t('newConversation')}
          </Button>
        ) : null}
        <Button
          variant="secondary"
          onClick={onOpenLanguage}
          style={{ minWidth: 56 }}
          aria-label={t('language')}
        >
          {getLocaleFlag(locale)}
        </Button>
      </div>
    </div>
  );
}
