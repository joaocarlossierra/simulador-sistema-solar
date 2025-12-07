import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { LanguageModal } from '@/components/LanguageModal';
import { LanguageProvider } from '@/lib/i18n/LanguageProvider';

describe('LanguageModal', () => {
  it('permite trocar o locale e fecha', () => {
    const onClose = jest.fn();
    render(
      <LanguageProvider>
        <LanguageModal open={true} onClose={onClose} />
      </LanguageProvider>,
    );
    const btn = screen.getByRole('button', { name: /en-GB/i });
    fireEvent.click(btn);
    expect(window.localStorage.getItem('locale')).toBe('en-GB');
    expect(onClose).toHaveBeenCalled();
  });
});
