import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Download, LayoutGrid, List, Lock, SlidersHorizontal, Star, X } from 'lucide-react';
import { useApp, UniverseStock } from '../context/AppContext';
import { apiFetch, ApiAuthError } from '../lib/api';
import { BaseBox, OhlcBar, StockChart } from '../components/StockChart';

interface ScreenRow extends UniverseStock {
  mcapCr: number;
  turnoverCr: number;
  band: string;
  boDate: string;
  boThroughPct: number;
  boVol: number;
  boCir: number;
  earnings: string;
}

interface ScreenResponse {
  asOf: string;
  preset: string;
  counts: { forming: number; fresh: number; climbing: number; played_out: number };
  total: number;
  feed: { isin: string; slug: string; name: string; symbol: string; price: number; changePct: number; event: string; type: string }[];
  stocks: ScreenRow[];
}

const PRESET_LABELS: Record<string, string> = {
  vcp: 'VCP',
  bluesky: 'Blue sky',
  myb: 'Multi-year breakouts',
  ipo: 'IPO base',
  all: 'All liquid stocks',
  multiple: 'Multiple screens',
};

function ScreenStockCard({ stock }: { stock: ScreenRow }) {
  const { openStockDrawer, watchlists, toggleStar } = useApp();
  const [bars, setBars] = useState<OhlcBar[]>([]);
  const [bases, setBases] = useState<BaseBox[]>([]);
  const isStarred = watchlists.some((w) => w.isins.includes(stock.isin));

  useEffect(() => {
    apiFetch<{ bars: OhlcBar[]; bases: BaseBox[] }>(`/api/ohlc/${stock.isin}`)
      .then((res) => {
        setBars(res.bars || []);
        setBases(res.bases || []);
      })
      .catch(() => {});
  }, [stock.isin]);

  return (
    <div className="bp-card" style={{ padding: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
        <div style={{ fontSize: 12, color: 'var(--muted)' }}>
          {stock.stage === 'fresh' ? `Broke out of ${stock.baseLabel}` : `${stock.stage} · ${stock.baseLabel}`}
        </div>
        <button
          type="button"
          onClick={() => openStockDrawer(stock.slug)}
          style={{ border: 'none', background: 'none', color: 'var(--accent)', fontSize: 12.5, fontWeight: 600 }}
        >
          Tech chart ›
        </button>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 4 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            onClick={() => openStockDrawer(stock.slug)}
            style={{ border: 'none', background: 'none', padding: 0, fontWeight: 700, fontSize: 16, textAlign: 'left' }}
          >
            {stock.name}
          </button>
          <span className="mono" style={{ fontSize: 12, color: 'var(--muted)' }}>{stock.symbol}</span>
          <button type="button" onClick={() => toggleStar(stock.isin)} style={{ border: 'none', background: 'none', padding: 2 }}>
            <Star size={14} fill={isStarred ? '#ffc926' : 'none'} color={isStarred ? '#d99200' : 'var(--muted)'} />
          </button>
          <span style={{ fontSize: 11.5, color: 'var(--muted)' }}>{stock.band}</span>
        </div>
        <div className="tnum" style={{ fontSize: 13.5, fontWeight: 700 }}>
          ₹{stock.price.toLocaleString('en-IN')}{' '}
          <span style={{ color: stock.changePct >= 0 ? 'var(--green)' : 'var(--red)' }}>
            ({stock.changePct >= 0 ? '+' : ''}
            {stock.changePct}%)
          </span>
        </div>
      </div>

      <div style={{ fontSize: 12, color: 'var(--accent)', marginBottom: 8 }}>{stock.industry} · {stock.subgroup}</div>

      <div style={{ cursor: 'pointer' }} onClick={() => openStockDrawer(stock.slug)}>
        <StockChart
          bars={bars}
          bases={bases}
          pivot={stock.pivot}
          rs={stock.rs}
          height={185}
          compact
          timeframe="6M"
          showMa50={false}
          showMa200={false}
        />
      </div>
    </div>
  );
}

export function ScreensPage() {
  const { user, openAuthModal, openStockDrawer, industries } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const preset = searchParams.get('preset') || 'vcp';

  const [stage, setStage] = useState<'forming' | 'fresh' | 'climbing' | 'played_out'>('forming');
  const [viewMode, setViewMode] = useState<'cards' | 'list' | 'split'>('cards');
  const [sort, setSort] = useState('rs');
  const [query, setQuery] = useState('');
  const [industryFilter, setIndustryFilter] = useState('');
  const [quadFilter, setQuadFilter] = useState('');
  const [minRs, setMinRs] = useState(0);
  const [minMcap, setMinMcap] = useState(300);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [fullFeedOpen, setFullFeedOpen] = useState(false);
  const [saveScreenName, setSaveScreenName] = useState('');
  const [data, setData] = useState<ScreenResponse | null>(null);
  const [selectedSplitStock, setSelectedSplitStock] = useState<ScreenRow | null>(null);
  const [splitBars, setSplitBars] = useState<OhlcBar[]>([]);
  const [splitBases, setSplitBases] = useState<BaseBox[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadScreen = async () => {
    setErrorMsg(null);
    try {
      const res = await apiFetch<ScreenResponse>('/api/screen', {
        method: 'POST',
        body: JSON.stringify({ preset, stage, sort, query, industry: industryFilter, quadrant: quadFilter, minRs, minMcap }),
      });
      setData(res);
      if (res.stocks.length > 0 && !selectedSplitStock) {
        setSelectedSplitStock(res.stocks[0]);
      }
    } catch (err) {
      if (err instanceof ApiAuthError) {
        openAuthModal('signup', 'Sign up free to view Blue sky, IPO base, and custom combined screens.');
      } else {
        setErrorMsg(err instanceof Error ? err.message : 'Unable to load screen.');
      }
    }
  };

  useEffect(() => {
    loadScreen();
  }, [preset, stage, sort, query, industryFilter, quadFilter, minRs, minMcap, user]);

  useEffect(() => {
    if (!selectedSplitStock || viewMode !== 'split') return;
    apiFetch<{ bars: OhlcBar[]; bases: BaseBox[] }>(`/api/ohlc/${selectedSplitStock.isin}`)
      .then((res) => {
        setSplitBars(res.bars || []);
        setSplitBases(res.bases || []);
      })
      .catch(() => {});
  }, [selectedSplitStock, viewMode]);

  const handlePresetChange = (nextPreset: string) => {
    if (['bluesky', 'ipo', 'multiple'].includes(nextPreset) && !user) {
      openAuthModal('signup', 'Sign up free to unlock all preset and combined screens.');
      return;
    }
    setSearchParams({ preset: nextPreset });
  };

  const handleViewSwitch = (nextView: 'cards' | 'list' | 'split') => {
    if ((nextView === 'list' || nextView === 'split') && !user) {
      openAuthModal('signup', 'Sign up free to use List and Split screener views.');
      return;
    }
    setViewMode(nextView);
  };

  return (
    <div className="bp-page">
      {/* Top Filter Strip */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 16 }}>
        <select
          className="bp-select"
          value={preset}
          onChange={(e) => handlePresetChange(e.target.value)}
          style={{ fontWeight: 600 }}
        >
          <option value="vcp">VCP</option>
          <option value="myb">Multi-year breakouts</option>
          <option value="all">Create your own screen</option>
          <option value="bluesky">Blue sky {!user ? '🔒' : ''}</option>
          <option value="ipo">IPO base {!user ? '🔒' : ''}</option>
          <option value="multiple">Multiple screens {!user ? '🔒' : ''}</option>
        </select>

        <button
          type="button"
          className="bp-btn primary"
          onClick={() => {
            if (!user) openAuthModal('signup', 'Sign up free to customise screen filters and save your own screens.');
            else setFiltersOpen(true);
          }}
        >
          <SlidersHorizontal size={14} /> Filters
        </button>

        <input
          className="bp-input"
          placeholder="Find a stock in this screen"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={{ width: 210 }}
        />

        <select className="bp-select" value={industryFilter} onChange={(e) => setIndustryFilter(e.target.value)}>
          <option value="">All industries</option>
          {industries.map((ind) => (
            <option key={ind.slug} value={ind.name}>
              {ind.name}
            </option>
          ))}
        </select>

        <select className="bp-select" value={quadFilter} onChange={(e) => setQuadFilter(e.target.value)}>
          <option value="">All quadrants</option>
          <option value="Powering up">Powering up</option>
          <option value="Turning up">Turning up</option>
          <option value="Cooling off">Cooling off</option>
          <option value="Falling back">Falling back</option>
        </select>
      </div>

      {/* Stage Summary Box */}
      <div className="bp-card" style={{ padding: 22, marginBottom: 22 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div>
            <h1 style={{ margin: '0 0 4px', fontSize: 22 }}>
              {data ? `${data.counts.fresh} broke out in the last 5 sessions.` : `Loading ${PRESET_LABELS[preset] || preset}…`}
            </h1>
            <div style={{ fontSize: 13.5, color: 'var(--muted)' }}>
              Every setup this screen finds, at the stage it has reached — tap a stage to see the names.
            </div>
          </div>
          <span style={{ fontSize: 12.5, color: 'var(--accent)', fontWeight: 600 }}>Updated EOD · 26/11/2026</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.15fr) minmax(0, 1fr)', gap: 18 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
            {(
              [
                ['forming', 'Forming', 'pausing in a tight range under its lid', data?.counts.forming ?? 0],
                ['fresh', 'Fresh breakouts', 'cleared it in the last 5 sessions', data?.counts.fresh ?? 0],
                ['climbing', 'Climbing', 'broke out earlier — the breakout is holding', data?.counts.climbing ?? 0],
                ['played_out', 'Played out', 'per your played out criteria', data?.counts.played_out ?? 0],
              ] as const
            ).map(([id, label, sub, count]) => (
              <button
                key={id}
                type="button"
                onClick={() => setStage(id)}
                className="bp-card"
                style={{
                  padding: '14px 16px',
                  textAlign: 'left',
                  borderColor: stage === id ? 'var(--accent)' : 'var(--border)',
                  background: stage === id ? 'var(--accent-wash)' : 'var(--surface)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <strong style={{ fontSize: 24 }} className="tnum">{count}</strong>
                  <span style={{ fontSize: 11.5, color: stage === id ? 'var(--accent)' : 'var(--muted)' }}>tap to view ›</span>
                </div>
                <div style={{ fontWeight: 700, fontSize: 14, marginTop: 4 }}>{label}</div>
                <div style={{ fontSize: 12, color: 'var(--muted)', fontStyle: 'italic' }}>{sub}</div>
              </button>
            ))}
          </div>

          <div className="bp-card" style={{ padding: 14, background: 'var(--surface-2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <strong style={{ fontSize: 13.5 }}>What changed since last close</strong>
              <span className="bp-pill green" style={{ padding: '2px 8px', fontSize: 11.5 }}>Stage moves</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {(data?.feed || []).slice(0, 3).map((item) => (
                <button
                  key={item.isin}
                  type="button"
                  onClick={() => openStockDrawer(item.slug)}
                  className="bp-card"
                  style={{ padding: '9px 12px', textAlign: 'left', display: 'flex', justifyContent: 'space-between', gap: 10 }}
                >
                  <div style={{ fontSize: 12.5, lineHeight: 1.45 }}>
                    <strong>{item.name}</strong> {item.event}
                  </div>
                  <div className="tnum" style={{ fontSize: 12, fontWeight: 600, color: item.changePct >= 0 ? 'var(--green)' : 'var(--red)', whiteSpace: 'nowrap' }}>
                    ₹{item.price.toLocaleString('en-IN')} {item.changePct >= 0 ? '+' : ''}
                    {item.changePct}%
                  </div>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                if (!user) openAuthModal('signup', 'Sign up free to view the full stage-moves feed.');
                else setFullFeedOpen(true);
              }}
              style={{ marginTop: 10, border: 'none', background: 'none', color: 'var(--accent)', fontSize: 12.5, fontWeight: 600, padding: 0 }}
            >
              Show the full feed ›
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14, paddingTop: 12, borderTop: '1px solid var(--border)', fontSize: 12.5, color: 'var(--muted)' }}>
          <span>
            Every liquid stock, scanned every day · <Link to="/how-it-works" style={{ color: 'var(--accent)', fontWeight: 600 }}>how we find these →</Link>
          </span>
          <Link to="/backtest" className="bp-btn" style={{ padding: '5px 12px', fontSize: 12.5 }}>
            Backtest ›
          </Link>
        </div>
      </div>

      {/* Results Header & View Controls */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <h2 style={{ margin: 0, fontSize: 20 }}>
            {stage === 'forming' ? 'Forming — on watch' : stage === 'fresh' ? 'Fresh breakouts' : stage === 'climbing' ? 'Climbing' : 'Played out'}
          </h2>
          <span className="bp-pill tnum">{data?.total ?? 0}</span>
          <button
            type="button"
            className="bp-btn"
            style={{ padding: '5px 10px' }}
            onClick={() => openAuthModal('signup', 'Sign up free to export screener results.')}
            title="Download CSV"
          >
            <Download size={14} />
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div className="bp-seg">
            <button type="button" className={viewMode === 'cards' ? 'active' : ''} onClick={() => handleViewSwitch('cards')}>
              <LayoutGrid size={13} /> Cards
            </button>
            <button type="button" className={viewMode === 'list' ? 'active' : ''} onClick={() => handleViewSwitch('list')}>
              <List size={13} /> List {!user ? <Lock size={11} /> : null}
            </button>
            <button type="button" className={viewMode === 'split' ? 'active' : ''} onClick={() => handleViewSwitch('split')}>
              Split {!user ? <Lock size={11} /> : null}
            </button>
          </div>

          <select className="bp-select" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="rs">Sort: RS rating</option>
            <option value="mcap">Sort: Market cap</option>
            <option value="gain">Sort: 1d gain</option>
            <option value="turnover">Sort: Turnover</option>
            <option value="boDate">Sort: Breakout date</option>
          </select>
        </div>
      </div>

      {errorMsg && (
        <div className="bp-card" style={{ padding: 20, color: 'var(--red)', marginBottom: 16 }}>
          {errorMsg}
        </div>
      )}

      {/* Views */}
      {viewMode === 'cards' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(460px, 1fr))', gap: 16 }}>
          {(data?.stocks || []).map((s) => (
            <ScreenStockCard key={s.isin} stock={s} />
          ))}
        </div>
      )}

      {viewMode === 'list' && (
        <div className="bp-card bp-table-wrap">
          <table className="bp-table tnum">
            <thead>
              <tr>
                <th>Stock</th>
                <th>Mcap</th>
                <th>RS</th>
                <th>BO date</th>
                <th>BO through</th>
                <th>BO volume</th>
                <th>BO CIR</th>
                <th>1d gain</th>
                <th>1d turnover</th>
              </tr>
            </thead>
            <tbody>
              {(data?.stocks || []).map((s) => (
                <tr key={s.isin} style={{ cursor: 'pointer' }} onClick={() => openStockDrawer(s.slug)}>
                  <td>
                    <strong>{s.name}</strong>
                    <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{s.symbol} · {s.earnings}</div>
                  </td>
                  <td>₹{(s.mcapCr / 1000).toFixed(1)}K cr</td>
                  <td>{s.rs}</td>
                  <td>{s.boDate}</td>
                  <td>{s.boThroughPct}%</td>
                  <td>{s.boVol}×</td>
                  <td>{s.boCir}</td>
                  <td style={{ color: s.changePct >= 0 ? 'var(--green)' : 'var(--red)', fontWeight: 600 }}>
                    {s.changePct >= 0 ? '+' : ''}
                    {s.changePct}%
                  </td>
                  <td>{s.turnoverCr}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {viewMode === 'split' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(280px, 1fr) minmax(0, 1.5fr)', gap: 16 }}>
          <div className="bp-card" style={{ maxHeight: 540, overflowY: 'auto' }}>
            {(data?.stocks || []).map((s) => (
              <button
                key={s.isin}
                type="button"
                onClick={() => setSelectedSplitStock(s)}
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  border: 'none',
                  borderBottom: '1px solid var(--border)',
                  background: selectedSplitStock?.isin === s.isin ? 'var(--accent-wash)' : 'transparent',
                  display: 'flex',
                  justifyContent: 'space-between',
                  textAlign: 'left',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13.5 }}>{s.name}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{s.symbol} · RS {s.rs}</div>
                </div>
                <div className="tnum" style={{ fontSize: 13, fontWeight: 600, color: s.changePct >= 0 ? 'var(--green)' : 'var(--red)' }}>
                  ₹{s.price.toLocaleString('en-IN')} ({s.changePct >= 0 ? '+' : ''}{s.changePct}%)
                </div>
              </button>
            ))}
          </div>
          {selectedSplitStock && (
            <div className="bp-card" style={{ padding: 18 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <div>
                  <strong style={{ fontSize: 18 }}>{selectedSplitStock.name}</strong>
                  <span className="mono" style={{ marginLeft: 8, color: 'var(--muted)', fontSize: 12.5 }}>{selectedSplitStock.symbol}</span>
                </div>
                <button type="button" className="bp-btn" onClick={() => openStockDrawer(selectedSplitStock.slug)}>
                  Full details ›
                </button>
              </div>
              <StockChart bars={splitBars} bases={splitBases} pivot={selectedSplitStock.pivot} rs={selectedSplitStock.rs} height={360} />
            </div>
          )}
        </div>
      )}

      {/* Filter Drawer (Member-gated) */}
      {filtersOpen && (
        <div className="bp-backdrop" onClick={() => setFiltersOpen(false)}>
          <aside className="bp-drawer narrow" onClick={(e) => e.stopPropagation()} style={{ padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <h2 style={{ margin: 0 }}>Screen</h2>
              <button type="button" onClick={() => setFiltersOpen(false)} style={{ border: 'none', background: 'none' }}>
                <X size={20} />
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)', marginBottom: 6 }}>SIZE & LIQUIDITY</div>
                <label style={{ display: 'block', fontSize: 13.5, marginBottom: 6 }}>
                  Min Market Cap: <strong>₹{minMcap}cr</strong>
                </label>
                <input
                  type="range"
                  min={0}
                  max={50000}
                  step={500}
                  value={minMcap}
                  onChange={(e) => setMinMcap(Number(e.target.value))}
                  style={{ width: '100%', accentColor: 'var(--accent)' }}
                />
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)', marginBottom: 6 }}>STRENGTH</div>
                <label style={{ display: 'block', fontSize: 13.5, marginBottom: 6 }}>
                  Min RS rating: <strong>{minRs}</strong>
                </label>
                <input
                  type="range"
                  min={0}
                  max={95}
                  step={5}
                  value={minRs}
                  onChange={(e) => setMinRs(Number(e.target.value))}
                  style={{ width: '100%', accentColor: 'var(--accent)' }}
                />
              </div>
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: 16 }}>
                <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Save as new screen</div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    className="bp-input"
                    style={{ flex: 1 }}
                    placeholder="My screen name"
                    value={saveScreenName}
                    onChange={(e) => setSaveScreenName(e.target.value)}
                  />
                  <button
                    type="button"
                    className="bp-btn primary"
                    onClick={async () => {
                      if (!saveScreenName.trim()) return;
                      await apiFetch('/api/screens', {
                        method: 'POST',
                        body: JSON.stringify({ name: saveScreenName.trim(), filters: { minRs, minMcap } }),
                      });
                      setSaveScreenName('');
                      setFiltersOpen(false);
                    }}
                  >
                    Save
                  </button>
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Full Feed Drawer */}
      {fullFeedOpen && (
        <div className="bp-backdrop" onClick={() => setFullFeedOpen(false)}>
          <aside className="bp-drawer narrow" onClick={(e) => e.stopPropagation()} style={{ padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h2 style={{ margin: 0 }}>What changed</h2>
              <button type="button" onClick={() => setFullFeedOpen(false)} style={{ border: 'none', background: 'none' }}>
                <X size={20} />
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {(data?.feed || []).map((item) => (
                <button
                  key={item.isin}
                  type="button"
                  className="bp-card"
                  style={{ padding: 12, textAlign: 'left' }}
                  onClick={() => {
                    setFullFeedOpen(false);
                    openStockDrawer(item.slug);
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <strong>{item.name}</strong>
                    <span className="bp-pill green" style={{ padding: '1px 8px', fontSize: 11 }}>{item.type}</span>
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--muted)' }}>{item.event}</div>
                </button>
              ))}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
