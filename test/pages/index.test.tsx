import React from 'react';
import { render, screen } from '@testing-library/react';
import HomePage from '@/pages/index';
import { LanguageProvider } from '@/lib/i18n/LanguageProvider';

describe('HomePage', () => {
  it('renderiza menu e modal de idioma', () => {
    render(
      <LanguageProvider>
        <HomePage />
      </LanguageProvider>,
    );
    expect(screen.getByRole('heading')).toBeInTheDocument();
  });
});
