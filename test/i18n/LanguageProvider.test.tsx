import React from 'react';
import { render, screen } from '@testing-library/react';
import { LanguageProvider, useI18n } from '@/lib/i18n/LanguageProvider';

function Consumer() {
  const { t, locale, setLocale } = useI18n();
  React.useEffect(() => {
    setLocale('en-GB');
  }, [setLocale]);
  return (
    <>
      <div>loc:{locale}</div>
      <div>title:{t('title')}</div>
    </>
  );
}

describe('LanguageProvider', () => {
  it('define locale padrão e permite trocar', () => {
    render(
      <LanguageProvider>
        <Consumer />
      </LanguageProvider>,
    );
    expect(screen.getByText(/^loc:/)).toHaveTextContent('en-GB');
    expect(screen.getByText(/^title:/).textContent).not.toBe('title');
    expect(window.localStorage.getItem('locale')).toBe('en-GB');
  });
});
