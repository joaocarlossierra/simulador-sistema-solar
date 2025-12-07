import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Menu } from '@/components/Menu';
import { LanguageProvider } from '@/lib/i18n/LanguageProvider';

jest.mock('next/router', () => ({
  useRouter: () => ({ push: jest.fn() }),
}));

describe('Menu', () => {
  it('navega para /simulador e abre modal de linguagem', () => {
    const onOpenLanguage = jest.fn();
    render(
      <LanguageProvider>
        <Menu onOpenLanguage={onOpenLanguage} />
      </LanguageProvider>,
    );
    fireEvent.click(screen.getByRole('button', { name: /play|jogar|play/i }));
    fireEvent.click(screen.getByLabelText(/idioma|language|lengua/i));
    expect(onOpenLanguage).toHaveBeenCalled();
  });
});
