# Kihon: report UI, Stage B
Write each of the 5 files to its path, replacing it completely.
Do NOT save or commit this Markdown file anywhere in the repository, including public/.

===== BEGIN FILE: src/components/ReportDialog.tsx =====
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { MAX_DESCRIPTION, REPORT_REASONS, submitReport, type ReportEntity } from '../lib/reportService';

export type ReportTarget = { entityType: ReportEntity; targetId: string | number; label: string };

const button = 'px-3 py-1.5 border border-ink-black rounded-sm font-label text-label-sm disabled:opacity-50';

/** A quiet "more options" menu holding the report action. */
export function ReportMenu({ about, action, onReport }: { about: string; action: string; onReport: () => void }) {
  return (
    <details className="relative inline-block">
      <summary aria-label={`Options for ${about}`} className="list-none cursor-pointer px-2 rounded-sm">⋯</summary>
      <button
        type="button"
        className={`${button} absolute right-0 z-10 bg-pure-white whitespace-nowrap`}
        onClick={(e) => {
          e.currentTarget.closest('details')?.removeAttribute('open');
          onReport();
        }}
      >
        {action}
      </button>
    </details>
  );
}

export function ReportDialog({ target, onClose }: { target: ReportTarget; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const sending = useRef(false);
  const [reason, setReason] = useState('');
  const [description, setDescription] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');

  useEffect(() => {
    const element = dialog.current!;
    const opener = document.activeElement as HTMLElement | null;
    // showModal traps focus and closes on Escape.
    if (element.showModal) element.showModal();
    else element.setAttribute('open', '');
    return () => opener?.focus?.();
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const text = description.trim();
    if (!reason) return setError('Please choose a reason.');
    if (text.length > MAX_DESCRIPTION) return setError(`Keep the description under ${MAX_DESCRIPTION} characters.`);
    if (sending.current) return;
    sending.current = true;
    setBusy(true);
    setError('');
    try {
      const { duplicate } = await submitReport({ entityType: target.entityType, targetId: target.targetId, reason, description: text });
      setDone(duplicate ? 'You already have an open report for this. No new report was needed.' : 'Report submitted. Thank you.');
    } catch (failure) {
      setError((failure as Error).message);
    } finally {
      sending.current = false;
      setBusy(false);
    }
  };

  return (
    <dialog ref={dialog} onClose={onClose} aria-labelledby="report-title" className="m-auto w-[min(92vw,26rem)] max-h-[90vh] overflow-y-auto border border-ink-black rounded-lg bg-pure-white text-ink-black p-5 backdrop:bg-ink-black/50">
      <h2 id="report-title" className="font-headline text-headline-md break-words">Report {target.label}</h2>
      {done ? (
        <div className="flex flex-col gap-3 pt-3">
          <p role="status">{done}</p>
          <button type="button" className={button} onClick={onClose}>Close</button>
        </div>
      ) : (
        <form noValidate onSubmit={submit} className="flex flex-col gap-3 pt-3 font-body text-body-sm">
          <fieldset className="flex flex-col gap-1.5">
            <legend className="font-label text-label-md mb-1">Reason</legend>
            {REPORT_REASONS[target.entityType].map(([value, label]) => (
              <label key={value} className="flex items-center gap-2">
                <input type="radio" name="reason" value={value} checked={reason === value} onChange={() => setReason(value)} />
                {label}
              </label>
            ))}
          </fieldset>
          <label className="flex flex-col gap-1">
            Description (optional)
            <textarea rows={3} maxLength={MAX_DESCRIPTION} value={description} onChange={(e) => setDescription(e.target.value)} className="border border-ink-black rounded-sm p-2 bg-pure-white" />
            <span className="self-end">{description.length}/{MAX_DESCRIPTION}</span>
          </label>
          {error && <p role="alert" className="p-2 bg-sakura-pink rounded-sm">{error}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" className={button} onClick={onClose}>Cancel</button>
            <button type="submit" disabled={busy} className={`${button} bg-deep-indigo text-pure-white`}>{busy ? 'Submitting…' : 'Submit report'}</button>
          </div>
        </form>
      )}
    </dialog>
  );
}
===== END FILE: src/components/ReportDialog.tsx =====

===== BEGIN FILE: src/components/StudyGroups.tsx =====
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { ReportDialog, ReportMenu, type ReportTarget } from './ReportDialog';

type Overview = {
  friendCode: string;
  friends: Array<{ id: string; name: string; linkId: string; status: 'friend' | 'sent' | 'received' }>;
  blocked?: Array<{ id: string; name: string }>;
  groups: Array<{ id: string; name: string; level: string; joined: boolean }>;
};
type Group = {
  id: string; name: string; description: string; level: string; myRole: string; myId: string;
  members: Array<{ id: string; name: string; role: string; joined: boolean }>;
};
type Message = { id: number; body: string; author: string; authorId: string };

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
  const [report, setReport] = useState<ReportTarget | null>(null);
  const [openId, setOpenId] = useState(() => sessionStorage.getItem('kihon.group') ?? '');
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

  useEffect(() => sessionStorage.setItem('kihon.group', openId), [openId]);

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
      await load().catch(() => {});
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

  const block = (userId: string, who: string) => {
    if (window.confirm(`Block ${who}? This ends your friendship and hides your messages from each other.`)) act(() => call('/blocks', 'POST', { userId }));
  };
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
              <button type="button" disabled={busy} className={button} onClick={() => block(f.id, f.name)}>Block</button>
              <ReportMenu about={f.name} action="Report user" onReport={() => setReport({ entityType: 'USER', targetId: f.id, label: f.name })} />
            </span>
          </div>
        ))}
        {data.blocked?.map((b) => (
          <div key={b.id} className="flex items-center justify-between gap-2">
            <span>{b.name} (blocked)</span>
            <button type="button" disabled={busy} className={button} onClick={() => act(() => call(`/blocks/${b.id}`, 'DELETE'))}>Unblock</button>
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
            {!g.joined && <ReportMenu about={g.name} action="Report group" onReport={() => setReport({ entityType: 'GROUP', targetId: g.id, label: g.name })} />}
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
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-headline-md break-words min-w-0">{group.name}</h2>
              <ReportMenu about={group.name} action="Report group" onReport={() => setReport({ entityType: 'GROUP', targetId: group.id, label: group.name })} />
            </div>
            {group.members.map((m) => (
              <div key={m.id} className="flex items-center justify-between gap-2 flex-wrap font-body text-body-sm">
                <span>{m.name} · {m.joined ? m.role.toLowerCase() : 'invited'}</span>
                <span className="flex gap-2">
                  {group.myRole === 'OWNER' && m.role !== 'OWNER' && m.joined && (
                    <button type="button" className={button} onClick={() => act(() => call(`/groups/${group.id}/members/${m.id}`, 'PATCH', { role: m.role === 'ADMIN' ? 'MEMBER' : 'ADMIN' }))}>
                      {m.role === 'ADMIN' ? 'Remove admin' : 'Make admin'}
                    </button>
                  )}
                  {group.myRole === 'OWNER' && m.id !== group.myId && m.joined && (
                    <button type="button" disabled={busy} className={button} onClick={() => window.confirm(`Make ${m.name} the owner?`) && act(() => call(`/groups/${group.id}/owner`, 'POST', { userId: m.id }))}>Make owner</button>
                  )}
                  {m.id !== group.myId && <button type="button" disabled={busy} className={button} onClick={() => block(m.id, m.name)}>Block</button>}
                  {m.id !== group.myId && <ReportMenu about={m.name} action="Report user" onReport={() => setReport({ entityType: 'USER', targetId: m.id, label: m.name })} />}
                  {m.role !== 'OWNER' && (m.id === group.myId || group.myRole === 'OWNER' || (group.myRole === 'ADMIN' && m.role === 'MEMBER')) && (
                    <button type="button" className={button} onClick={() => act(() => call(`/groups/${group.id}/members/${m.id}`, 'DELETE'))}>
                      {m.id === group.myId ? 'Leave' : 'Remove'}
                    </button>
                  )}
                </span>
              </div>
            ))}
            {group.myRole === 'OWNER' && (
              <details key={group.id}>
                <summary className="cursor-pointer font-label text-label-sm">Edit group</summary>
                <form
                  className="flex flex-col gap-2 pt-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const values = Object.fromEntries(new FormData(e.currentTarget));
                    act(() => call(`/groups/${group.id}`, 'PATCH', values));
                  }}
                >
                  <input name="name" aria-label="Edit name" required minLength={2} maxLength={60} defaultValue={group.name} className={field} />
                  <input name="description" aria-label="Edit description" maxLength={300} defaultValue={group.description} className={field} />
                  <select name="level" aria-label="Edit level" defaultValue={group.level} className={field}>
                    {['N5', 'N4', 'N3', 'N2', 'N1'].map((l) => <option key={l}>{l}</option>)}
                  </select>
                  <button type="submit" disabled={busy} className={button}>Save changes</button>
                  <button type="button" disabled={busy} className={button} onClick={() => window.confirm(`Delete ${group.name} and all its messages?`) && act(async () => { await call(`/groups/${group.id}`, 'DELETE'); setOpenId(''); })}>Delete group</button>
                </form>
              </details>
            )}
            {group.myRole !== 'MEMBER' && invitable.map((f) => (
              <button key={f.id} type="button" disabled={busy} className={button} onClick={() => act(() => call(`/groups/${group.id}/invites`, 'POST', { userId: f.id }))}>Invite {f.name}</button>
            ))}
            <div role="log" className="max-h-64 overflow-y-auto border-t border-ink-black pt-2 font-body text-body-sm break-words">
              {!messages.length && <p>No messages yet.</p>}
              {messages.map((m) => (
                <div key={m.id} className="flex items-start justify-between gap-2 min-h-8">
                  <p className="min-w-0"><strong>{m.author}:</strong> {m.body}</p>
                  {m.authorId !== group.myId && (
                    <ReportMenu about={`message from ${m.author}`} action="Report message" onReport={() => setReport({ entityType: 'MESSAGE', targetId: m.id, label: `message from ${m.author}` })} />
                  )}
                </div>
              ))}
            </div>
            <form className="flex gap-2" onSubmit={submit(() => call(`/groups/${group.id}/messages`, 'POST', { body: text }), () => setText(''))}>
              <input aria-label="Message" required maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} className={`${field} flex-1 min-w-0`} />
              <button type="submit" disabled={busy} className={button}>Send</button>
            </form>
          </>
        )}
      </div>
      {report && <ReportDialog target={report} onClose={() => setReport(null)} />}
    </section>
  );
}
===== END FILE: src/components/StudyGroups.tsx =====

