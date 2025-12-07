import React from 'react';
import { render, screen } from '@testing-library/react';
import { InfoPanel } from '@/components/InfoPanel';
import { LanguageProvider } from '@/lib/i18n/LanguageProvider';
import { getBodyById } from '@/lib/data/bodies';

describe('InfoPanel', () => {
  it('mostra selecione corpo quando indefinido', () => {
    render(
      <LanguageProvider>
        <InfoPanel />
      </LanguageProvider>,
    );
    expect(screen.getByText(/selecione|select|seleccione/i)).toBeInTheDocument();
  });

  it('renderiza dados do corpo', () => {
    const earth = getBodyById('earth')!;
    render(
      <LanguageProvider>
        <InfoPanel body={earth} />
      </LanguageProvider>,
    );
    expect(screen.getByText(/Terra|Earth|Tierra/)).toBeInTheDocument();
  });
});
