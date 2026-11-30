import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import i18n from '@/i18n';
import { QuizModal } from '@/components/quiz/QuizModal';
import { RequestLabPanel } from '@/components/panels/RequestLabPanel';
import { useGalaxyStore } from '@/store/useGalaxyStore';
import { useQuizStore } from '@/store/useQuizStore';

function collectKeys(obj: Record<string, unknown>, prefix = ''): string[] {
  const keys: string[] = [];
  for (const [key, value] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      keys.push(...collectKeys(value as Record<string, unknown>, full));
    } else {
      keys.push(full);
    }
  }
  return keys.sort();
}

describe('Sprint C3 — i18n Parity & Accessibility', () => {
  beforeEach(() => {
    useGalaxyStore.setState({ mode: 'quiz', language: 'fr' });
    useQuizStore.setState({ status: 'idle', answers: {}, currentIndex: 0 });
  });

  it('guarantees 100% key parity between EN and FR translation dictionaries', () => {
    const enBundle = i18n.getResourceBundle('en', 'translation') as Record<string, unknown>;
    const frBundle = i18n.getResourceBundle('fr', 'translation') as Record<string, unknown>;

    const enKeys = collectKeys(enBundle);
    const frKeys = collectKeys(frBundle);

    expect(enKeys.length).toBeGreaterThan(100);
    expect(frKeys).toEqual(enKeys);
  });

  it('exposes QuizModal as an accessible dialog that closes on Escape key', () => {
    render(<QuizModal />);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAttribute('aria-labelledby', 'quiz-modal-title');

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(useGalaxyStore.getState().mode).toBe('explore');
  });

  it('announces live request execution status with aria-live="polite"', () => {
    render(<RequestLabPanel />);
    fireEvent.click(
      screen.getByRole('button', { name: /Execute X-Road Request|Exécuter la requête X-Road/i })
    );
    const statusRegion = screen.getByRole('status');
    expect(statusRegion).toHaveAttribute('aria-live', 'polite');
  });
});