===== BEGIN FILE: src/lib/reportService.ts =====
export type ReportEntity = 'USER' | 'GROUP' | 'MESSAGE';
export const MAX_DESCRIPTION = 1000;

// Values must match the enums accepted by src/routes/reports.ts.
export const REPORT_REASONS: Record<ReportEntity, Array<[string, string]>> = {
  USER: [['HARASSMENT', 'Harassment'], ['SPAM', 'Spam'], ['IMPERSONATION', 'Impersonation'], ['INAPPROPRIATE', 'Inappropriate behaviour'], ['OTHER', 'Other']],
  GROUP: [['INAPPROPRIATE', 'Inappropriate content'], ['HARASSMENT', 'Harassment'], ['SPAM', 'Spam'], ['SUSPICIOUS', 'Suspicious activity'], ['OTHER', 'Other']],
  MESSAGE: [['HARASSMENT', 'Harassment'], ['HATE', 'Hate speech'], ['SPAM', 'Spam'], ['INAPPROPRIATE', 'Inappropriate content'], ['OTHER', 'Other']],
};

const ERRORS: Record<number, string> = {
  400: 'Please check your report and try again.',
  401: 'Your session has expired. Please sign in again.',
  404: 'This item is no longer available to report.',
  429: 'You have sent too many reports. Please try again later.',
};

