import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Lock, Maximize2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiFetch, ApiAuthError } from '../lib/api';
import { BreadthAreaChart, CompareLineChart, RotationQuadrantChart } from '../components/Charts';

const LOCKED_BREADTH_CARDS = [
  { key: 'wk52h', title: '2% from a 52-wk high', color: '#1a8a4a' },
  { key: 'wk52l', title: '5% from a 52-wk low', color: '#d2392f' },
  { key: 'upDay', title: 'Up on the day', color: '#1a8a4a' },
  { key: 'dnDay', title: 'Down on the day', color: '#d2392f' },
  { key: 'upOpen', title: 'Up from open', color: '#1a8a4a' },
  { key: 'dnOpen', title: 'Down from open', color: '#d2392f' },
  { key: 'breakouts', title: 'Breakouts', color: '#1a8a4a' },
  { key: 'squats', title: 'Squats', color: '#d2392f' },
] as const;

export function MarketBreadthPage() {
  const { user, openAuthModal, openStockDrawer } = useApp();
  const [range, setRange] = useState('1Y');
  const [series, setSeries] = useState<Record<string, number | string>[]>([]);
  const [drawerCard, setDrawerCard] = useState<string | null>(null);
  const [deltaTab, setDeltaTab] = useState<'joined' | 'left'>('joined');
  const [deltaData, setDeltaData] = useState<{
    date: string;
    activeCount: number;
    universeCount: number;
    joined: { isin: string; slug: string; name: string; symbol: string; rs: number; vs200ma: number | null; masked: boolean }[];
    left: { isin: string; slug: string; name: string; symbol: string; rs: number; vs200ma: number | null; masked: boolean }[];
  } | null>(null);

  useEffect(() => {
    apiFetch<{ series: Record<string, number | string>[] }>('/api/breadth_hl')
      .then((res) => setSeries(res.series || []))
      .catch(() => {});
  }, [user]);

  const sliceCount = range === '1W' ? 7 : range === '1M' ? 22 : range === '3M' ? 65 : range === '6M' ? 130 : 250;
  const visible = series.slice(-sliceCount);
  const latest = visible[visible.length - 1] || {};

  const openWhatChanged = async (cardKey: string, title: string) => {
    setDrawerCard(title);
    const res = await apiFetch<typeof deltaData>(`/api/breadthx?card=${cardKey}`);
    setDeltaData(res);
  };

  const renderChartCard = (title: string, fieldKey: string, color = '#1a8a4a', locked = false) => {
    const pts = visible.map((p) => ({ date: String(p.date), value: Number(p[fieldKey] || 15) }));
    const curVal = latest[fieldKey] ?? '—';

    return (
      <div key={fieldKey} className="bp-card bp-lock-overlay" style={{ padding: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <span style={{ fontSize: 13.5, fontWeight: 600 }}>{title}</span>
          <Maximize2 size={14} color="var(--faint)" />
        </div>
        <div className={locked ? 'bp-blurred' : ''}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 8 }} className="tnum">
            <strong style={{ fontSize: 22 }}>{curVal}%</strong>
            <span style={{ fontSize: 12, color: color === '#1a8a4a' ? 'var(--green)' : 'var(--red)' }}>
              {color === '#1a8a4a' ? '▲ +1.4' : '▼ 2.1'} in {range}
            </span>
          </div>
          <BreadthAreaChart data={pts.length ? pts : [{ date: '2026-01-01', value: 20 }, { date: '2026-11-26', value: 33 }]} color={color} />
          <div style={{ textAlign: 'right', marginTop: 6 }}>
            <button
              type="button"
              onClick={() => openWhatChanged(fieldKey, title)}
              style={{ border: 'none', background: 'none', color: 'var(--muted)', fontSize: 12 }}
            >
              What changed ›
            </button>
          </div>
        </div>
        {locked && (
          <div className="bp-lock-cta">
            <button
              type="button"
              className="bp-lock-pill"
              onClick={() => openAuthModal('signup', 'Sign up free to unlock all 12 breadth charts.')}
            >
              <Lock size={14} /> Sign up to see this chart
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="bp-page">
      <div className="bp-page-hd">
        <h1 className="bp-page-h1">Market breadth</h1>
        <span style={{ fontSize: 12.5, color: 'var(--muted)' }}>1,607 stocks measured</span>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginBottom: 18 }}>
        {['1D', '1W', '1M', '3M', '6M', 'YTD', '1Y', '3Y', '5Y', 'Max'].map((tf) => (
          <button
            key={tf}
            type="button"
            className={`bp-pill ${range === tf ? 'active' : ''}`}
            onClick={() => setRange(tf)}
          >
            {tf}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(460px, 1fr))', gap: 16 }}>
        {renderChartCard('In a confirmed uptrend', 'ut', '#1a8a4a', false)}
        {renderChartCard('2% from its all-time high', 'ath', '#1a8a4a', false)}
        {renderChartCard('Above the 50D MA', 'ma50', '#1a8a4a', false)}
        {renderChartCard('Above the 200D MA', 'ma200', '#1a8a4a', false)}
        {LOCKED_BREADTH_CARDS.map((c) => renderChartCard(c.title, c.key, c.color, !user))}
      </div>

      <div className="bp-card" style={{ padding: '14px 18px', marginTop: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <span style={{ fontSize: 13.5, color: 'var(--muted)' }}>
          <strong style={{ color: 'var(--ink)' }}>Where do your stocks sit on this map?</strong> Add your holdings to see their strength, leaders, and rotation — private to you.
        </span>
        <Link to="/watchlist" style={{ color: 'var(--accent)', fontWeight: 600, fontSize: 13.5 }}>
          Build your watchlist →
        </Link>
      </div>

      {drawerCard && deltaData && (
        <div className="bp-backdrop" onClick={() => setDrawerCard(null)}>
          <aside className="bp-drawer narrow" onClick={(e) => e.stopPropagation()} style={{ padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
              <div>
                <h2 style={{ margin: 0, fontSize: 20 }}>{drawerCard}</h2>
                <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 4 }}>
                  {deltaData.joined.length} joined · {deltaData.left.length} left at the {deltaData.date} close · {deltaData.activeCount} of {deltaData.universeCount}
                </div>
              </div>
              <button type="button" onClick={() => setDrawerCard(null)} style={{ border: 'none', background: 'none' }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
              <button type="button" className={`bp-pill ${deltaTab === 'joined' ? 'active' : ''}`} onClick={() => setDeltaTab('joined')}>
                Joined today {deltaData.joined.length}
              </button>
              <button type="button" className={`bp-pill ${deltaTab === 'left' ? 'active' : ''}`} onClick={() => setDeltaTab('left')}>
                Left today {deltaData.left.length}
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {(deltaTab === 'joined' ? deltaData.joined : deltaData.left).map((row) => (
                <button
                  key={row.isin}
                  type="button"
                  className="bp-card"
                  style={{ padding: 12, textAlign: 'left', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                  onClick={() => {
                    if (row.masked) {
                      openAuthModal('signup', 'Sign up free to view all breadth movers.');
                    } else {
                      setDrawerCard(null);
                      openStockDrawer(row.slug);
                    }
                  }}
                >
                  <div>
                    <div className={row.masked ? 'bp-blurred' : ''} style={{ fontWeight: 600 }}>
                      {row.name} <span className="mono" style={{ fontSize: 12, color: 'var(--muted)' }}>{row.symbol}</span>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>RS {row.rs}</div>
                  </div>
                  {row.masked ? (
                    <Lock size={14} color="var(--muted)" />
                  ) : (
                    <span className="bp-pill red" style={{ padding: '2px 8px', fontSize: 11.5 }}>
                      {row.vs200ma}% above the 200-day
                    </span>
                  )}
                </button>
              ))}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

export function MarketRotationPage() {
  const { user, openAuthModal } = useApp();
  const navigate = useNavigate();
  const [items, setItems] = useState<{ rank: number; name: string; slug: string; rs: number; mom: number; quad: string; masked: boolean }[]>([]);

  useEffect(() => {
    apiFetch<{ ind: typeof items }>('/api/sector_agg?uni=liquid')
      .then((res) => setItems(res.ind || []))
      .catch(() => {});
  }, [user]);

  return (
    <div className="bp-page">
      <div className="bp-page-hd">
        <div>
          <h1 className="bp-page-h1">Sector rotation</h1>
          <div style={{ fontSize: 13, color: 'var(--muted)' }}>Each dot is an industry — tap to open it.</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(270px, 340px) minmax(0, 1fr)', gap: 18, alignItems: 'start' }}>
        <div className="bp-card" style={{ maxHeight: 500, overflowY: 'auto' }}>
          <table className="bp-table tnum">
            <thead>
              <tr>
                <th>#</th>
                <th>Industry</th>
                <th>RS</th>
                <th>Change</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr
                  key={item.slug}
                  style={{ cursor: 'pointer' }}
                  onClick={() => {
                    if (item.masked) openAuthModal('signup', 'Sign up free to unlock all sector rankings.');
                    else navigate(`/industry/${item.slug}`);
                  }}
                >
                  <td style={{ color: 'var(--muted)' }}>{item.rank}</td>
                  <td>
                    <span className={item.masked ? 'bp-blurred' : ''} style={{ fontWeight: 600 }}>
                      {item.name}
                    </span>
                  </td>
                  <td>{item.rs}</td>
                  <td style={{ color: item.mom >= 0 ? 'var(--green)' : 'var(--red)', fontWeight: 600 }}>
                    {item.mom >= 0 ? `+${item.mom}` : item.mom}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bp-card" style={{ padding: 16 }}>
          <RotationQuadrantChart items={items} onSelect={(slug) => navigate(`/industry/${slug}`)} />
        </div>
      </div>
    </div>
  );
}

export function MarketSectorsPage() {
  const { industries } = useApp();
  const navigate = useNavigate();
  const [strengthMode, setStrengthMode] = useState<'strong' | 'weak'>('strong');
  const [heatMode, setHeatMode] = useState<'heating' | 'cooling'>('heating');

  const sortedStrength = [...industries].sort((a, b) => (strengthMode === 'strong' ? b.rs - a.rs : a.rs - b.rs)).slice(0, 10);
  const sortedHeat = [...industries].sort((a, b) => (heatMode === 'heating' ? b.mom - a.mom : a.mom - b.mom)).slice(0, 10);

  return (
    <div className="bp-page">
      <div className="bp-page-hd">
        <div>
          <h1 className="bp-page-h1">Sector strength</h1>
          <div style={{ fontSize: 13.5, color: 'var(--muted)' }}>
            Strongest right now, and fastest heating up or cooling off. Tap any sector to see the stocks inside it.
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: 18 }}>
        <div className="bp-card" style={{ padding: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <strong>Strongest sectors</strong>
            <div className="bp-seg">
              <button type="button" className={strengthMode === 'strong' ? 'active' : ''} onClick={() => setStrengthMode('strong')}>
                Strong
              </button>
              <button type="button" className={strengthMode === 'weak' ? 'active' : ''} onClick={() => setStrengthMode('weak')}>
                Weak
              </button>
            </div>
          </div>
          {sortedStrength.map((ind) => (
            <button
              key={ind.slug}
              type="button"
              onClick={() => navigate(`/industry/${ind.slug}`)}
              style={{
                width: '100%',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '11px 4px',
                border: 'none',
                borderBottom: '1px solid var(--border)',
                background: 'transparent',
                textAlign: 'left',
              }}
            >
              <div>
                <strong>{ind.name}</strong>
                {ind.freshCount > 0 && (
                  <span className="bp-pill green" style={{ marginLeft: 8, padding: '2px 8px', fontSize: 11 }}>
                    {ind.freshCount} fresh breakouts
                  </span>
                )}
              </div>
              <span className="tnum" style={{ fontSize: 13, color: 'var(--muted)' }}>
                <strong style={{ color: 'var(--green)' }}>{ind.leaders}</strong> leaders · RS {ind.rs} ›
              </span>
            </button>
          ))}
        </div>

        <div className="bp-card" style={{ padding: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <strong>Heating up</strong>
            <div className="bp-seg">
              <button type="button" className={heatMode === 'heating' ? 'active' : ''} onClick={() => setHeatMode('heating')}>
                Heating
              </button>
              <button type="button" className={heatMode === 'cooling' ? 'active' : ''} onClick={() => setHeatMode('cooling')}>
                Cooling
              </button>
            </div>
          </div>
          {sortedHeat.map((ind) => (
            <button
              key={ind.slug}
              type="button"
              onClick={() => navigate(`/industry/${ind.slug}`)}
              style={{
                width: '100%',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '11px 4px',
                border: 'none',
                borderBottom: '1px solid var(--border)',
                background: 'transparent',
                textAlign: 'left',
              }}
            >
              <div>
                <strong>{ind.name}</strong>
                {ind.freshCount > 0 && (
                  <span className="bp-pill green" style={{ marginLeft: 8, padding: '2px 8px', fontSize: 11 }}>
                    {ind.freshCount} fresh breakouts
                  </span>
                )}
              </div>
              <span className="tnum" style={{ fontSize: 13 }}>
                <span style={{ color: 'var(--muted)', marginRight: 8 }}>RS {ind.rs}</span>
                <strong style={{ color: ind.mom >= 0 ? 'var(--green)' : 'var(--red)' }}>
                  {ind.mom >= 0 ? `▲ +${ind.mom}` : `▼ ${ind.mom}`}
                </strong>{' '}
                ›
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function MarketComparePage() {
  const { user, openAuthModal, stocks } = useApp();
  const [items, setItems] = useState<string[]>([
    'IDX_NIFTY_MICRO250',
    'IDX_NIFTY_SMALL250',
    'IDX_NIFTY_NEXT50',
    'IDX_NIFTY_MID150',
    'IDX_NIFTY_50',
  ]);
  const [range, setRange] = useState('1Y');
  const [mode, setMode] = useState<'returns' | 'rs'>('returns');
  const [search, setSearch] = useState('');
  const [series, setSeries] = useState<{ id: string; label: string; color: string; latest: number; data: number[] }[]>([]);

  useEffect(() => {
    apiFetch<{ series: typeof series }>('/api/cmp_values', {
      method: 'POST',
      body: JSON.stringify({ items, range, mode }),
    })
      .then((res) => setSeries(res.series || []))
      .catch((err) => {
        if (err instanceof ApiAuthError) {
          openAuthModal('signup', 'Sign up free to compare individual stocks and custom industries.');
          setItems(['IDX_NIFTY_MICRO250', 'IDX_NIFTY_SMALL250', 'IDX_NIFTY_NEXT50', 'IDX_NIFTY_MID150', 'IDX_NIFTY_50']);
        }
      });
  }, [items, range, mode, user]);

  const matches = search.trim()
    ? stocks.filter((s) => s.name.toLowerCase().includes(search.toLowerCase()) || s.symbol.toLowerCase().includes(search.toLowerCase())).slice(0, 6)
    : [];

  return (
    <div className="bp-page">
      <div className="bp-page-hd">
        <h1 className="bp-page-h1">Compare stocks and indices</h1>
        <div className="bp-seg">
          <button type="button" className={mode === 'returns' ? 'active' : ''} onClick={() => setMode('returns')}>
            Returns
          </button>
          <button type="button" className={mode === 'rs' ? 'active' : ''} onClick={() => setMode('rs')}>
            RS
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginBottom: 16 }}>
        {['1W', '1M', '3M', '6M', '1Y', '3Y', 'Max'].map((tf) => (
          <button key={tf} type="button" className={`bp-pill ${range === tf ? 'active' : ''}`} onClick={() => setRange(tf)}>
            {tf}
          </button>
        ))}

        <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
          <input
            className="bp-input"
            style={{ width: '100%' }}
            placeholder="Add a stock or index…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {matches.length > 0 && (
            <div className="bp-ac-drop">
              {matches.map((m) => (
                <button
                  key={m.isin}
                  type="button"
                  className="bp-ac-item"
                  onClick={() => {
                    setSearch('');
                    if (!user) {
                      openAuthModal('signup', 'Sign up free to add custom stocks to Compare.');
                      return;
                    }
                    if (!items.includes(m.isin)) setItems([...items, m.isin]);
                  }}
                >
                  <span>{m.name} ({m.symbol})</span>
                  <span>RS {m.rs}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(250px, 320px) minmax(0, 1fr)', gap: 18, alignItems: 'start' }}>
        <div className="bp-card" style={{ padding: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: 12, color: 'var(--muted)' }}>
            <span>NAME</span>
            <span>{mode === 'returns' ? 'RETURN' : 'RS'}</span>
          </div>
          {series.map((s) => (
            <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 10, height: 10, borderRadius: 2, background: s.color, flexShrink: 0 }} />
                <span>{s.label}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }} className="tnum">
                <strong style={{ color: s.latest >= 0 ? 'var(--green)' : 'var(--red)' }}>
                  {mode === 'returns' ? `${s.latest >= 0 ? '+' : ''}${s.latest}%` : s.latest}
                </strong>
                {items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setItems(items.filter((id) => id !== s.id))}
                    style={{ border: 'none', background: 'none', color: 'var(--faint)', padding: 0 }}
                  >
                    ×
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="bp-card" style={{ padding: 18 }}>
          <CompareLineChart series={series} />
        </div>
      </div>
    </div>
  );
}

export function IndustryPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { industries, openStockDrawer } = useApp();
  const [payload, setPayload] = useState<{
    industry: { name: string; slug: string; rs: number; quad: string; count: number };
    rank: number;
    totalIndustries: number;
    stocks: { isin: string; slug: string; name: string; symbol: string; band: string; price: number; changePct: number; rs: number; quad: string; pivot: number; earnings: string }[];
  } | null>(null);
  const [quadFilter, setQuadFilter] = useState('All');

  useEffect(() => {
    apiFetch<typeof payload>(`/api/industry/${slug || 'telecom-equipment-accessories'}`)
      .then(setPayload)
      .catch(() => {});
  }, [slug]);

  if (!payload) return <div className="bp-page">Loading industry…</div>;

  const filtered = quadFilter === 'All' ? payload.stocks : payload.stocks.filter((s) => s.quad === quadFilter);

  return (
    <div className="bp-page">
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12, marginBottom: 14 }}>
        <h1 className="bp-page-h1">{payload.industry.name}</h1>
        <span className="bp-pill green">{payload.industry.quad}</span>
        <span style={{ fontSize: 13, color: 'var(--muted)' }}>
          {payload.stocks.length} liquid names · ranked {payload.rank} of {payload.totalIndustries} industries by RS rating
        </span>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', marginBottom: 18 }}>
        <select
          className="bp-select"
          value={payload.industry.slug}
          onChange={(e) => navigate(`/industry/${e.target.value}`)}
        >
          {industries.map((ind) => (
            <option key={ind.slug} value={ind.slug}>
              {ind.name} ({ind.count})
            </option>
          ))}
        </select>

        {['All', 'Powering up', 'Turning up', 'Cooling off', 'Falling back'].map((q) => (
          <button key={q} type="button" className={`bp-pill ${quadFilter === q ? 'active' : ''}`} onClick={() => setQuadFilter(q)}>
            {q}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 14 }}>
        {filtered.map((s, idx) => (
          <button
            key={s.isin}
            type="button"
            className="bp-card"
            style={{ padding: 16, textAlign: 'left' }}
            onClick={() => openStockDrawer(s.slug)}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <div>
                <span style={{ color: 'var(--muted)', marginRight: 6 }}>#{idx + 1}</span>
                <strong style={{ fontSize: 16 }}>{s.name}</strong>
                <div className="mono" style={{ fontSize: 12, color: 'var(--muted)' }}>
                  {s.symbol} · {s.band}
                </div>
              </div>
              <div className="tnum" style={{ textAlign: 'right' }}>
                <strong>₹{s.price.toLocaleString('en-IN')}</strong>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: s.changePct >= 0 ? 'var(--green)' : 'var(--red)' }}>
                  {s.changePct >= 0 ? '+' : ''}
                  {s.changePct}%
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14, fontSize: 12.5 }}>
              <span>RS <strong>{s.rs}</strong> · pivot ₹{s.pivot.toLocaleString('en-IN')}</span>
              <span className={`bp-pill ${s.quad === 'Powering up' ? 'green' : 'amber'}`} style={{ padding: '2px 8px', fontSize: 11.5 }}>
                {s.quad}
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

export function IndicesPage() {
  const { user, openAuthModal } = useApp();
  const [exchange, setExchange] = useState<'NSE' | 'BSE'>('NSE');
  const [category, setCategory] = useState('All');
  const [indices, setIndices] = useState<
    { rank: number; name: string; code: string; category: string; price: number; rs: number; quad: string; ret1d: number; ret1m: number; ret3m: number; vs50: number; vs200: number; dist52w: number }[]
  >([]);

  useEffect(() => {
    if (!user) return;
    apiFetch<{ indices: typeof indices }>(`/api/indices?exchange=${exchange}&category=${encodeURIComponent(category)}`)
      .then((res) => setIndices(res.indices || []))
      .catch(() => {});
  }, [user, exchange, category]);

  if (!user) {
    return (
      <div className="bp-page">
        <div className="bp-page-hd">
          <h1 className="bp-page-h1">All indices at a glance</h1>
        </div>
        <div className="bp-card" style={{ padding: 48, textAlign: 'center' }}>
          <p style={{ color: 'var(--muted)', marginBottom: 16 }}>
            Sign up free to view all 121 NSE & BSE indices ranked by RS rating and stage.
          </p>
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
        <h1 className="bp-page-h1">All indices at a glance</h1>
        <div className="bp-seg">
          <button type="button" className={exchange === 'NSE' ? 'active' : ''} onClick={() => setExchange('NSE')}>
            NSE
          </button>
          <button type="button" className={exchange === 'BSE' ? 'active' : ''} onClick={() => setExchange('BSE')}>
            BSE
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
        {['All', 'Broad market', 'Sector', 'Thematic & strategy'].map((cat) => (
          <button key={cat} type="button" className={`bp-pill ${category === cat ? 'active' : ''}`} onClick={() => setCategory(cat)}>
            {cat}
          </button>
        ))}
      </div>

      <div className="bp-card bp-table-wrap">
        <table className="bp-table tnum">
          <thead>
            <tr>
              <th>RS rank</th>
              <th>Index</th>
              <th>Quadrant</th>
              <th>Price</th>
              <th>RS</th>
              <th>1d</th>
              <th>1m</th>
              <th>3m</th>
              <th>vs 50-MA</th>
              <th>vs 200-MA</th>
              <th>From 52w high</th>
            </tr>
          </thead>
          <tbody>
            {indices.slice(0, 40).map((ix) => (
              <tr key={ix.code}>
                <td>#{ix.rank}</td>
                <td>
                  <strong>{ix.name}</strong>
                  <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{ix.category}</div>
                </td>
                <td>
                  <span className={`bp-pill ${ix.quad === 'Powering up' ? 'green' : ix.quad === 'Cooling off' ? 'amber' : 'blue'}`} style={{ padding: '2px 8px', fontSize: 11.5 }}>
                    {ix.quad}
                  </span>
                </td>
                <td>{ix.price.toLocaleString('en-IN')}</td>
                <td><strong>{ix.rs}</strong></td>
                <td style={{ color: ix.ret1d >= 0 ? 'var(--green)' : 'var(--red)' }}>{ix.ret1d >= 0 ? '+' : ''}{ix.ret1d}%</td>
                <td style={{ color: ix.ret1m >= 0 ? 'var(--green)' : 'var(--red)' }}>{ix.ret1m >= 0 ? '+' : ''}{ix.ret1m}%</td>
                <td style={{ color: ix.ret3m >= 0 ? 'var(--green)' : 'var(--red)' }}>{ix.ret3m >= 0 ? '+' : ''}{ix.ret3m}%</td>
                <td>{ix.vs50 >= 0 ? '+' : ''}{ix.vs50}%</td>
                <td>{ix.vs200 >= 0 ? '+' : ''}{ix.vs200}%</td>
                <td>{ix.dist52w}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
