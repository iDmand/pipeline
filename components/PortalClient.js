'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';

function statusClass(status = '') {
  const s = status.toLowerCase();
  if (s.includes('pursu') || s.includes('invest') || s.includes('commit')) return 'status-pursuing';
  if (s.includes('pass')) return 'status-pass';
  if (s.includes('evaluat')) return 'status-evaluating';
  return 'status-default';
}

function Conviction({ n = 0 }) {
  return <span className="conviction" title={`Conviction ${n}/5`}>{'★'.repeat(n)}{'☆'.repeat(5 - n)}</span>;
}

export default function PortalClient({ deals, meta, viewer }) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [active, setActive] = useState(null);

  const statuses = useMemo(() => {
    return ['All', ...Array.from(new Set(deals.map((d) => d.status).filter(Boolean)))];
  }, [deals]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return deals.filter((d) => {
      if (typeFilter !== 'All' && d.type !== typeFilter) return false;
      if (statusFilter !== 'All' && d.status !== statusFilter) return false;
      if (!q) return true;
      const hay = [d.name, d.ticker, d.sector, d.thesis, d.geography, (d.tags || []).join(' ')]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [deals, query, typeFilter, statusFilter]);

  const stats = useMemo(() => {
    const evaluating = deals.filter((d) => (d.status || '').toLowerCase().includes('evaluating')).length;
    const pursuing = deals.filter((d) => {
      const s = (d.status || '').toLowerCase();
      return s.includes('pursu') || s.includes('invest') || s.includes('commit');
    }).length;
    return {
      total: deals.length,
      public: deals.filter((d) => d.type === 'Public').length,
      private: deals.filter((d) => d.type === 'Private').length,
      evaluating,
      pursuing,
    };
  }, [deals]);

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.replace('/login');
    router.refresh();
  }

  return (
    <>
      <header className="header">
        <div className="header-inner">
          <div className="brand">
            <h1>{meta.fundName}</h1>
            {meta.tagline && <p>{meta.tagline}</p>}
          </div>
          <div className="header-meta">
            <span>{viewer}</span>
            <button className="btn btn-ghost" onClick={logout}>
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="container">
        <div className="stats">
          <div className="stat">
            <div className="num">{stats.total}</div>
            <div className="lbl">Opportunities</div>
          </div>
          <div className="stat">
            <div className="num">{stats.public}</div>
            <div className="lbl">Public</div>
          </div>
          <div className="stat">
            <div className="num">{stats.private}</div>
            <div className="lbl">Private</div>
          </div>
          <div className="stat">
            <div className="num">{stats.evaluating}</div>
            <div className="lbl">Evaluating now</div>
          </div>
          <div className="stat">
            <div className="num">{stats.pursuing}</div>
            <div className="lbl">Pursuing</div>
          </div>
        </div>

        <div className="toolbar">
          <input
            className="search"
            placeholder="Search by name, sector, thesis…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="chips">
            {['All', 'Public', 'Private'].map((t) => (
              <span
                key={t}
                className={`chip ${typeFilter === t ? 'active' : ''}`}
                onClick={() => setTypeFilter(t)}
              >
                {t}
              </span>
            ))}
          </div>
        </div>

        <div className="toolbar">
          <div className="chips">
            {statuses.map((s) => (
              <span
                key={s}
                className={`chip ${statusFilter === s ? 'active' : ''}`}
                onClick={() => setStatusFilter(s)}
              >
                {s}
              </span>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="empty">No opportunities match your filters.</div>
        ) : (
          <div className="grid">
            {filtered.map((d) => (
              <div key={d.id || d.name} className="card" onClick={() => setActive(d)}>
                <div className="card-top">
                  <div>
                    <p className="card-name">{d.name}</p>
                    <p className="card-sub">
                      {d.type === 'Public' && d.ticker ? `${d.ticker} · ` : ''}
                      {d.sector}
                    </p>
                  </div>
                  <div className="badges">
                    <span className={`badge type-${(d.type || '').toLowerCase()}`}>{d.type}</span>
                  </div>
                </div>
                <div className="badges">
                  <span className={`badge ${statusClass(d.status)}`}>{d.status}</span>
                </div>
                <p className="thesis">{d.thesis}</p>
                <div className="card-foot">
                  <Conviction n={d.conviction || 0} />
                  <span>{d.valuationOrCap || d.stage || ''}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {active && <DealModal deal={active} onClose={() => setActive(null)} />}
    </>
  );
}

function DealModal({ deal, onClose }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close">
          ×
        </button>
        <h2>{deal.name}</h2>
        <div className="badges">
          <span className={`badge type-${(deal.type || '').toLowerCase()}`}>{deal.type}</span>
          <span className={`badge ${statusClass(deal.status)}`}>{deal.status}</span>
        </div>

        <div className="meta-row">
          {deal.type === 'Public' && deal.ticker && (
            <div>
              <span className="k">Ticker</span>
              <span className="v">{deal.ticker}</span>
            </div>
          )}
          <div>
            <span className="k">Sector</span>
            <span className="v">{deal.sector || '—'}</span>
          </div>
          {deal.geography && (
            <div>
              <span className="k">Geography</span>
              <span className="v">{deal.geography}</span>
            </div>
          )}
          {deal.stage && (
            <div>
              <span className="k">Stage</span>
              <span className="v">{deal.stage}</span>
            </div>
          )}
          {deal.valuationOrCap && (
            <div>
              <span className="k">Valuation</span>
              <span className="v">{deal.valuationOrCap}</span>
            </div>
          )}
          {deal.checkSize && (
            <div>
              <span className="k">Check / position</span>
              <span className="v">{deal.checkSize}</span>
            </div>
          )}
          <div>
            <span className="k">Conviction</span>
            <span className="v">
              <Conviction n={deal.conviction || 0} />
            </span>
          </div>
          {deal.date && (
            <div>
              <span className="k">Last updated</span>
              <span className="v">{deal.date}</span>
            </div>
          )}
        </div>

        {deal.thesis && (
          <>
            <div className="section-label">Thesis</div>
            <p className="body">{deal.thesis}</p>
          </>
        )}

        {deal.notes && (
          <>
            <div className="section-label">Notes</div>
            <p className="body">{deal.notes}</p>
          </>
        )}

        {deal.tags && deal.tags.length > 0 && (
          <>
            <div className="section-label">Tags</div>
            <div className="taglist">
              {deal.tags.map((t) => (
                <span key={t} className="tag">
                  {t}
                </span>
              ))}
            </div>
          </>
        )}

        {deal.links && deal.links.length > 0 && (
          <>
            <div className="section-label">Links</div>
            <ul className="linklist">
              {deal.links.map((l) => (
                <li key={l.url}>
                  <a href={l.url} target="_blank" rel="noopener noreferrer">
                    {l.label || l.url} ↗
                  </a>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