export async function submitReport(report: { entityType: ReportEntity; targetId: string | number; reason: string; description: string }) {
  let response: Response;
  try {
    response = await fetch('/api/reports', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(report) });
  } catch {
    throw new Error('Network problem. Check your connection and try again.');
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || !data?.received) throw new Error(ERRORS[response.status] ?? 'The server could not save your report. Please try again.');
  return { duplicate: Boolean(data.duplicate) };
}
===== END FILE: src/lib/reportService.ts =====

===== BEGIN FILE: src/routes/social.ts =====
import { Router, type NextFunction, type Request, type Response } from 'express';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { requireAuth, requireSameOrigin } from '../auth/middleware';
import { jlptLevelSchema } from '../auth/validation';
import { prisma } from '../lib/prisma';

export const socialRouter = Router();
socialRouter.use(requireSameOrigin, requireAuth);

type Handler = (req: Request, res: Response, me: string) => Promise<unknown>;
const run = (handler: Handler) => (req: Request, res: Response, next: NextFunction) =>
  handler(req, res, res.locals.authUser.id).catch((error) =>
    error instanceof z.ZodError ? res.status(400).json({ error: 'Please check what you entered.' }) : next(error),
  );
const limit = (max: number) =>
  rateLimit({ windowMs: 60_000, limit: max, keyGenerator: (_req, res) => res.locals.authUser.id as string, message: { error: 'Too many requests. Please wait a minute.' } });
