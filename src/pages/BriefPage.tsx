import { useEffect, useState } from 'react';
import { Download, Lock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiFetch, ApiAuthError } from '../lib/api';

interface BriefData {
  asOf: string;
  announcements: {
    id: string;
    isin: string;
    stockName: string;
    symbol: string;
    subgroup: string;
    filedLabel: string;
    filedTime: string;
    category: string;
    badge: string;
    aiSummary: string;
    changePct: number;
  }[];
  resultsFiled: { isin: string; slug: string; name: string; symbol: string; quarter: string; revGrowth: string; patGrowth: string; filedAt: string; changePct: number }[];
  dueToday: { isin: string; slug: string; name: string; symbol: string; expected: string; rs: number }[];
  freshBreakouts: { isin: string; slug: string; name: string; symbol: string; price: number; pivot: number; changePct: number }[];
}

const CATEGORIES = ['All', 'Order Wins', 'New Capacity', 'Deals', 'Shareholding & Ratings'];
const WINDOWS = [
  ['all', 'Last 7 days'],
  ['after', 'Since Thu 3:30 pm'],
  ['session', 'Thu 9:15 am – 3:30 pm'],
  ['prev_night', 'Wed 3:30 pm – Thu 9:15 am'],
];

export function BriefPage() {
  const { user, openAuthModal, openStockDrawer, stocks } = useApp();
  const [tab, setTab] = useState<'announcements' | 'results' | 'due' | 'fresh'>('announcements');
  const [win, setWin] = useState('all');
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [data, setData] = useState<BriefData | null>(null);

  useEffect(() => {
    apiFetch<BriefData>('/api/brief', {
      method: 'POST',
      body: JSON.stringify({ tab, window: win, category, query }),
    })
      .then(setData)
      .catch((err) => {
        if (err instanceof ApiAuthError) {
          openAuthModal('signup', 'Sign up free to view the Fresh breakouts brief.');
          setTab('announcements');
        }
      });
  }, [tab, win, category, query, user]);

  return (
    <div className="bp-page">
      <div className="bp-page-hd">
        <div>
          <h1 className="bp-page-h1">Market brief</h1>
          <div style={{ fontSize: 13, color: 'var(--muted)' }}>
            Prices as of Thu 26 Nov close · announcements as of 10:54 pm
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <input
            className="bp-input"
            placeholder="Find a stock"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button
            type="button"
            className="bp-btn"
            onClick={() => openAuthModal('signup', 'Sign up free to download brief CSVs.')}
          >
            <Download size={14} /> Download
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, borderBottom: '1px solid var(--border)', marginBottom: 18 }}>
        {(
          [
            ['announcements', `Important announcements ${data?.announcements.length ?? ''}`],
            ['results', `Results filed ${data?.resultsFiled.length ?? ''}`],
            ['due', `Results due today ${data?.dueToday.length ?? ''}`],
            ['fresh', 'Fresh breakouts'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              if (id === 'fresh' && !user) {
                openAuthModal('signup', 'Sign up free to view Fresh breakouts in Market brief.');
                return;
              }
              setTab(id);
            }}
            style={{
              border: 'none',
              background: 'transparent',
              padding: '10px 2px',
              fontSize: 14,
              fontWeight: tab === id ? 700 : 500,
              color: tab === id ? 'var(--ink)' : 'var(--muted)',
              borderBottom: tab === id ? '2px solid var(--accent)' : '2px solid transparent',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            {label}
            {id === 'fresh' && !user && <Lock size={12} />}
          </button>
        ))}
      </div>

      <div className="bp-brief-grid">
        <div>
          {tab === 'announcements' && (
            <>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                {WINDOWS.map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    className={`bp-pill ${win === id ? 'active' : ''}`}
                    onClick={() => setWin(id)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`bp-pill ${category === cat ? 'active' : ''}`}
                    onClick={() => setCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="bp-card bp-table-wrap">
                <table className="bp-table">
                  <thead>
                    <tr>
                      <th>Stock</th>
                      <th>Filed</th>
                      <th>Announcement</th>
                      <th>1d</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(data?.announcements || []).map((a) => {
                      const matched = stocks.find((s) => s.isin === a.isin);
                      return (
                        <tr
                          key={a.id}
                          style={{ cursor: 'pointer' }}
                          onClick={() => openStockDrawer(matched?.slug || a.isin)}
                        >
                          <td style={{ minWidth: 190 }}>
                            <strong>{a.stockName}</strong>
                            <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>
                              {a.symbol} · {a.subgroup}
                            </div>
                          </td>
                          <td style={{ whiteSpace: 'nowrap', fontSize: 12.5, color: 'var(--muted)' }}>
                            <div>{a.filedLabel}</div>
                            <div>{a.filedTime}</div>
                          </td>
                          <td style={{ maxWidth: 520, fontSize: 13.5, lineHeight: 1.5 }}>
                            <span className="bp-pill" style={{ padding: '2px 8px', fontSize: 11, marginRight: 6 }}>
                              {a.badge}
                            </span>
                            <span className="bp-pill blue" style={{ padding: '2px 6px', fontSize: 10.5, marginRight: 6 }}>
                              AI
                            </span>
                            {a.aiSummary}
                          </td>
                          <td
                            className="tnum"
                            style={{
                              fontWeight: 600,
                              color: a.changePct >= 0 ? 'var(--green)' : 'var(--red)',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {a.changePct >= 0 ? '+' : ''}
                            {a.changePct}%
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {tab === 'results' && (
            <div className="bp-card bp-table-wrap">
              <table className="bp-table tnum">
                <thead>
                  <tr>
                    <th>Stock</th>
                    <th>Quarter</th>
                    <th>Revenue YoY</th>
                    <th>PAT YoY</th>
                    <th>Filed</th>
                    <th>1d</th>
                  </tr>
                </thead>
                <tbody>
                  {(data?.resultsFiled || []).map((r) => (
                    <tr key={r.isin} style={{ cursor: 'pointer' }} onClick={() => openStockDrawer(r.slug)}>
                      <td>
                        <strong>{r.name}</strong>
                        <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{r.symbol}</div>
                      </td>
                      <td>{r.quarter}</td>
                      <td style={{ color: 'var(--green)' }}>{r.revGrowth}</td>
                      <td style={{ color: 'var(--green)' }}>{r.patGrowth}</td>
                      <td>{r.filedAt}</td>
                      <td style={{ color: r.changePct >= 0 ? 'var(--green)' : 'var(--red)', fontWeight: 600 }}>
                        {r.changePct >= 0 ? '+' : ''}
                        {r.changePct}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'due' && (
            <div className="bp-card bp-table-wrap">
              <table className="bp-table tnum">
                <thead>
                  <tr>
                    <th>Stock</th>
                    <th>Expected</th>
                    <th>RS Rating</th>
                  </tr>
                </thead>
                <tbody>
                  {(data?.dueToday || []).map((d) => (
                    <tr key={d.isin} style={{ cursor: 'pointer' }} onClick={() => openStockDrawer(d.slug)}>
                      <td>
                        <strong>{d.name}</strong>
                        <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{d.symbol}</div>
                      </td>
                      <td>{d.expected}</td>
                      <td>{d.rs}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'fresh' && (
            <div className="bp-card bp-table-wrap">
              <table className="bp-table tnum">
                <thead>
                  <tr>
                    <th>Stock</th>
                    <th>Price</th>
                    <th>Pivot</th>
                    <th>1d</th>
                  </tr>
                </thead>
                <tbody>
                  {(data?.freshBreakouts || []).map((f) => (
                    <tr key={f.isin} style={{ cursor: 'pointer' }} onClick={() => openStockDrawer(f.slug)}>
                      <td>
                        <strong>{f.name}</strong>
                        <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{f.symbol}</div>
                      </td>
                      <td>₹{f.price.toLocaleString('en-IN')}</td>
                      <td>₹{f.pivot.toLocaleString('en-IN')}</td>
                      <td style={{ color: 'var(--green)', fontWeight: 600 }}>+{f.changePct}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Results Calendar Side Widget */}
        <aside className="bp-card" style={{ padding: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <strong>Results calendar</strong>
            <span style={{ fontSize: 12, color: 'var(--muted)' }}>Nov 2026</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6, textAlign: 'center', fontSize: 12 }}>
            {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d) => (
              <div key={d} style={{ color: 'var(--muted)', fontWeight: 600 }}>
                {d}
              </div>
            ))}
            {[23, 24, 25, 26, 27, 28, 29].map((day) => (
              <div
                key={day}
                style={{
                  padding: '8px 0',
                  borderRadius: 8,
                  background: day === 26 ? 'var(--accent-wash)' : 'var(--surface-2)',
                  color: day === 26 ? 'var(--accent-ink)' : 'var(--ink)',
                  fontWeight: day === 26 ? 700 : 500,
                }}
              >
                {day}
              </div>
            ))}
          </div>
          <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 12, lineHeight: 1.5 }}>
            Scheduled board meeting & quarterly result filings from exchange intimations.
          </div>
        </aside>
      </div>
    </div>
  );
}
