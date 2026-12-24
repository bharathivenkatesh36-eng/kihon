// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ReportDialog } from '../src/components/ReportDialog';
import { StudyGroups } from '../src/components/StudyGroups';

const reply = (body: object, status = 200) => Promise.resolve(new Response(JSON.stringify(body), { status }));
const ok = () => reply({ received: true, duplicate: false }, 201);
const stub = (impl: (url: string, init?: RequestInit) => Promise<Response>) => {
  const fetch = vi.fn(impl);
  vi.stubGlobal('fetch', fetch);
  return fetch;
};
const open = (entityType: 'USER' | 'GROUP' | 'MESSAGE' = 'USER', targetId: string | number = 'u1') =>
  render(<ReportDialog target={{ entityType, targetId, label: 'Ben' }} onClose={vi.fn()} />);
const send = () => fireEvent.click(screen.getByText('Submit report'));
const describeText = (value: string) => fireEvent.change(screen.getByRole('textbox'), { target: { value } });

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  sessionStorage.clear();
});

describe('ReportDialog', () => {
  it.each([
    ['USER', 'u1', 'Impersonation', 'IMPERSONATION'],
    ['GROUP', 'g1', 'Suspicious activity', 'SUSPICIOUS'],
    ['MESSAGE', 123, 'Hate speech', 'HATE'],
  ] as const)('sends the %s payload with the backend enum', async (entityType, targetId, label, reason) => {
    const fetch = stub(ok);
    open(entityType, targetId);
    fireEvent.click(screen.getByLabelText(label));
    send();
    await screen.findByText('Report submitted. Thank you.');
    expect(JSON.parse(fetch.mock.calls[0][1]!.body as string)).toEqual({ entityType, targetId, reason, description: '' });
  });

  it('requires a reason, rejects long text and trims', async () => {
    const fetch = stub(ok);
    open();
    send();
    screen.getByText('Please choose a reason.');
    fireEvent.click(screen.getByLabelText('Spam'));
    describeText('x'.repeat(1001));
    send();
    screen.getByText('Keep the description under 1000 characters.');
    expect(fetch).not.toHaveBeenCalled();
    describeText('  hello  ');
    send();
    await screen.findByRole('status');
    expect(JSON.parse(fetch.mock.calls[0][1]!.body as string).description).toBe('hello');
  });

  it('shows loading and sends only once', () => {
    const fetch = stub(() => new Promise<Response>(() => {}));
    open();
    fireEvent.click(screen.getByLabelText('Spam'));
    send();
    const busy = screen.getByText('Submitting…') as HTMLButtonElement;
    expect(busy.disabled).toBe(true);
    fireEvent.submit(busy.closest('form')!);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('explains a duplicate', async () => {
    stub(() => reply({ received: true, duplicate: true }));
    open();
    fireEvent.click(screen.getByLabelText('Spam'));
    send();
    await screen.findByText(/already have an open report/);
  });

  it.each([
    [400, /check your report/],
    [401, /session has expired/],
    [404, /no longer available/],
    [429, /too many reports/],
    [500, /could not save/],
  ])('handles HTTP %i without claiming success', async (status, message) => {
    stub(() => reply({ error: 'x' }, status));
    open();
    fireEvent.click(screen.getByLabelText('Spam'));
    send();
    expect((await screen.findByRole('alert')).textContent).toMatch(message);
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('handles a network failure', async () => {
    stub(() => Promise.reject(new TypeError()));
    open();
    fireEvent.click(screen.getByLabelText('Spam'));
    send();
    expect((await screen.findByRole('alert')).textContent).toMatch(/Network problem/);
  });
});

describe('report actions in study groups', () => {
  it('offers them for others only and opens each dialog', async () => {
    sessionStorage.setItem('kihon.group', 'g1');
    stub((url) => {
      if (url.endsWith('/me')) return reply({ friendCode: 'abc123abc123', friends: [], groups: [] });
      if (url.endsWith('/messages'))
        return reply({ messages: [{ id: 1, body: 'mine', author: 'Aki', authorId: 'me' }, { id: 2, body: 'theirs', author: 'Ben', authorId: 'b' }] });
      return reply({ id: 'g1', name: 'Circle', description: '', level: 'N5', myRole: 'MEMBER', myId: 'me', members: [{ id: 'me', name: 'Aki', role: 'MEMBER', joined: true }, { id: 'b', name: 'Ben', role: 'OWNER', joined: true }] });
    });
    render(<StudyGroups />);
    await screen.findByLabelText('Options for message from Ben');
    expect(screen.queryByLabelText('Options for message from Aki')).toBeNull();
    expect(screen.queryByLabelText('Options for Aki')).toBeNull();
    for (const [action, title] of [['Report user', 'Report Ben'], ['Report group', 'Report Circle'], ['Report message', 'Report message from Ben']]) {
      fireEvent.click(screen.getByText(action));
      screen.getByRole('heading', { name: title });
      fireEvent.click(screen.getByText('Cancel'));
    }
  });
});