const fail = (res: Response, status: number, error: string) => res.status(status).json({ error });
// Only names are shared with other learners, never email addresses.
const named = { select: { id: true, profile: { select: { displayName: true } } } } as const;
const person = (u: { id: string; profile: { displayName: string } | null }) => ({ id: u.id, name: u.profile?.displayName ?? 'Learner' });
const pair = (x: string, y: string) => (x < y ? { aId: x, bId: y } : { aId: y, bId: x });
const id = (value: unknown) => z.string().min(1).max(40).parse(value);
const membership = (groupId: string, userId: string) =>
  prisma.groupMember.findUnique({ where: { groupId_userId: { groupId, userId } } });
/** IDs hidden from the caller: blocks in either direction. */
async function blockedIds(me: string) {
  const rows = await prisma.block.findMany({ where: { OR: [{ blockerId: me }, { blockedId: me }] } });
  return rows.map((r) => (r.blockerId === me ? r.blockedId : r.blockerId));
}
const groupInput = z.object({ name: z.string().trim().min(2).max(60), description: z.string().trim().max(300).default(''), level: jlptLevelSchema });
/** Returns the caller's joined membership. Outsiders get the same 404 as a missing group. */
async function member(req: Request, res: Response, me: string) {
  const found = await membership(id(req.params.id), me);
  if (found?.joined) return found;
  fail(res, 404, 'Group not found.');
  return null;
}

socialRouter.get('/me', run(async (_req, res, me) => {
  const [user, links, memberships, blocks] = await Promise.all([
    prisma.user.findUniqueOrThrow({ where: { id: me }, select: { friendCode: true } }),
    prisma.friendship.findMany({ where: { OR: [{ aId: me }, { bId: me }] }, include: { a: named, b: named } }),
    prisma.groupMember.findMany({ where: { userId: me }, include: { group: true } }),
    prisma.block.findMany({ where: { blockerId: me }, include: { blocked: named } }),
  ]);
  res.json({
    friendCode: user.friendCode,
    blocked: blocks.map((b) => person(b.blocked)),
    friends: links.map((l) => ({
      ...person(l.aId === me ? l.b : l.a),
      linkId: l.id,
      status: l.accepted ? 'friend' : l.requesterId === me ? 'sent' : 'received',
    })),
    groups: memberships.map((m) => ({ id: m.groupId, name: m.group.name, level: m.group.level, joined: m.joined })),
  });
}));

socialRouter.post('/friends', limit(10), run(async (req, res, me) => {
  const code = z.string().trim().toLowerCase().length(12).parse(req.body.code);
  const other = await prisma.user.findUnique({ where: { friendCode: code }, select: { id: true, status: true } });
  if (!other || other.status !== 'ACTIVE' || other.id === me || (await blockedIds(me)).includes(other.id)) return fail(res, 404, 'No learner found for that code.');
  await prisma.friendship.createMany({ data: [{ ...pair(me, other.id), requesterId: me }], skipDuplicates: true });
  res.status(201).json({});
}));

