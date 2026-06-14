'use client';

import { useState } from 'react';

export default function AdminPage() {
  const [password, setPassword] = useState('');
  const [log, setLog] = useState(null);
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
      setLog(data.log || []);
      setStorageMode(data.storageMode || '');
    } catch {
      setError('Network error.');
    }
    setLoading(false);
  }

  function downloadCsv() {
    const rows = [['email', 'accessed_at', 'ip', 'user_agent']];
    for (const e of log) {
      rows.push([e.email || '', e.at || '', e.ip || '', (e.ua || '').replace(/[\r\n,]+/g, ' ')]);
    }
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `portal-access-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (!log) {
    return (
      <div className="gate">
        <form className="gate-card" onSubmit={load}>
          <h1>Admin · Access log</h1>
          <p className="sub">Enter the admin password to see who has accessed the portal.</p>
          {error && <p className="error">{error}</p>}
          <div className="field">
            <label htmlFor="pw">Admin password</label>
            <input
              id="pw"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button className="btn" type="submit" disabled={loading}>
            {loading ? 'Loading…' : 'View access log'}
          </button>
        </form>
      </div>
    );
  }

  const unique = new Set(log.map((e) => e.email)).size;

  return (
    <main className="container">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 22 }}>Access log</h1>
          <p style={{ margin: '4px 0 0', color: 'var(--muted)', fontSize: 14 }}>
            {log.length} total visits · {unique} unique emails
          </p>
        </div>
        <button className="btn btn-ghost" onClick={downloadCsv}>
          Download CSV
        </button>
      </header>

      {storageMode === 'memory' && (
        <p className="note">
          ⚠️ Using temporary in-memory storage — entries are lost when the server restarts.
          Connect an Upstash Redis database (see README) for durable logging in production.
        </p>
      )}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Email</th>
              <th>Accessed</th>
              <th>IP</th>
            </tr>
          </thead>
          <tbody>
            {log.map((e, i) => (
              <tr key={i}>
                <td>{e.email}</td>
                <td>{e.at ? new Date(e.at).toLocaleString() : '—'}</td>
                <td>{e.ip || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
