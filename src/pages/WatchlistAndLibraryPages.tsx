import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiFetch } from '../lib/api';

export function WatchlistPage() {
  const { user, openAuthModal, watchlists, stocks, openStockDrawer, updateWatchlists } = useApp();
  const [selectedWlId, setSelectedWlId] = useState<string>('');
  const [addSearch, setAddSearch] = useState('');
  const [adding, setAdding] = useState(false);

  const activeWl = watchlists.find((w) => w.id === selectedWlId) || watchlists[0];
  const heldStocks = activeWl ? stocks.filter((s) => activeWl.isins.includes(s.isin)) : [];

  if (!user) {
    return (
      <div className="bp-page">
        <div className="bp-page-hd">
          <div>
            <h1 className="bp-page-h1">My Watchlist</h1>
            <div style={{ fontSize: 13.5, color: 'var(--muted)' }}>
              Add the stocks you own (up to 100) and see how strong your portfolio is — average strength, how many are leaders, and which are forming a base, breaking out, or running. It stays private to your account.
            </div>
          </div>
        </div>

        <div className="bp-card" style={{ padding: 48, textAlign: 'center', background: 'var(--surface-2)' }}>
          <div style={{ color: 'var(--muted)', marginBottom: 16 }}>Sign up to build and save your watchlist.</div>
          <button type="button" className="bp-btn primary" onClick={() => openAuthModal('signup')}>
            Sign up
          </button>
        </div>
      </div>
    );
  }

  const addCandidates = addSearch.trim()
    ? stocks.filter((s) => !activeWl?.isins.includes(s.isin) && (s.name.toLowerCase().includes(addSearch.toLowerCase()) || s.symbol.toLowerCase().includes(addSearch.toLowerCase()))).slice(0, 6)
    : [];

  return (
    <div className="bp-page">
      <div className="bp-page-hd">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <select
            className="bp-select"
            style={{ fontSize: 16, fontWeight: 700 }}
            value={activeWl?.id || ''}
            onChange={(e) => setSelectedWlId(e.target.value)}
          >
            {watchlists.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name} ({w.isins.length})
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="bp-btn primary" onClick={() => setAdding(!adding)}>
            <Plus size={14} /> Add stock
          </button>
        </div>
      </div>

      {adding && (
        <div className="bp-card" style={{ padding: 14, marginBottom: 16, position: 'relative' }}>
          <input
            autoFocus
            className="bp-input"
            style={{ width: '100%' }}
            placeholder="Search a stock to add to your watchlist…"
            value={addSearch}
            onChange={(e) => setAddSearch(e.target.value)}
          />
          {addCandidates.length > 0 && (
            <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 4 }}>
              {addCandidates.map((s) => (
                <button
                  key={s.isin}
                  type="button"
                  className="bp-ac-item"
                  onClick={async () => {
                    if (!activeWl) return;
                    const updated = watchlists.map((w) =>
                      w.id === activeWl.id ? { ...w, isins: [...w.isins, s.isin] } : w,
                    );
                    await updateWatchlists(updated);
                    setAddSearch('');
                    setAdding(false);
                  }}
                >
                  <span>
                    <strong>{s.name}</strong> ({s.symbol})
                  </span>
                  <span className="bp-pill green">+ Add</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {heldStocks.length === 0 ? (
        <div style={{ color: 'var(--muted)', padding: '20px 0' }}>
          No stocks yet — use Add stock above to add your holdings.
        </div>
      ) : (
        <div className="bp-card bp-table-wrap">
          <table className="bp-table tnum">
            <thead>
              <tr>
                <th>Stock</th>
                <th>Stage</th>
                <th>Price</th>
                <th>1d</th>
                <th>RS</th>
                <th>Quadrant</th>
                <th>Pivot</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {heldStocks.map((s) => (
                <tr key={s.isin} style={{ cursor: 'pointer' }} onClick={() => openStockDrawer(s.slug)}>
                  <td>
                    <strong>{s.name}</strong>
                    <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{s.symbol} · {s.industry}</div>
                  </td>
                  <td>{s.baseLabel}</td>
                  <td>₹{s.price.toLocaleString('en-IN')}</td>
                  <td style={{ color: s.changePct >= 0 ? 'var(--green)' : 'var(--red)', fontWeight: 600 }}>
                    {s.changePct >= 0 ? '+' : ''}
                    {s.changePct}%
                  </td>
                  <td><strong>{s.rs}</strong></td>
                  <td>
                    <span className={`bp-pill ${s.quad === 'Powering up' ? 'green' : 'amber'}`} style={{ padding: '2px 8px', fontSize: 11.5 }}>
                      {s.quad}
                    </span>
                  </td>
                  <td>₹{s.pivot.toLocaleString('en-IN')}</td>
                  <td>
                    <button
                      type="button"
                      onClick={async (e) => {
                        e.stopPropagation();
                        if (!activeWl) return;
                        const updated = watchlists.map((w) =>
                          w.id === activeWl.id ? { ...w, isins: w.isins.filter((id) => id !== s.isin) } : w,
                        );
                        await updateWatchlists(updated);
                      }}
                      style={{ border: 'none', background: 'none', color: 'var(--muted)' }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function ScreenLibraryPage() {
  const { user, openAuthModal } = useApp();
  const navigate = useNavigate();
  const [library, setLibrary] = useState<{ id: string; name: string; subtitle: string; kind: string; rules: string }[]>([]);

  useEffect(() => {
    if (!user) return;
    apiFetch<{ library: typeof library }>('/api/screens')
      .then((res) => setLibrary(res.library || []))
      .catch(() => {});
  }, [user]);

  if (!user) {
    return (
      <div className="bp-page">
        <div className="bp-card" style={{ padding: 48, textAlign: 'center' }}>
          <h2 style={{ marginTop: 0 }}>Screen library</h2>
          <p style={{ color: 'var(--muted)' }}>Sign up free to browse and save custom screen templates.</p>
          <button type="button" className="bp-btn primary" onClick={() => openAuthModal('signup')}>
            Sign up free
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bp-page">
      <div className="bp-page-hd">
        <div>
          <h1 className="bp-page-h1">Screen library</h1>
          <div style={{ fontSize: 13.5, color: 'var(--muted)' }}>Ready-made breakout and turnaround screens you can open or customize.</div>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
        {library.map((item) => (
          <div key={item.id} className="bp-card" style={{ padding: 18, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 14 }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 4 }}>{item.name}</div>
              <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 10 }}>{item.subtitle}</div>
              <div style={{ fontSize: 12, padding: '8px 10px', borderRadius: 8, background: 'var(--surface-2)', color: 'var(--ink)' }}>
                {item.rules}
              </div>
            </div>
            <button type="button" className="bp-btn primary" onClick={() => navigate(`/screens?preset=${item.id}`)}>
              Open ›
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