socialRouter.patch('/friends/:id', run(async (req, res, me) => {
  // Only the person who received the request can accept it.
  const { count } = await prisma.friendship.updateMany({
    where: { id: id(req.params.id), requesterId: { notIn: [me, ...(await blockedIds(me))] }, OR: [{ aId: me }, { bId: me }] },
    data: { accepted: true },
  });
  return count ? res.json({}) : fail(res, 404, 'Request not found.');
}));

socialRouter.delete('/friends/:id', run(async (req, res, me) => {
  const { count } = await prisma.friendship.deleteMany({ where: { id: id(req.params.id), OR: [{ aId: me }, { bId: me }] } });
  return count ? res.status(204).end() : fail(res, 404, 'Friend not found.');
}));

socialRouter.post('/groups', limit(5), run(async (req, res, me) => {
  const data = groupInput.parse(req.body);
  const group = await prisma.studyGroup.create({ data: { ...data, members: { create: { userId: me, role: 'OWNER', joined: true } } } });
  res.status(201).json({ id: group.id });
}));

socialRouter.get('/groups/:id', run(async (req, res, me) => {
  const mine = await member(req, res, me);
  if (!mine) return;
  const group = await prisma.studyGroup.findUniqueOrThrow({
    where: { id: mine.groupId },
    include: { members: { include: { user: named } } },
  });
  res.json({
    id: group.id, name: group.name, description: group.description, level: group.level, myRole: mine.role, myId: me,
    members: group.members.map((m) => ({ ...person(m.user), role: m.role, joined: m.joined })),
  });
}));

socialRouter.post('/groups/:id/invites', limit(20), run(async (req, res, me) => {
  const mine = await member(req, res, me);
  if (!mine) return;
  if (mine.role === 'MEMBER') return fail(res, 403, 'Only group admins can invite.');
  const userId = id(req.body.userId);
  const friend = await prisma.friendship.findFirst({ where: { ...pair(me, userId), accepted: true } });
  if (!friend || (await blockedIds(me)).includes(userId)) return fail(res, 403, 'You can only invite your friends.');
  await prisma.groupMember.createMany({ data: [{ groupId: mine.groupId, userId }], skipDuplicates: true });
  res.status(201).json({});
}));

socialRouter.post('/groups/:id/respond', run(async (req, res, me) => {
  const accept = z.boolean().parse(req.body.accept);
  const where = { groupId: id(req.params.id), userId: me, joined: false };
  const { count } = accept
    ? await prisma.groupMember.updateMany({ where, data: { joined: true } })
    : await prisma.groupMember.deleteMany({ where });
  return count ? res.json({}) : fail(res, 404, 'Invitation not found.');
}));

socialRouter.patch('/groups/:id/members/:userId', run(async (req, res, me) => {
  const mine = await member(req, res, me);
  if (!mine) return;
  if (mine.role !== 'OWNER') return fail(res, 403, 'Only the owner can change roles.');
  const role = z.enum(['ADMIN', 'MEMBER']).parse(req.body.role);
  const { count } = await prisma.groupMember.updateMany({
    where: { groupId: mine.groupId, userId: id(req.params.userId), joined: true, role: { not: 'OWNER' } },
    data: { role },
  });
  return count ? res.json({}) : fail(res, 404, 'Member not found.');
}));

socialRouter.delete('/groups/:id/members/:userId', run(async (req, res, me) => {
  const mine = await member(req, res, me);
  if (!mine) return;
  const target = await membership(mine.groupId, id(req.params.userId));
  if (!target) return fail(res, 404, 'Member not found.');
  const self = target.userId === me;
  const allowed = target.role !== 'OWNER' && (self || mine.role === 'OWNER' || (mine.role === 'ADMIN' && target.role === 'MEMBER'));
  if (!allowed) return fail(res, 403, 'You cannot remove this member.');
  await prisma.groupMember.deleteMany({ where: { groupId: mine.groupId, userId: target.userId, role: { not: 'OWNER' } } });
  res.status(204).end();
}));

