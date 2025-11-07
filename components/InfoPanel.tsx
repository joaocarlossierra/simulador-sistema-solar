import * as React from 'react';
import { useI18n } from '@/lib/i18n/LanguageProvider';
import type { Body } from '@/lib/data/bodies';

type InfoPanelProps = {
  body?: Body;
};

export function InfoPanel({ body }: InfoPanelProps) {
  const { t, formatNumber, locale } = useI18n();

  if (!body) {
    return <div className="panel">{t('selectBody')}</div>;
  }

  return (
    <div className="panel">
      <h3 style={{ marginTop: 0 }}>{body.name[locale] ?? Object.values(body.name)[0]}</h3>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr',
          gap: 8,
          overflowWrap: 'anywhere',
        }}
      >
        {typeof body.meanDistanceKm === 'number' && (
          <div>
            <div style={{ opacity: 0.75 }}>{t('info.distance')}</div>
            <div>{formatNumber(body.meanDistanceKm)}</div>
          </div>
        )}
        <div>
          <div style={{ opacity: 0.75 }}>{t('info.radius')}</div>
          <div>{formatNumber(body.radiusKm)}</div>
        </div>
        <div>
          <div style={{ opacity: 0.75 }}>{t('info.mass')}</div>
          <div>{formatNumber(body.massKg)}</div>
        </div>
      </div>
    </div>
  );
}
