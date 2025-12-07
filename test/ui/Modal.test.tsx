import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Modal } from '@/ui/Modal';

describe('Modal', () => {
  it('não renderiza quando open=false', () => {
    const { container } = render(
      <Modal open={false} onClose={() => {}} title="X">
        Conteúdo
      </Modal>,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('renderiza quando open=true e fecha ao clicar fora', () => {
    const onClose = jest.fn();
    render(
      <Modal open={true} onClose={onClose} title="Título">
        Conteúdo
      </Modal>,
    );
    expect(screen.getByText('Título')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Título').closest('div')!.parentElement!);
    expect(onClose).toHaveBeenCalled();
  });
});