socialRouter.get('/groups/:id/messages', run(async (req, res, me) => {
  const mine = await member(req, res, me);
  if (!mine) return;
  const before = z.coerce.number().int().positive().optional().parse(req.query.before);
  const rows = await prisma.groupMessage.findMany({
    where: { groupId: mine.groupId, userId: { notIn: await blockedIds(me) }, ...(before ? { id: { lt: before } } : {}) },
    orderBy: { id: 'desc' },
    take: 50,
    include: { user: named },
  });
  res.json({ messages: rows.reverse().map((m) => ({ id: m.id, body: m.body, author: person(m.user).name, authorId: m.userId, createdAt: m.createdAt })) });
}));

socialRouter.post('/groups/:id/messages', limit(30), run(async (req, res, me) => {
  const mine = await member(req, res, me);
  if (!mine) return;
  const body = z.string().trim().min(1).max(1000).parse(req.body.body);
  await prisma.groupMessage.create({ data: { groupId: mine.groupId, userId: me, body } });
  res.status(201).json({});
}));

socialRouter.post('/blocks', limit(10), run(async (req, res, me) => {
  const userId = id(req.body.userId);
  if (userId === me || !(await prisma.user.findUnique({ where: { id: userId }, select: { id: true } }))) return fail(res, 404, 'Learner not found.');
  // Ends the friendship and pending invitations. Joined groups are kept; messages are hidden both ways.
  await prisma.$transaction([
    prisma.block.createMany({ data: [{ blockerId: me, blockedId: userId }], skipDuplicates: true }),
    prisma.friendship.deleteMany({ where: pair(me, userId) }),
    prisma.groupMember.deleteMany({ where: { userId, joined: false, group: { members: { some: { userId: me, joined: true } } } } }),
    prisma.groupMember.deleteMany({ where: { userId: me, joined: false, group: { members: { some: { userId, joined: true } } } } }),
  ]);
  res.status(201).json({});
}));

socialRouter.delete('/blocks/:userId', run(async (req, res, me) => {
  await prisma.block.deleteMany({ where: { blockerId: me, blockedId: id(req.params.userId) } });
  res.status(204).end();
}));

async function owner(req: Request, res: Response, me: string) {
  const mine = await member(req, res, me);
  if (!mine || mine.role === 'OWNER') return mine;
  fail(res, 403, 'Only the owner can do this.');
  return null;
}

socialRouter.patch('/groups/:id', run(async (req, res, me) => {
  const mine = await owner(req, res, me);
  if (!mine) return;
  await prisma.studyGroup.update({ where: { id: mine.groupId }, data: groupInput.parse(req.body) });
  res.json({});
}));

socialRouter.delete('/groups/:id', run(async (req, res, me) => {
  const mine = await owner(req, res, me);
  if (!mine) return;
  // Memberships and messages cascade.
  await prisma.studyGroup.deleteMany({ where: { id: mine.groupId, members: { some: { userId: me, role: 'OWNER' } } } });
  res.status(204).end();
}));

socialRouter.post('/groups/:id/owner', run(async (req, res, me) => {
  const mine = await owner(req, res, me);
  if (!mine) return;
  const userId = id(req.body.userId);
  if (userId === me) return fail(res, 400, 'You already own this group.');
  const moved = await prisma
    .$transaction(async (tx) => {
      const from = await tx.groupMember.updateMany({ where: { groupId: mine.groupId, userId: me, role: 'OWNER' }, data: { role: 'ADMIN' } });
      const to = await tx.groupMember.updateMany({ where: { groupId: mine.groupId, userId, joined: true }, data: { role: 'OWNER' } });
      if (!from.count || !to.count) throw new Error('transfer-rejected');
      return true;
    })
    .catch((error) => {
      if (error.message === 'transfer-rejected') return false;
      throw error;
    });
  return moved ? res.json({}) : fail(res, 409, 'Ownership could not be transferred to that member.');
}));
===== END FILE: src/routes/social.ts =====

===== BEGIN FILE: tests/ReportDialog.test.tsx =====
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
===== END FILE: tests/ReportDialog.test.tsx =====
