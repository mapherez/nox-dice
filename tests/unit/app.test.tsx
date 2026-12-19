import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from '../../src/app/App';

describe('App scaffold', () => {
  it('renders the NoX Dice main menu', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: 'NoX Dice' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Classic' })).toBeInTheDocument();
  });

  it('opens the playable game screen', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Classic' }));
    await user.click(screen.getByRole('button', { name: 'Start Game' }));

    expect(screen.getByRole('heading', { name: 'Dice Roll' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Roll Dice' })).toBeInTheDocument();
    expect(screen.getByText('Game started.')).toBeInTheDocument();
  });
});
