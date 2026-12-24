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
