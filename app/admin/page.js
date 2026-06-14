'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Ic, ICONS } from '@/components/ui';
import pipeline from '@/data/pipeline.json';

const owner = (pipeline.fund && pipeline.fund.owner) || '';

function fmt(at) {
  if (!at) return '—';
  try {
    return new Date(at).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return at;
  }
}

export default function AdminPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [rows, setRows] = useState(null);
  const [storageMode, setStorageMode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function load(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/admin/log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Something went wrong.');
        setLoading(false);
        return;
      }
      setRows(data.log || []);
      setStorageMode(data.storageMode || '');
    } catch {
      setError('Network error.');
    }
    setLoading(false);
  }

  function downloadCsv() {
    const head = ['Email', 'Timestamp', 'IP Address'];
    const body = rows.map((r) => [r.email, r.at, r.ip || '']);
    const csv = [head, ...body]
      .map((cols) => cols.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `access-log-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  if (!rows) {
    return (
      <div className="login-wrap">
        <div className="login-grain" />
        <div className="login-mark">
          <span className="glyph">
            <i />
            <i />
          </span>
          <span className="wordmark">
            <b>Admin</b> <span>Access log</span>
          </span>
        </div>
        <form className="login-card" onSubmit={load}>
          <h1>Access log</h1>
          <p className="sub">Enter the admin password to see who has accessed the portal.</p>
          {error && (
            <p style={{ color: 'var(--clay-ink)', fontSize: 13, margin: '0 0 14px' }}>{error}</p>
          )}
          <div className="field">
            <label htmlFor="pw">Admin password</label>
            <input
              id="pw"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoFocus
              required
            />
          </div>
          <button className="btn-primary" type="submit" disabled={loading}>
            {loading ? 'Loading…' : 'View access log'}
          </button>
          <div className="login-foot">
            <Ic d={ICONS.lock} w={13} />
            <span>Admin only — not visible to limited partners.</span>
          </div>
        </form>
      </div>
    );
  }

  const unique = new Set(rows.map((r) => r.email)).size;

  return (
    <div className="page admin">
      <button className="back-link" onClick={() => router.push('/')}>
        <Ic d={ICONS.back} w={14} /> Back to pipeline
      </button>
      <div className="admin-head">
        <div>
          <h2>Access log</h2>
        </div>
        <button className="btn-ghost" onClick={downloadCsv}>
          <Ic d={ICONS.download} w={15} /> Download CSV
        </button>
      </div>
      <p className="admin-sub">
        Every sign-in to the portal — {rows.length} {rows.length === 1 ? 'entry' : 'entries'} ·{' '}
        {unique} unique {unique === 1 ? 'email' : 'emails'}. Admin only; not visible to limited
        partners.
      </p>

      {storageMode === 'memory' && (
        <p
          style={{
            fontSize: 12.5,
            color: 'var(--eval-ink)',
            background: 'var(--eval-soft)',
            border: '1px solid #e6d8b6',
            borderRadius: 10,
            padding: '11px 13px',
            margin: '0 0 18px',
          }}
        >
          ⚠️ Using temporary in-memory storage — entries reset when the server restarts. Connect an
          Upstash Redis database (see README) for durable logging.
        </p>
      )}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Email</th>
              <th>Timestamp</th>
              <th>IP address</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={3} style={{ color: 'var(--ink-3)', textAlign: 'center', padding: 40 }}>
                  No sign-ins recorded yet.
                </td>
              </tr>
            ) : (
              rows.map((r, i) => (
                <tr key={i}>
                  <td className="email">
                    {r.email}
                    {owner && r.email === owner && <span className="you-tag">YOU</span>}
                  </td>
                  <td className="ts">{fmt(r.at)}</td>
                  <td className="ip">
                    <span className="ip-chip">{r.ip || '—'}</span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
