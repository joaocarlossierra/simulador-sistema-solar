import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from '@/ui/Button';

describe('Button', () => {
  it('renderiza e dispara clique', () => {
    const onClick = jest.fn();
    render(<Button onClick={onClick}>OK</Button>);
    const btn = screen.getByRole('button', { name: 'OK' });
    fireEvent.click(btn);
    expect(onClick).toHaveBeenCalled();
  });

  it('usa variant secondary', () => {
    render(<Button variant="secondary" aria-label="sec" />);
    const btn = screen.getByLabelText('sec');
    expect(btn).toBeInTheDocument();
  });
});
