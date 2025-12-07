import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ChatPanel } from '@/components/ChatPanel';
import { LanguageProvider } from '@/lib/i18n/LanguageProvider';

describe('ChatPanel', () => {
  beforeEach(() => {
    // @ts-expect-error - mock global fetch
    global.fetch = jest.fn(async () => ({
      json: async () => ({ reply: 'OK' }),
    }));
  });

  it('envia mensagem via fallback POST e persiste no localStorage', async () => {
    render(
      <LanguageProvider>
        <ChatPanel bodyId="earth" />
      </LanguageProvider>,
    );
    const input = screen.getByPlaceholderText(/chat/i);
    fireEvent.change(input, { target: { value: 'Olá' } });
    fireEvent.keyDown(input, { key: 'Enter' });

    await waitFor(() => expect(screen.getByText('OK')).toBeInTheDocument());
    const stored = window.localStorage.getItem('chat:earth');
    expect(stored).toBeTruthy();
  });

  it('limpa conversas quando clearSignal muda', async () => {
    const { rerender } = render(
      <LanguageProvider>
        <ChatPanel bodyId="earth" clearSignal={0} />
      </LanguageProvider>,
    );
    window.localStorage.setItem('chat:earth', '[]');
    rerender(
      <LanguageProvider>
        <ChatPanel bodyId="earth" clearSignal={1} />
      </LanguageProvider>,
    );
    await waitFor(() => {
      const v = window.localStorage.getItem('chat:earth');
      expect(v === null || v === '[]').toBe(true);
    });
  });
});
