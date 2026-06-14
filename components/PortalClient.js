'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Ic, Stars, Badge, ICONS, TYPES, STATUSES } from './ui';

export default function PortalClient({ deals, meta, viewer }) {
  const router = useRouter();
  const [selected, setSelected] = useState(null);
  const [query, setQuery] = useState('');
  const [typeF, setTypeF] = useState('all');
  const [statusF, setStatusF] = useState([]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return deals.filter((d) => {
      if (typeF !== 'all' && d.type !== typeF) return false;
      if (statusF.length && !statusF.includes(d.status)) return false;
      if (q) {
        const hay = [d.name, d.ticker, d.sector, d.thesis, ...(d.tags || [])]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [deals, query, typeF, statusF]);

  async function signOut() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.replace('/login');
    router.refresh();
  }

  return (
    <>
      <Header meta={meta} email={viewer} onSignOut={signOut} onAdmin={() => router.push('/admin')} />

      <div className="page dash">
        <div className="dash-head">
          <div>
            <h2>The Pipeline</h2>
            <div className="meta">
              A live view of what I'm researching, pursuing, and passing on — updated continuously.
            </div>
          </div>
        </div>

        <Stats deals={deals} />

        <Toolbar
          query={query}
          setQuery={setQuery}
          typeF={typeF}
          setTypeF={setTypeF}
          statusF={statusF}
          setStatusF={setStatusF}
        />

        <div className="grid">
          {filtered.length === 0 ? (
            <div className="empty">
              <span className="serif">No opportunities match</span>
              Try clearing a filter or search term.
            </div>
          ) : (
            filtered.map((d) => <DealCard key={d.id} deal={d} onOpen={setSelected} />)
          )}
        </div>
      </div>

      {selected && <DealModal deal={selected} onClose={() => setSelected(null)} />}
    </>
  );
}

function Header({ meta, email, onSignOut, onAdmin }) {
  return (
    <header className="hdr">
      <div className="hdr-inner">
        <div className="hdr-left">
          <span className="glyph">
            <i />
            <i />
          </span>
          <div>
            <div className="hdr-name">{meta.name}</div>
            <div className="hdr-tag">{meta.tagline}</div>
          </div>
        </div>
        <div className="hdr-right">
          <button className="lnk-btn" onClick={onAdmin} title="Admin — access log">
            <Ic d={ICONS.shield} w={14} /> Access log
          </button>
          <span className="hdr-email">
            <b>{email}</b>
          </span>
          <button className="lnk-btn" onClick={onSignOut}>
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}

function Stats({ deals }) {
  const pub = deals.filter((d) => d.type === 'public').length;
  const priv = deals.filter((d) => d.type === 'private').length;
  const evaluating = deals.filter((d) => d.status === 'evaluating').length;
  const pursuing = deals.filter((d) => d.status === 'pursuing').length;
  const cards = [
    { k: deals.length, l: 'Opportunities', accent: true },
    { k: pub, l: 'Public' },
    { k: priv, l: 'Private' },
    { k: evaluating, l: 'Evaluating now' },
    { k: pursuing, l: 'Pursuing' },
  ];
  return (
    <div className="stats">
      {cards.map((c, i) => (
        <div key={i} className={`stat${c.accent ? ' accent' : ''}`}>
          <div className="k tnum">{c.k}</div>
          <div className="l">{c.l}</div>
        </div>
      ))}
    </div>
  );
}

function Toolbar({ query, setQuery, typeF, setTypeF, statusF, setStatusF }) {
  const typeChips = [
    { key: 'all', label: 'All' },
    { key: 'public', label: 'Public', dot: 'var(--clay)' },
    { key: 'private', label: 'Private', dot: 'var(--purple-ink)' },
  ];
  const statusChips = [
    { key: 'evaluating', label: 'Evaluating', dot: 'var(--eval-ink)' },
    { key: 'pursuing', label: 'Evaluated — Pursuing', dot: 'var(--pursue-ink)' },
    { key: 'pass', label: 'Evaluated — Pass', dot: 'var(--pass-ink)' },
  ];
  const toggleStatus = (k) =>
    setStatusF(statusF.includes(k) ? statusF.filter((s) => s !== k) : [...statusF, k]);

  return (
    <div className="toolbar">
      <div className="search">
        <Ic d={ICONS.search} w={16} />
        <input
          placeholder="Search company, ticker, thesis…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <div className="chips">
        <div className="chip-group">
          {typeChips.map((c) => (
            <button
              key={c.key}
              className={`chip${typeF === c.key ? ' on' : ''}`}
              onClick={() => setTypeF(c.key)}
            >
              {c.dot && <span className="dot" style={{ background: c.dot }} />}
              {c.label}
            </button>
          ))}
        </div>
        <span className="chip-div" />
        <div className="chip-group">
          {statusChips.map((c) => (
            <button
              key={c.key}
              className={`chip${statusF.includes(c.key) ? ' on' : ''}`}
              onClick={() => toggleStatus(c.key)}
            >
              <span className="dot" style={{ background: c.dot }} />
              {c.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function DealCard({ deal, onOpen }) {
  const t = TYPES[deal.type];
  const s = STATUSES[deal.status];
  return (
    <button className="card" onClick={() => onOpen(deal)}>
      <div className="card-top">
        <div className="card-id">
          <div className="card-name">{deal.name}</div>
          <div className="card-sub">
            {deal.ticker} · {deal.sector}
          </div>
        </div>
        <div className="card-badges">
          {t && (
            <Badge cls={t.cls} dot={t.dot}>
              {t.label}
            </Badge>
          )}
          {s && (
            <Badge cls={s.cls} dot={s.dot}>
              {s.short}
            </Badge>
          )}
        </div>
      </div>
      <p className="card-thesis">{deal.thesis}</p>
      <div className="card-foot">
        {deal.conviction > 0 ? (
          <Stars value={deal.conviction} />
        ) : (
          <span style={{ fontSize: 12, color: 'var(--ink-3)' }}>Unrated</span>
        )}
        <div className="val">
          <div className="vk">{deal.valuation}</div>
          <div className="vl">{deal.valuationLabel}</div>
        </div>
      </div>
    </button>
  );
}

function DealModal({ deal, onClose }) {
  useEffect(() => {
    const h = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose]);

  if (!deal) return null;
  const t = TYPES[deal.type];
  const s = STATUSES[deal.status];
  const meta = [
    { l: deal.type === 'public' ? 'Ticker' : 'Round', v: deal.ticker },
    { l: 'Sector', v: deal.sector },
    { l: 'Geography', v: deal.geo },
    { l: 'Stage', v: deal.stage },
    { l: deal.valuationLabel, v: deal.valuation, serif: true },
    { l: 'Check size', v: deal.check, serif: true },
    {
      l: 'Conviction',
      v:
        deal.conviction > 0 ? (
          <span className="modal-stars">
            <Stars value={deal.conviction} />
          </span>
        ) : (
          'Unrated'
        ),
    },
    { l: 'Last updated', v: deal.updated },
  ];

  return (
    <div
      className="scrim"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-label={deal.name}>
        <div className="modal-head">
          <button className="modal-close" onClick={onClose} aria-label="Close">
            <Ic d={ICONS.x} w={16} />
          </button>
          <div className="modal-eyebrow">
            {t && (
              <Badge cls={t.cls} dot={t.dot}>
                {t.label}
              </Badge>
            )}
            {s && (
              <Badge cls={s.cls} dot={s.dot}>
                {s.label}
              </Badge>
            )}
          </div>
          <h3>{deal.name}</h3>
          <div className="modal-headsub">
            {deal.ticker} · {deal.sector} · {deal.geo}
          </div>
        </div>

        <div className="modal-body">
          <div className="meta-grid">
            {meta.map((m, i) => (
              <div className="meta-cell" key={i}>
                <div className="ml">{m.l}</div>
                <div className={`mv${m.serif ? ' serif' : ''}`}>{m.v}</div>
              </div>
            ))}
          </div>

          <div className="sec">
            <h4>Thesis</h4>
            <p>{deal.thesis}</p>
          </div>

          {deal.notes && deal.notes.length > 0 && (
            <div className="sec">
              <h4>Notes</h4>
              {deal.notes.map((n, i) => (
                <p className="note" key={i}>
                  {n}
                </p>
              ))}
            </div>
          )}

          {deal.tags && deal.tags.length > 0 && (
            <div className="sec">
              <h4>Tags</h4>
              <div className="tags">
                {deal.tags.map((tg, i) => (
                  <span className="tag" key={i}>
                    {tg}
                  </span>
                ))}
              </div>
            </div>
          )}

          {deal.links && deal.links.length > 0 && (
            <div className="sec" style={{ marginBottom: 0 }}>
              <h4>External links</h4>
              <div className="links">
                {deal.links.map((l, i) => (
                  <a
                    className="extlink"
                    key={i}
                    href={l.href}
                    target={l.href && l.href !== '#' ? '_blank' : undefined}
                    rel="noopener noreferrer"
                    onClick={(e) => {
                      if (l.href === '#') e.preventDefault();
                    }}
                  >
                    {l.label} <Ic d={ICONS.out} w={13} />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
