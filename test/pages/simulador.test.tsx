import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import SimuladorPage from '@/pages/simulador';
import { LanguageProvider } from '@/lib/i18n/LanguageProvider';

describe('SimuladorPage', () => {
  it('renderiza layout e botões de UI', () => {
    render(
      <LanguageProvider>
        <SimuladorPage />
      </LanguageProvider>,
    );
    // Botão de Nova conversa
    expect(screen.getByText(/Nova conversa/i)).toBeInTheDocument();
    // Botão de idioma existe (tem aria-label compatível)
    expect(screen.getByLabelText(/idioma|language|lengua/i)).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText(/idioma|language|lengua/i));
    // Ao clicar, modal deve abrir (há vários botões com códigos de locale)
    expect(
      screen.getAllByRole('button').some((b) => /en-GB|pt-BR|es-ES/.test(b.textContent || '')),
    ).toBe(true);
  });
});
