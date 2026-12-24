// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { StudyGroups } from '../src/components/StudyGroups';

const reply = (body: object, status = 200) => Promise.resolve(new Response(JSON.stringify(body), { status }));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('StudyGroups', () => {
  it('shows loading, then empty states', async () => {
    vi.stubGlobal('fetch', vi.fn(() => reply({ friendCode: 'abc123abc123', friends: [], groups: [] })));
    render(<StudyGroups />);
    expect(screen.getByRole('status').textContent).toContain('Loading');
    await screen.findByText('You are not in a group yet.');
    await screen.findByText('No friends yet. Share your code.');
  });
  it('shows an error and retries', async () => {
    const fetch = vi.fn(() => reply({ friendCode: 'abc123abc123', friends: [], groups: [] }));
    fetch.mockImplementationOnce(() => reply({ error: 'Down for a moment.' }, 500));
    vi.stubGlobal('fetch', fetch);
    render(<StudyGroups />);
    fireEvent.click(await screen.findByText('Retry'));
    await screen.findByText('You are not in a group yet.');
  });
  it('lists blocked learners and unblocks', async () => {
    const fetch = vi.fn((_url: string, _init?: RequestInit) => reply({ friendCode: 'abc123abc123', friends: [], groups: [], blocked: [{ id: 'u1', name: 'Ben' }] }));
    vi.stubGlobal('fetch', fetch);
    render(<StudyGroups />);
    fireEvent.click(await screen.findByText('Unblock'));
    expect(fetch.mock.calls.some(([url, init]) => url === '/api/social/blocks/u1' && init?.method === 'DELETE')).toBe(true);
  });
});
