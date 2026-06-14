'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Ic, ICONS } from '@/components/ui';
import pipeline from '@/data/pipeline.json';

const fund = pipeline.fund || { name: 'Investment Pipeline' };

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: pw }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Something went wrong.');
        setLoading(false);
        return;
      }
      router.replace('/');
      router.refresh();
    } catch {
      setError('Network error. Please try again.');
      setLoading(false);
    }
  }

  const [first, ...rest] = fund.name.split(' ');

  return (
    <div className="login-wrap">
      <div className="login-grain" />
      <div className="login-mark">
        <span className="glyph">
          <i />
          <i />
        </span>
        <span className="wordmark">
          <b>{first}</b> {rest.length > 0 && <span>{rest.join(' ')}</span>}
        </span>
      </div>

      <form className="login-card" onSubmit={submit}>
        <h1>Investment Pipeline</h1>
        <p className="sub">
          Private access — enter your email and the password I shared with you.
        </p>

        {error && (
          <p style={{ color: 'var(--clay-ink)', fontSize: 13, margin: '0 0 14px' }}>{error}</p>
        )}

        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@yourfirm.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoFocus
            required
          />
        </div>
        <div className="field">
          <label htmlFor="pw">Password</label>
          <input
            id="pw"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••••"
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            required
          />
        </div>

        <button className="btn-primary" type="submit" disabled={loading}>
          {loading ? 'Entering…' : 'Enter portal'}
        </button>

        <div className="login-foot">
          <Ic d={ICONS.lock} w={13} />
          <span>Access is logged. Please don't forward this link.</span>
        </div>
      </form>

      <p className="login-legal">
        {fund.name} · For prospective limited partners only. Figures are approximate and drawn from
        public reporting. This is not investment advice, nor an offer to sell or a solicitation of
        any security.
      </p>
    </div>
  );
}
