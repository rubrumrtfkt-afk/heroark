import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from '../App';

describe('HeroArk end-to-end workout execution & persistence flow', () => {
  it('starts today workout, logs a set with band & rest timer, saves to history, and persists across reload', async () => {
    const { unmount } = render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Training Command')).toBeTruthy();
    });

    // Day 1 defaults to Workout A — Planche Strength in the hero card
    expect(screen.getByRole('heading', { name: 'Planche Strength' })).toBeTruthy();

    // Start Workout A
    fireEvent.click(screen.getByRole('button', { name: /Start Workout A/i }));

    await waitFor(() => {
      expect(screen.getByText('Banded Full Planche Hold')).toBeTruthy();
    });

    // Select Yellow band (-5 kg -> 65 kg effective load)
    fireEvent.click(screen.getByRole('button', { name: /Yellow/i }));
    expect(screen.getByText(/65 kg/)).toBeTruthy();

    // Log Set #1
    fireEvent.click(screen.getByRole('button', { name: /Log Set #1/i }));

    // Rest timer appears automatically and Set #1 is listed
    await waitFor(() => {
      expect(screen.getByText('REST TIMER')).toBeTruthy();
      expect(screen.getByText('#1')).toBeTruthy();
    });

    // Finish session
    fireEvent.click(screen.getByRole('button', { name: /^Finish$/i }));
    fireEvent.click(screen.getByRole('button', { name: /Save to History/i }));

    // Dashboard now reflects Completed Today
    await waitFor(() => {
      expect(screen.getByText(/Workout A Complete/i)).toBeTruthy();
    });

    // Unmount and remount to verify persistence
    unmount();
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText(/Workout A Complete/i)).toBeTruthy();
    });

    // Navigate to Progress -> History
    fireEvent.click(screen.getByRole('button', { name: /Progress/i }));
    await waitFor(() => {
      expect(screen.getByText(/History \(1\)/i)).toBeTruthy();
    });
  });

  it('supports shifting the 8-day cycle and managing resistance bands', async () => {
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Training Command')).toBeTruthy();
    });

    // Shift cycle +1 day from Today's workout card
    fireEvent.click(screen.getByRole('button', { name: /Need Extra Rest/i }));

    await waitFor(() => {
      expect(screen.getByText(/Rest & Tendon Recovery/i)).toBeTruthy();
    });

    // Navigate to Gear & add a custom band
    fireEvent.click(screen.getByRole('button', { name: /Gear/i }));

    await waitFor(() => {
      expect(screen.getByText('Resistance Band Manager')).toBeTruthy();
    });

    const bandInput = screen.getByPlaceholderText(/Custom band \/ combo/i);
    fireEvent.change(bandInput, { target: { value: 'Red + Yellow Combo' } });
    fireEvent.click(screen.getByRole('button', { name: /^Add$/i }));

    await waitFor(() => {
      expect(screen.getByText('Red + Yellow Combo')).toBeTruthy();
    });
  });

  it('switches between English and PT-BR language modes and persists preference', async () => {
    const { unmount } = render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Training Command')).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('button', { name: 'PT-BR' }));

    await waitFor(() => {
      expect(screen.getByText('Comando de Treino')).toBeTruthy();
      expect(screen.getByRole('heading', { name: 'Força de Planche' })).toBeTruthy();
      expect(screen.getByRole('button', { name: /Iniciar Treino A/i })).toBeTruthy();
    });

    // Reload and ensure PT-BR persisted
    unmount();
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Comando de Treino')).toBeTruthy();
    });
  });
});
