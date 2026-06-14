'use client';

// Stroke-icon path data (pipe-separated for multi-path glyphs).
export const ICONS = {
  search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3',
  x: 'M18 6 6 18M6 6l12 12',
  lock: 'M5 11h14v9H5zM8 11V8a4 4 0 0 1 8 0v3',
  out: 'M14 3h7v7M21 3l-9 9M19 14v6H4V5h6',
  download: 'M12 3v12M7 11l5 5 5-5M5 21h14',
  back: 'M15 18l-6-6 6-6',
  shield: 'M12 3l7 3v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z',
};

export function Ic({ d, w = 16 }) {
  return (
    <svg
      width={w}
      height={w}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {d.split('|').map((p, i) => (
        <path key={i} d={p} />
      ))}
    </svg>
  );
}

export function Stars({ value = 0 }) {
  return (
    <span className="stars" aria-label={`Conviction ${value} of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n <= value ? 'f' : 'e'}>
          ★
        </span>
      ))}
    </span>
  );
}

export function Badge({ cls, dot, children }) {
  return (
    <span className={`badge ${cls}`}>
      {dot && <span className="bd" style={{ background: dot }} />}
      {children}
    </span>
  );
}

export const TYPES = {
  public: { label: 'Public', cls: 'b-public', dot: 'var(--clay)' },
  private: { label: 'Private', cls: 'b-private', dot: 'var(--purple-ink)' },
};

export const STATUSES = {
  evaluating: { label: 'Evaluating', short: 'Evaluating', cls: 'b-eval', dot: 'var(--eval-ink)' },
  pursuing: { label: 'Evaluated — Pursuing', short: 'Pursuing', cls: 'b-pursue', dot: 'var(--pursue-ink)' },
  pass: { label: 'Evaluated — Pass', short: 'Pass', cls: 'b-pass', dot: 'var(--pass-ink)' },
};
