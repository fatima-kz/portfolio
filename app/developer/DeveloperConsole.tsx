'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { DevIssue } from '../lib/developer/github';
import type { FactoryMode } from '../lib/developer/issue';

const MODES: { value: FactoryMode; label: string; hint: string }[] = [
  { value: 'explore', label: 'Explore', hint: 'Agent reads the code and comments a plan' },
  { value: 'implement', label: 'Implement', hint: 'Agent builds it and opens a draft PR' },
  { value: 'none', label: 'Just file it', hint: 'Issue only, no agent' },
];

// Portalled to <body>, fixed and opaque: the site's <main> is its own stacking
// context, so only from <body> does this cover the navbar, the glass layers and
// the voice button.
export default function DeveloperConsole(props: { loggedIn: boolean; repo: string }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return createPortal(
    <div className="fixed inset-0 z-[100] overflow-y-auto bg-satin text-ink">
      <Console {...props} />
    </div>,
    document.body,
  );
}

function Console({ loggedIn, repo }: { loggedIn: boolean; repo: string }) {
  const [authed, setAuthed] = useState(loggedIn);

  return (
    <div className="mx-auto flex min-h-full max-w-3xl flex-col px-5 py-8 sm:px-8">
      <header className="flex items-center justify-between border-b border-rule pb-4">
        <div>
          <p className="label">Developer</p>
          <h1 className="mt-1 text-2xl font-light tracking-tight">Software factory</h1>
        </div>
        <div className="flex items-center gap-4">
          <a className="label underline-offset-4 hover:underline" href={`https://github.com/${repo}/issues`} target="_blank" rel="noreferrer">
            Issues ↗
          </a>
          {authed && (
            <button
              className="label underline-offset-4 hover:underline"
              onClick={async () => {
                await fetch('/api/developer/session', { method: 'DELETE' });
                setAuthed(false);
              }}
            >
              Log out
            </button>
          )}
        </div>
      </header>
      {authed ? <Chat /> : <Login onDone={() => setAuthed(true)} />}
    </div>
  );
}

function Login({ onDone }: { onDone: () => void }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  return (
    <form
      className="mx-auto mt-24 w-full max-w-sm"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError('');
        const res = await fetch('/api/developer/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password }),
        });
        setBusy(false);
        if (res.ok) onDone();
        else setError(((await res.json().catch(() => ({}))) as { error?: string }).error ?? 'Could not log in.');
      }}
    >
      <label htmlFor="dev-password" className="label">Password</label>
      <input
        id="dev-password"
        type="password"
        autoComplete="current-password"
        autoFocus
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="mt-2 w-full border-b border-ink bg-transparent py-2 text-lg outline-none"
      />
      {error && <p className="mt-3 text-sm text-signal">{error}</p>}
      <button type="submit" disabled={busy || !password} className="btn btn-solid mt-6 w-full disabled:opacity-50">
        {busy ? 'Checking…' : 'Enter'}
      </button>
    </form>
  );
}

function Chat() {
  const [issues, setIssues] = useState<DevIssue[] | null>(null);
  const [message, setMessage] = useState('');
  const [mode, setMode] = useState<FactoryMode>('explore');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const bottom = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    const res = await fetch('/api/developer/issues', { cache: 'no-store' });
    const data = (await res.json().catch(() => ({}))) as { issues?: DevIssue[]; error?: string };
    if (res.ok && data.issues) setIssues(data.issues);
    else setError(data.error ?? 'Could not load issues.');
  }, []);

  useEffect(() => {
    load();
    const id = setInterval(load, 20000);
    return () => clearInterval(id);
  }, [load]);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: 'smooth' });
  }, [issues?.length]);

  const send = async () => {
    if (!message.trim() || busy) return;
    setBusy(true);
    setError('');
    const res = await fetch('/api/developer/issues', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, mode }),
    });
    const data = (await res.json().catch(() => ({}))) as { issue?: DevIssue; error?: string };
    setBusy(false);
    if (res.ok && data.issue) {
      setMessage('');
      setIssues((prev) => [data.issue!, ...(prev ?? [])]);
    } else {
      setError(data.error ?? 'Could not send.');
    }
  };

  // Oldest first, like a chat.
  const thread = [...(issues ?? [])].reverse();

  return (
    <>
      <div className="flex-1 space-y-4 py-6">
        {issues === null && !error && <p className="label text-ink-muted">Loading…</p>}
        {issues?.length === 0 && (
          <p className="text-ink-muted">
            Nothing yet. Type what you want changed. Each message becomes a GitHub issue, and the label you pick
            starts the factory.
          </p>
        )}
        {thread.map((issue) => (
          <article key={issue.number} className="ml-auto max-w-[85%] border border-rule bg-white/40 p-4">
            <p className="whitespace-pre-wrap text-[15px] leading-relaxed">
              {issue.body.replace(/\n\n---\n_Sent from the developer page\._\s*$/, '')}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-rule pt-2">
              <a href={issue.url} target="_blank" rel="noreferrer" className="label underline-offset-4 hover:underline">
                #{issue.number} ↗
              </a>
              <span className="label text-ink-muted">{issue.state}</span>
              {issue.labels.map((l) => (
                <span key={l} className="label text-ink-muted">{l}</span>
              ))}
              {issue.comments > 0 && <span className="label text-ink-muted">{issue.comments} comments</span>}
              <span className="label ml-auto text-ink-muted">{new Date(issue.createdAt).toLocaleString()}</span>
            </div>
          </article>
        ))}
        <div ref={bottom} />
      </div>

      <div className="sticky bottom-0 -mx-5 border-t border-rule bg-satin px-5 pb-5 pt-3 sm:-mx-8 sm:px-8">
        <div className="mb-2 flex flex-wrap gap-2" role="radiogroup" aria-label="What the factory does">
          {MODES.map((m) => (
            <button
              key={m.value}
              role="radio"
              aria-checked={mode === m.value}
              title={m.hint}
              onClick={() => setMode(m.value)}
              className={`btn ${mode === m.value ? 'btn-solid' : 'btn-ghost'} px-3 py-1.5 text-[11px]`}
            >
              {m.label}
            </button>
          ))}
          <span className="label self-center text-ink-muted">{MODES.find((m) => m.value === mode)?.hint}</span>
        </div>
        {error && <p className="mb-2 text-sm text-signal">{error}</p>}
        <div className="flex items-end gap-2">
          <label htmlFor="dev-message" className="sr-only">Message</label>
          <textarea
            id="dev-message"
            rows={2}
            value={message}
            placeholder="Describe a change. First line becomes the title."
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            className="max-h-48 min-h-[3rem] flex-1 resize-y border border-ink bg-white/50 p-3 text-[15px] outline-none focus:bg-white/80"
          />
          <button onClick={send} disabled={busy || !message.trim()} className="btn btn-solid h-12 disabled:opacity-50">
            {busy ? 'Sending…' : 'Send'}
          </button>
        </div>
      </div>
    </>
  );
}
