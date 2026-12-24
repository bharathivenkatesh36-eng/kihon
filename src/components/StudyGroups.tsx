import { useCallback, useEffect, useState, type FormEvent } from 'react';

type Overview = {
  friendCode: string;
  friends: Array<{ id: string; name: string; linkId: string; status: 'friend' | 'sent' | 'received' }>;
  groups: Array<{ id: string; name: string; level: string; joined: boolean }>;
};
type Group = {
  id: string; name: string; description: string; level: string; myRole: string; myId: string;
  members: Array<{ id: string; name: string; role: string; joined: boolean }>;
};
type Message = { id: number; body: string; author: string };

async function call<T>(path: string, method = 'GET', body?: object): Promise<T> {
  const res = await fetch(`/api/social${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = res.status === 204 ? {} : await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? 'Something went wrong.');
  return data as T;
}

const box = 'border border-ink-black rounded-lg bg-pure-white p-4 flex flex-col gap-3';
const button = 'px-3 py-1.5 border border-ink-black rounded-sm font-label text-label-sm disabled:opacity-50';
const field = 'px-3 py-1.5 border border-ink-black rounded-sm bg-pure-white font-body text-body-sm';

export function StudyGroups() {
  const [data, setData] = useState<Overview | null>(null);
  const [openId, setOpenId] = useState('');
  const [group, setGroup] = useState<Group | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [level, setLevel] = useState('N5');
  const [text, setText] = useState('');

  const load = useCallback(async () => {
    setData(await call<Overview>('/me'));
    if (!openId) return setGroup(null);
    try {
      setGroup(await call<Group>(`/groups/${openId}`));
      setMessages((await call<{ messages: Message[] }>(`/groups/${openId}/messages`)).messages);
    } catch (e) {
      // Removed from the group, or it no longer exists.
      setOpenId('');
      throw e;
    }
  }, [openId]);

  const refresh = useCallback(() => load().catch((e: Error) => setError(e.message)), [load]);
  useEffect(() => {
    refresh();
    const timer = window.setInterval(refresh, 5000);
    return () => window.clearInterval(timer);
  }, [refresh]);

  const act = async (task: () => Promise<unknown>) => {
    setBusy(true);
    setError('');
    try {
      await task();
      await load();
      return true;
    } catch (e) {
      setError((e as Error).message);
      return false;
    } finally {
      setBusy(false);
    }
  };
  const submit = (task: () => Promise<unknown>, clear: () => void) => async (e: FormEvent) => {
    e.preventDefault();
    if (await act(task)) clear();
  };

  if (!data) {
    return (
      <section className={box}>
        <p role={error ? 'alert' : 'status'}>{error || 'Loading your study groups…'}</p>
        {error && <button type="button" className={button} onClick={() => { setError(''); refresh(); }}>Retry</button>}
      </section>
    );
  }

  const invitable = data.friends.filter((f) => f.status === 'friend' && !group?.members.some((m) => m.id === f.id));

  return (
    <section aria-label="Friends and study groups" className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {error && <p role="alert" className="lg:col-span-3 p-3 bg-sakura-pink rounded-sm">{error}</p>}
      <div className={box}>
        <h2 className="font-headline text-headline-md">Friends</h2>
        <p className="font-body text-body-sm">Your friend code: <code>{data.friendCode}</code></p>
        <form className="flex gap-2" onSubmit={submit(() => call('/friends', 'POST', { code }), () => setCode(''))}>
          <input aria-label="Friend code" required minLength={12} maxLength={12} value={code} onChange={(e) => setCode(e.target.value)} placeholder="Friend’s code" className={`${field} flex-1 min-w-0`} />
          <button type="submit" disabled={busy} className={button}>Add friend</button>
        </form>
        {!data.friends.length && <p className="font-body text-body-sm">No friends yet. Share your code.</p>}
        {data.friends.map((f) => (
          <div key={f.linkId} className="flex items-center justify-between gap-2 flex-wrap">
            <span>{f.name}{f.status === 'sent' && ' (request sent)'}</span>
            <span className="flex gap-2">
              {f.status === 'received' && <button type="button" disabled={busy} className={button} onClick={() => act(() => call(`/friends/${f.linkId}`, 'PATCH'))}>Accept</button>}
              <button type="button" disabled={busy} className={button} onClick={() => act(() => call(`/friends/${f.linkId}`, 'DELETE'))}>Remove</button>
            </span>
          </div>
        ))}
      </div>

      <div className={box}>
        <h2 className="font-headline text-headline-md">Study groups</h2>
        <form className="flex gap-2 flex-wrap" onSubmit={submit(() => call('/groups', 'POST', { name, level }), () => setName(''))}>
          <input aria-label="Group name" required minLength={2} maxLength={60} value={name} onChange={(e) => setName(e.target.value)} placeholder="New group name" className={`${field} flex-1 min-w-0`} />
          <select aria-label="Group level" value={level} onChange={(e) => setLevel(e.target.value)} className={field}>
            {['N5', 'N4', 'N3', 'N2', 'N1'].map((l) => <option key={l}>{l}</option>)}
          </select>
          <button type="submit" disabled={busy} className={button}>Create group</button>
        </form>
        {!data.groups.length && <p className="font-body text-body-sm">You are not in a group yet.</p>}
        {data.groups.map((g) => (
          <div key={g.id} className="flex items-center justify-between gap-2 flex-wrap">
            <span>{g.name} · {g.level}{!g.joined && ' (invitation)'}</span>
            {g.joined ? (
              <button type="button" className={button} onClick={() => { setMessages([]); setGroup(null); setOpenId(g.id); }}>Open</button>
            ) : (
              <span className="flex gap-2">
                <button type="button" disabled={busy} className={button} onClick={() => act(() => call(`/groups/${g.id}/respond`, 'POST', { accept: true }))}>Join</button>
                <button type="button" disabled={busy} className={button} onClick={() => act(() => call(`/groups/${g.id}/respond`, 'POST', { accept: false }))}>Decline</button>
              </span>
            )}
          </div>
        ))}
      </div>

      <div className={box}>
        {!group ? (
          <p className="font-body text-body-sm">{openId ? 'Opening group…' : 'Open a group to see members and chat.'}</p>
        ) : (
          <>
            <h2 className="font-headline text-headline-md">{group.name}</h2>
            {group.members.map((m) => (
              <div key={m.id} className="flex items-center justify-between gap-2 flex-wrap font-body text-body-sm">
                <span>{m.name} · {m.joined ? m.role.toLowerCase() : 'invited'}</span>
                <span className="flex gap-2">
                  {group.myRole === 'OWNER' && m.role !== 'OWNER' && m.joined && (
                    <button type="button" className={button} onClick={() => act(() => call(`/groups/${group.id}/members/${m.id}`, 'PATCH', { role: m.role === 'ADMIN' ? 'MEMBER' : 'ADMIN' }))}>
                      {m.role === 'ADMIN' ? 'Remove admin' : 'Make admin'}
                    </button>
                  )}
                  {m.role !== 'OWNER' && (m.id === group.myId || group.myRole === 'OWNER' || (group.myRole === 'ADMIN' && m.role === 'MEMBER')) && (
                    <button type="button" className={button} onClick={() => act(() => call(`/groups/${group.id}/members/${m.id}`, 'DELETE'))}>
                      {m.id === group.myId ? 'Leave' : 'Remove'}
                    </button>
                  )}
                </span>
              </div>
            ))}
            {group.myRole !== 'MEMBER' && invitable.map((f) => (
              <button key={f.id} type="button" disabled={busy} className={button} onClick={() => act(() => call(`/groups/${group.id}/invites`, 'POST', { userId: f.id }))}>Invite {f.name}</button>
            ))}
            <div role="log" className="max-h-64 overflow-y-auto border-t border-ink-black pt-2 font-body text-body-sm break-words">
              {!messages.length && <p>No messages yet.</p>}
              {messages.map((m) => <p key={m.id}><strong>{m.author}:</strong> {m.body}</p>)}
            </div>
            <form className="flex gap-2" onSubmit={submit(() => call(`/groups/${group.id}/messages`, 'POST', { body: text }), () => setText(''))}>
              <input aria-label="Message" required maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} className={`${field} flex-1 min-w-0`} />
              <button type="submit" disabled={busy} className={button}>Send</button>
            </form>
          </>
        )}
      </div>
    </section>
  );
}
