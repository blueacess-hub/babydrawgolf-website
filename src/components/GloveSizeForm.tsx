'use client';

import { useState, type FormEvent } from 'react';

type Size = { value: string; label: string; hand: string };
type Saved = { firstName: string; size: string; isOther: boolean };

const OTHER = 'other';
const CONTACT = 'info@babydrawgolf.net';

const errorText: Record<string, string> = {
  name: 'Please enter your name.',
  size: 'Please pick a size.',
  other: 'Please tell us which size you need.',
  not_member: `This link isn't working. Please open the link from your email, or write to ${CONTACT}.`,
  save_failed: `We couldn't save that. Please try again in a minute. If it keeps happening, email your size to ${CONTACT}.`,
};

const optionClass =
  'flex cursor-pointer items-center gap-3 rounded-btn border border-line bg-carbon-1 px-4 py-3.5 transition-colors hover:border-[rgba(69,240,166,.45)] has-[:checked]:border-trace has-[:checked]:bg-[rgba(69,240,166,.08)]';
const inputClass =
  'mt-2 w-full rounded-btn border border-line bg-carbon-1 px-4 py-3 text-base text-ink placeholder:text-ink-mute focus:border-trace focus:outline-none';

export default function GloveSizeForm({
  code,
  sizes,
  pickup,
  chooseBy,
}: {
  code: string;
  sizes: Size[];
  pickup: string;
  chooseBy: string;
}) {
  const [name, setName] = useState('');
  const [size, setSize] = useState('');
  const [other, setOther] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState<Saved | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const problem = !name.trim() ? 'name' : !size ? 'size' : size === OTHER && !other.trim() ? 'other' : '';
    if (problem) {
      setError(errorText[problem]);
      return;
    }
    setSaving(true);
    setError('');
    try {
      const response = await fetch('/api/gloves', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, name, size, other }),
      });
      const result = await response.json().catch(() => ({}));
      if (response.ok && result.ok) {
        const label = size === OTHER ? other.trim() : sizes.find((s) => s.value === size)?.value || size;
        setSaved({ firstName: name.trim().split(' ')[0], size: label, isOther: size === OTHER });
      } else {
        setError(errorText[result.error] || errorText.save_failed);
      }
    } catch {
      setError(errorText.save_failed);
    } finally {
      setSaving(false);
    }
  }

  if (saved) {
    return (
      <section aria-live="polite" className="rounded-card border border-[rgba(69,240,166,.45)] bg-carbon-2 p-6 shadow-[var(--shadow-card)] md:p-8">
        <h2 className="text-3xl md:text-4xl">Got it, {saved.firstName}!</h2>
        <p className="mt-4 text-base leading-relaxed text-ink-body">
          You picked <strong className="text-ink">{saved.size}</strong>.{' '}
          {saved.isOther
            ? 'Ben will buy one in this size for you and leave it at the studio.'
            : `Your glove will be at the studio on ${pickup}. Pick it up next time you're in.`}
        </p>
        <p className="mt-3 text-base text-ink-body">Merry Christmas!</p>
        <button
          type="button"
          onClick={() => setSaved(null)}
          className="mt-6 rounded-btn border border-[rgba(69,240,166,.55)] px-6 py-3 font-data text-[12px] font-bold uppercase tracking-[.08em] text-trace-soft transition-colors hover:bg-[rgba(69,240,166,.1)]"
        >
          Change my answer
        </button>
      </section>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="rounded-card border border-line bg-carbon-2 p-5 shadow-[var(--shadow-card)] md:p-8">
      <label className="block">
        <span className="font-data text-[11px] font-medium uppercase tracking-[.14em] text-trace-soft">Your name</span>
        <input
          type="text"
          name="name"
          autoComplete="name"
          maxLength={80}
          value={name}
          onChange={(event) => setName(event.target.value)}
          className={inputClass}
        />
      </label>

      <fieldset className="mt-7">
        <legend className="font-data text-[11px] font-medium uppercase tracking-[.14em] text-trace-soft">Glove size</legend>
        <p className="mt-2 text-sm text-ink-mute">Right-handed golfers wear the glove on the left hand.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {sizes.map((option) => (
            <label key={option.value} className={optionClass}>
              <input
                type="radio"
                name="size"
                value={option.value}
                checked={size === option.value}
                onChange={() => setSize(option.value)}
                className="h-4 w-4 shrink-0 accent-[#45F0A6]"
              />
              <span>
                <span className="block font-semibold text-ink">{option.label}</span>
                <span className="block text-sm text-ink-mute">{option.hand}</span>
              </span>
            </label>
          ))}
          <label className={optionClass}>
            <input
              type="radio"
              name="size"
              value={OTHER}
              checked={size === OTHER}
              onChange={() => setSize(OTHER)}
              className="h-4 w-4 shrink-0 accent-[#45F0A6]"
            />
            <span>
              <span className="block font-semibold text-ink">Other size</span>
              <span className="block text-sm text-ink-mute">Women&apos;s, right hand, or another size</span>
            </span>
          </label>
        </div>
        {size === OTHER && (
          <label className="mt-4 block">
            <span className="text-sm text-ink-body">Which size do you need? Ben will buy one for you.</span>
            <input
              type="text"
              name="other"
              maxLength={80}
              placeholder="e.g. Women's M, left hand"
              value={other}
              onChange={(event) => setOther(event.target.value)}
              className={inputClass}
              autoFocus
            />
          </label>
        )}
      </fieldset>

      {error && (
        <p role="alert" className="mt-6 rounded-btn border border-[rgba(255,92,92,.45)] bg-[rgba(255,92,92,.08)] px-4 py-3 text-sm text-ink">
          {error}
        </p>
      )}

      <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
        <button
          type="submit"
          disabled={saving}
          className="rounded-btn bg-trace px-8 py-4 font-data text-[13px] font-bold uppercase tracking-[.08em] text-carbon-0 transition-all hover:bg-trace-hover hover:shadow-[var(--glow-cta)] disabled:cursor-wait disabled:opacity-70"
        >
          {saving ? 'Saving…' : 'Save my size'}
        </button>
        <p className="text-sm text-ink-mute">Please choose by {chooseBy}.</p>
      </div>
      <p className="mt-4 text-sm text-ink-mute">Changed your mind? Send a new answer. We&apos;ll use the latest one.</p>
    </form>
  );
}
