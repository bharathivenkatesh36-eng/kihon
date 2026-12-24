// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { LearningPaths } from '../src/pages/LearningPaths';
import { authApi } from '../src/lib/authApi';

const content = { level: 'N5', tabLabel: 'N5 Beginner', title: 'From the database', topics: [] } as never;
const paths = (startedAt: string | null) => ({ paths: [{ level: 'N5' as const, content, startedAt }] });
const show = (onStartPath = vi.fn()) => render(<LearningPaths onStartPath={onStartPath} onNavigate={vi.fn()} />);

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('LearningPaths page', () => {
  it('shows loading, then API data, and starts the path', async () => {
    vi.spyOn(authApi, 'paths').mockResolvedValue(paths(null));
    const onStart = vi.fn();
    show(onStart);
    expect(screen.getByRole('status').textContent).toContain('Loading');
    await screen.findByText('From the database');
    fireEvent.click(screen.getByText('Start This Path'));
    expect(onStart).toHaveBeenCalledWith('N5');
  });
  it('shows the empty state', async () => {
    vi.spyOn(authApi, 'paths').mockResolvedValue({ paths: [] });
    show();
    await screen.findByText('No learning paths are available yet.');
  });
  it('shows an error and retries', async () => {
    vi.spyOn(authApi, 'paths').mockRejectedValueOnce(new Error()).mockResolvedValue(paths('2026-01-01'));
    show();
    fireEvent.click(await screen.findByText('Retry'));
    await screen.findByText('Continue This Path');
  });
  it('reports a failed start', async () => {
    vi.spyOn(authApi, 'paths').mockResolvedValue(paths(null));
    show(vi.fn().mockRejectedValue(new Error()));
    fireEvent.click(await screen.findByText('Start This Path'));
    expect((await screen.findByRole('alert')).textContent).toContain('Could not start');
  });
});
