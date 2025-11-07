import * as React from 'react';
import { Modal } from '@/ui/Modal';
import { useI18n } from '@/lib/i18n/LanguageProvider';
import type { Locale } from '@/lib/i18n/I18nTypes';
import { getLocaleFlag } from '@/lib/i18n/flags';

const options: Locale[] = ['pt-BR', 'pt-PT', 'en-US', 'en-GB', 'es-ES', 'es-MX', 'es-UY'];

type LanguageModalProps = {
  open: boolean;
  onClose: () => void;
};

export function LanguageModal({ open, onClose }: LanguageModalProps) {
  const { locale, setLocale, t } = useI18n();

  return (
    <Modal open={open} onClose={onClose} title={t('language')}>
      <div className="row" style={{ flexWrap: 'wrap' }}>
        {options.map((opt) => (
          <button
            key={opt}
            onClick={() => {
              setLocale(opt);
              onClose();
            }}
            className="panel"
            style={{
              flex: '1 1 45%',
              padding: 12,
              borderColor: opt === locale ? '#1f6feb' : 'rgba(255,255,255,0.12)',
            }}
          >
            <span style={{ fontSize: 20, marginRight: 8 }}>{getLocaleFlag(opt)}</span>
            <span style={{ opacity: 0.9 }}>{opt}</span>
          </button>
        ))}
      </div>
    </Modal>
  );
}
