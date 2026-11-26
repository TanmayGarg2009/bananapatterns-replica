import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, ChevronDown, ChevronLeft, ChevronRight, Lock, Megaphone, Share2, Star, StickyNote, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiFetch, ApiAuthError } from '../lib/api';
import { BaseBox, OhlcBar, StockChart } from './StockChart';

interface StockDetailPayload {
  stock: {
    isin: string;
    slug: string;
    name: string;
    symbol: string;
    exchanges: string[];
    band: string;
    industry: string;
    subgroup: string;
    indices: string[];
    price: number;
    changePct: number;
    mcapCr: number;
    turnoverCr: number;
    rs: number;
    quad: string;
    pivot: number;
    earnings: string;
  };
  industrySlug: string;
  bases: {
    base: string;
    pivot: number;
    breakoutDate: string;
    marketCapCr: number;
    baseAge: string;
    maxDepthPct: string;
    tighteningRatio: string;
    volDryUp: string;
  }[];
  measures: { label: string; stock: string; industry: string; subgroup: string }[];
  peers: { rank: number; isin: string; slug: string; name: string; symbol: string; rs: number; quad: string; masked: boolean }[];
  totalIndustryPeers: number;
}

export function StockDrawer() {
  const { activeDrawerSlug, closeStockDrawer, openStockDrawer, user, openAuthModal, watchlists, toggleStar, notes, saveNote } = useApp();
  const [detail, setDetail] = useState<StockDetailPayload | null>(null);
  const [bars, setBars] = useState<OhlcBar[]>([]);
  const [baseBoxes, setBaseBoxes] = useState<BaseBox[]>([]);
  const [loading, setLoading] = useState(false);

  const [exchange, setExchange] = useState<'NSE' | 'BSE'>('NSE');
  const [timeframe, setTimeframe] = useState('Fit');
  const [granularity, setGranularity] = useState<'Daily' | 'Weekly' | 'Monthly'>('Daily');
  const [showBases, setShowBases] = useState(true);
  const [showAnn, setShowAnn] = useState(false);
  const [showMa50, setShowMa50] = useState(true);
  const [showMa200, setShowMa200] = useState(true);
  const [showEma21, setShowEma21] = useState(false);
  const [showRs, setShowRs] = useState(false);
  const [tab, setTab] = useState<'bases' | 'measures' | 'peers'>('bases');
  const [subView, setSubView] = useState<'main' | 'announcements' | 'stage_moves' | 'stock_bt'>('main');
  const [notesOpen, setNotesOpen] = useState(false);
  const [noteDraft, setNoteDraft] = useState('');
  const [copied, setCopied] = useState(false);

  // Sub-view data
  const [annItems, setAnnItems] = useState<{ id: string; filedLabel: string; filedTime: string; badge: string; aiSummary: string }[]>([]);
  const [stageMoves, setStageMoves] = useState<{ summary: string; moves: { base: string; date: string; pivot: number; abovePct: number; summary?: string; events: { date: string; label: string; color: string; text: string }[] }[] } | null>(null);
  const [expandedMove, setExpandedMove] = useState<string>('B10');
  const [btStop, setBtStop] = useState('8');
  const [stockBt, setStockBt] = useState<{ summary: { trades: number; winRate: number; totalReturnPct: number; maxDrawdownPct: number }; trades: { entryDate: string; entryPrice: number; exitDate: string; exitPrice: number; returnPct: number; reason: string }[] } | null>(null);

  useEffect(() => {
    if (!activeDrawerSlug) return;
    setLoading(true);
    setSubView('main');
    setTab('bases');
    setDetail(null);

    apiFetch<StockDetailPayload>(`/api/stock/${activeDrawerSlug}`)
      .then((res) => {
        setDetail(res);
        setNoteDraft(notes[res.stock.isin] || '');
        return apiFetch<{ bars: OhlcBar[]; bases: BaseBox[] }>(`/api/ohlc/${res.stock.isin}`);
      })
      .then((ohlc) => {
        setBars(ohlc.bars || []);
        setBaseBoxes(ohlc.bases || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [activeDrawerSlug, user]);

  if (!activeDrawerSlug) return null;

  const isStarred = detail ? watchlists.some((w) => w.isins.includes(detail.stock.isin)) : false;

  const openAnnouncements = async () => {
    if (!user) {
      openAuthModal('signup', 'Sign up free to read full corporate announcement timelines.');
      return;
    }
    if (!detail) return;
    try {
      const res = await apiFetch<{ items: typeof annItems }>(`/api/ann?isins=${detail.stock.isin}`);
      setAnnItems(res.items || []);
      setSubView('announcements');
    } catch (err) {
      if (err instanceof ApiAuthError) openAuthModal('signin');
    }
  };

  const openStageMoves = async () => {
    if (!user) {
      openAuthModal('signup', 'Sign up free to view 12-month stage move timelines.');
      return;
    }
    if (!detail) return;
    try {
      const res = await apiFetch<typeof stageMoves>(`/api/stage_moves/${detail.stock.isin}`);
      setStageMoves(res);
      setSubView('stage_moves');
    } catch (err) {
      if (err instanceof ApiAuthError) openAuthModal('signin');
    }
  };

  const runStockBacktest = async (stopVal = btStop) => {
    if (!user) {
      openAuthModal('signup', 'Sign up free to run single-stock backtests.');
      return;
    }
    if (!detail) return;
    try {
      const res = await apiFetch<typeof stockBt>(`/api/stock_bt/${detail.stock.isin}?stop=${stopVal}`);
      setStockBt(res);
      setSubView('stock_bt');
    } catch (err) {
      if (err instanceof ApiAuthError) openAuthModal('signin');
    }
  };

  // Full-screen Stock Backtest overlay
  if (subView === 'stock_bt' && detail) {
    return (
      <div className="bp-modal-overlay" role="dialog" aria-label="Stock backtest">
        <div style={{ maxWidth: 1220, margin: '0 auto', padding: '16px 24px 48px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <button type="button" className="bp-btn" onClick={() => setSubView('main')}>
                <ChevronLeft size={16} /> Back
              </button>
              <strong style={{ fontSize: 18 }}>{detail.stock.name}</strong>
              <span className="mono" style={{ color: 'var(--muted)', fontSize: 13 }}>{detail.stock.symbol}</span>
              <span className="bp-pill green">Stock backtest</span>
            </div>
            <button type="button" className="bp-btn" onClick={closeStockDrawer}>
              <X size={16} />
            </button>
          </div>

          <div className="bp-card" style={{ padding: 20, marginBottom: 18 }}>
            <StockChart
              bars={bars}
              bases={baseBoxes}
              pivot={detail.stock.pivot}
              rs={detail.stock.rs}
              height={320}
              timeframe={timeframe}
              granularity={granularity}
              showBases={showBases}
              showMa50={showMa50}
              showMa200={showMa200}
              entryPrice={stockBt?.trades[0]?.entryPrice}
            />
          </div>

          <div className="bp-card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'flex-end', marginBottom: 18 }}>
              <div>
                <div style={{ fontSize: 11.5, color: 'var(--muted)', marginBottom: 4 }}>Stop % below entry</div>
                <input className="bp-input" style={{ width: 90 }} value={btStop} onChange={(e) => setBtStop(e.target.value)} />
              </div>
              <button type="button" className="bp-btn primary" onClick={() => runStockBacktest(btStop)}>
                Run backtest ›
              </button>
              {stockBt && (
                <div style={{ display: 'flex', gap: 20, marginLeft: 'auto' }} className="tnum">
                  <div>
                    <div style={{ fontSize: 11, color: 'var(--muted)' }}>TRADES</div>
                    <strong>{stockBt.summary.trades}</strong>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: 'var(--muted)' }}>WIN RATE</div>
                    <strong>{stockBt.summary.winRate}%</strong>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: 'var(--muted)' }}>TOTAL RETURN</div>
                    <strong style={{ color: 'var(--green)' }}>+{stockBt.summary.totalReturnPct}%</strong>
                  </div>
                </div>
              )}
            </div>

            {stockBt && (
              <div className="bp-table-wrap">
                <table className="bp-table">
                  <thead>
                    <tr>
                      <th>Entry date</th>
                      <th>Entry price</th>
                      <th>Exit date</th>
                      <th>Exit price</th>
                      <th>Return</th>
                      <th>Ended by</th>
                    </tr>
                  </thead>
                  <tbody className="tnum">
                    {stockBt.trades.map((tr, i) => (
                      <tr key={i}>
                        <td>{tr.entryDate}</td>
                        <td>₹{tr.entryPrice.toLocaleString('en-IN')}</td>
                        <td>{tr.exitDate}</td>
                        <td>₹{tr.exitPrice.toLocaleString('en-IN')}</td>
                        <td style={{ color: tr.returnPct >= 0 ? 'var(--green)' : 'var(--red)', fontWeight: 600 }}>
                          {tr.returnPct >= 0 ? '+' : ''}
                          {tr.returnPct}%
                        </td>
                        <td>{tr.reason}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bp-backdrop" onClick={closeStockDrawer}>
      <aside className="bp-drawer" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Stock details">
        {loading || !detail ? (
          <div style={{ padding: 40, color: 'var(--muted)' }}>Reading the record...</div>
        ) : (
          <div style={{ padding: '18px 24px 40px' }}>
            {/* Top Toolbar */}
            <div style={{ display: 'flex', flexWrap: 'nowrap', alignItems: 'center', gap: 6, marginBottom: 16, overflowX: 'auto' }}>
              <button type="button" className="bp-btn" style={{ whiteSpace: 'nowrap', padding: '6px 11px', fontSize: 13 }} onClick={() => runStockBacktest()}>
                Stock backtest ›
              </button>
              <button type="button" className="bp-btn" style={{ whiteSpace: 'nowrap', padding: '6px 11px', fontSize: 13 }} onClick={openStageMoves}>
                Stage moves
              </button>
              <button type="button" className="bp-btn" style={{ whiteSpace: 'nowrap', padding: '6px 11px', fontSize: 13 }} onClick={openAnnouncements}>
                <Megaphone size={14} /> Announcements
              </button>
              <span style={{ fontSize: 12, color: 'var(--muted)', marginLeft: 'auto', whiteSpace: 'nowrap' }}>{detail.stock.earnings}</span>
              <button
                type="button"
                className="bp-btn"
                style={{ whiteSpace: 'nowrap', padding: '6px 10px', fontSize: 13 }}
                onClick={() => {
                  navigator.clipboard?.writeText(`${window.location.origin}/stock/${detail.stock.slug}`);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1800);
                }}
              >
                <Share2 size={14} /> {copied ? 'Copied' : 'Share'}
              </button>
              <button
                type="button"
                aria-label="Close drawer"
                onClick={closeStockDrawer}
                style={{ border: 'none', background: 'none', color: 'var(--muted)', padding: 4, flexShrink: 0 }}
              >
                <X size={20} />
              </button>
            </div>

            {subView === 'announcements' && (
              <div>
                <button type="button" className="bp-btn" style={{ marginBottom: 16 }} onClick={() => setSubView('main')}>
                  ‹ Back to the stock
                </button>
                <h2 style={{ margin: '0 0 12px', fontSize: 20 }}>Corporate announcements — {detail.stock.name}</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {annItems.map((a) => (
                    <div key={a.id} className="bp-card" style={{ padding: 14 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                        <span className="bp-pill blue">{a.badge}</span>
                        <span style={{ fontSize: 12, color: 'var(--muted)' }}>
                          {a.filedLabel} · {a.filedTime}
                        </span>
                      </div>
                      <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.55 }}>{a.aiSummary}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {subView === 'stage_moves' && stageMoves && (
              <div>
                <button type="button" className="bp-btn" style={{ marginBottom: 16 }} onClick={() => setSubView('main')}>
                  ‹ Back to the stock
                </button>
                <h2 style={{ margin: '0 0 4px', fontSize: 20 }}>{detail.stock.name}</h2>
                <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 14 }}>Stage moves · the last 12 months</div>
                <p style={{ fontSize: 13.5, color: 'var(--muted)', marginBottom: 18 }}>{stageMoves.summary}</p>
                {stageMoves.moves.map((m) => {
                  const open = expandedMove === m.base;
                  return (
                    <div key={m.base} className="bp-card" style={{ marginBottom: 10, padding: 14 }}>
                      <button
                        type="button"
                        onClick={() => setExpandedMove(open ? '' : m.base)}
                        style={{
                          width: '100%',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          border: 'none',
                          background: 'transparent',
                          padding: 0,
                          textAlign: 'left',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          {open ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                          <span style={{ color: 'var(--muted)', fontSize: 13 }}>{m.date}</span>
                          <strong>Broke out at ₹{m.pivot.toLocaleString('en-IN')}</strong>
                          <span style={{ fontSize: 12, color: 'var(--muted)' }}>{m.base}</span>
                        </div>
                        <span style={{ color: 'var(--green)', fontWeight: 600, fontSize: 13 }}>
                          now {m.abovePct}% above
                        </span>
                      </button>
                      {open && m.events.length > 0 && (
                        <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border)' }}>
                          {m.summary && <p style={{ fontSize: 13, color: 'var(--muted)', marginTop: 0 }}>{m.summary}</p>}
                          {m.events.map((ev, idx) => (
                            <div key={idx} style={{ display: 'grid', gridTemplateColumns: '64px 96px 1fr', gap: 10, padding: '6px 0', fontSize: 13 }}>
                              <span style={{ color: 'var(--muted)' }}>{ev.date}</span>
                              <strong style={{ color: ev.color === 'green' ? 'var(--green)' : ev.color === 'amber' ? 'var(--banana-ink)' : 'var(--ink)' }}>
                                ● {ev.label}
                              </strong>
                              <span>{ev.text}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {subView === 'main' && (
              <>
                {/* Company Title */}
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <h2 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>{detail.stock.name}</h2>
                  <span className="mono" style={{ color: 'var(--muted)', fontSize: 13.5 }}>{detail.stock.symbol}</span>
                  <div className="bp-seg">
                    <button type="button" className={exchange === 'NSE' ? 'active' : ''} onClick={() => setExchange('NSE')}>
                      NSE
                    </button>
                    {detail.stock.exchanges.includes('BSE') && (
                      <button type="button" className={exchange === 'BSE' ? 'active' : ''} onClick={() => setExchange('BSE')}>
                        BSE
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    className="bp-btn"
                    style={{ padding: '5px 8px' }}
                    title="Add to watchlist"
                    onClick={() => toggleStar(detail.stock.isin)}
                  >
                    <Star size={15} fill={isStarred ? '#ffc926' : 'none'} color={isStarred ? '#d99200' : 'var(--muted)'} />
                  </button>
                  <button
                    type="button"
                    className="bp-btn"
                    style={{ padding: '5px 10px' }}
                    onClick={() => {
                      if (!user) {
                        openAuthModal('signup', 'Sign up free to save private notes on any stock.');
                      } else {
                        setNotesOpen(true);
                      }
                    }}
                  >
                    <StickyNote size={14} /> Notes
                  </button>
                  <span style={{ fontSize: 12.5, color: 'var(--muted)' }}>{detail.stock.band}</span>
                </div>

                {/* Industry & Index Chips */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10, fontSize: 12.5 }}>
                  <Link
                    to={`/industry/${detail.industrySlug}`}
                    onClick={closeStockDrawer}
                    style={{ color: 'var(--accent)', textDecoration: 'underline' }}
                  >
                    {detail.stock.industry}
                  </Link>
                  <span style={{ color: 'var(--faint)' }}>·</span>
                  <span style={{ color: 'var(--muted)' }}>{detail.stock.subgroup}</span>
                  {detail.stock.indices.slice(0, 3).map((ix) => (
                    <span key={ix} className="bp-pill" style={{ padding: '2px 9px', fontSize: 11.5 }}>
                      {ix}
                    </span>
                  ))}
                </div>

                {/* Price & Quadrant */}
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12, marginBottom: 16 }} className="tnum">
                  <strong style={{ fontSize: 18 }}>
                    ₹{detail.stock.price.toLocaleString('en-IN')}{' '}
                    <span style={{ color: detail.stock.changePct >= 0 ? 'var(--green)' : 'var(--red)' }}>
                      ({detail.stock.changePct >= 0 ? '+' : ''}
                      {detail.stock.changePct}%)
                    </span>
                  </strong>
                  <span style={{ fontSize: 13.5, color: 'var(--muted)' }}>
                    mcap ₹{(detail.stock.mcapCr / 1000).toFixed(1)}K cr · as of 26/11/26
                  </span>
                  <span className={`bp-pill ${detail.stock.quad === 'Powering up' ? 'green' : detail.stock.quad === 'Cooling off' ? 'amber' : 'blue'}`}>
                    <Activity size={13} /> {detail.stock.quad}
                  </span>
                </div>

                {/* Chart Controls */}
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 4, marginBottom: 12 }}>
                  {['Fit', '1W', '1M', '3M', '6M', 'YTD', '12M', '18M', '3Y', '5Y', 'Max'].map((tf) => (
                    <button
                      key={tf}
                      type="button"
                      className={`bp-pill ${timeframe === tf ? 'active' : ''}`}
                      style={{ padding: '4px 10px', fontSize: 12 }}
                      onClick={() => setTimeframe(tf)}
                    >
                      {tf}
                    </button>
                  ))}
                  <select
                    className="bp-select"
                    style={{ height: 30, fontSize: 12, marginLeft: 4 }}
                    value={granularity}
                    onChange={(e) => setGranularity(e.target.value as 'Daily' | 'Weekly' | 'Monthly')}
                  >
                    <option value="Daily">Daily</option>
                    <option value="Weekly">Weekly</option>
                    <option value="Monthly">Monthly</option>
                  </select>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginLeft: 'auto', fontSize: 12.5 }}>
                    <input type="checkbox" checked={showBases} onChange={(e) => setShowBases(e.target.checked)} />
                    Bases
                  </label>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginLeft: 8, fontSize: 12.5 }}>
                    <input type="checkbox" checked={showAnn} onChange={(e) => setShowAnn(e.target.checked)} />
                    Announcements
                  </label>
                </div>

                {/* Main Interactive Chart */}
                <div className="bp-card" style={{ padding: 14, marginBottom: 10 }}>
                  <StockChart
                    bars={bars}
                    bases={baseBoxes}
                    pivot={detail.stock.pivot}
                    rs={detail.stock.rs}
                    height={285}
                    timeframe={timeframe}
                    granularity={granularity}
                    showBases={showBases}
                    showMa50={showMa50}
                    showMa200={showMa200}
                    showEma21={showEma21}
                    showRs={showRs}
                  />
                </div>

                {/* MA Toggles & Marker Legend */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'center', fontSize: 12.5, marginBottom: 20 }}>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: 'var(--ch-dma50)' }}>
                    <input type="checkbox" checked={showMa50} onChange={(e) => setShowMa50(e.target.checked)} />
                    50 MA
                  </label>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: 'var(--ch-dma200)' }}>
                    <input type="checkbox" checked={showMa200} onChange={(e) => setShowMa200(e.target.checked)} />
                    200 MA
                  </label>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: 'var(--red)' }}>
                    <input type="checkbox" checked={showEma21} onChange={(e) => setShowEma21(e.target.checked)} />
                    21 EMA
                  </label>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: 'var(--mk-hve)' }}>
                    <input type="checkbox" checked={showRs} onChange={(e) => setShowRs(e.target.checked)} />
                    RS rating
                  </label>
                  <span className="bp-pill amber" style={{ padding: '2px 9px', fontSize: 11.5 }}>
                    ○ squat
                  </span>
                  <span className="bp-pill red" style={{ padding: '2px 9px', fontSize: 11.5 }}>
                    • failed poke
                  </span>
                </div>

                {/* Tabs */}
                <div style={{ display: 'flex', gap: 24, borderBottom: '1px solid var(--border)', marginBottom: 16 }}>
                  {(
                    [
                      ['bases', 'Base characteristics'],
                      ['measures', 'Stock measures'],
                      ['peers', 'Peers'],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setTab(id)}
                      style={{
                        border: 'none',
                        background: 'transparent',
                        padding: '10px 2px',
                        fontSize: 14,
                        fontWeight: tab === id ? 700 : 500,
                        color: tab === id ? 'var(--ink)' : 'var(--muted)',
                        borderBottom: tab === id ? '2px solid var(--accent)' : '2px solid transparent',
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {tab === 'bases' && (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                      <button
                        type="button"
                        className="bp-btn"
                        style={{ padding: '5px 12px', fontSize: 12.5 }}
                        onClick={() => openAuthModal('signup', 'Sign up free to customise table rows.')}
                      >
                        Edit rows
                      </button>
                      <span style={{ fontSize: 12, color: 'var(--muted)' }}>
                        Live and forming bases, and every breakout of the last 12 months
                      </span>
                    </div>
                    <div className="bp-table-wrap">
                      <table className="bp-table tnum">
                        <thead>
                          <tr>
                            <th>Metric</th>
                            {detail.bases.slice(0, 5).map((b) => (
                              <th key={b.base}>{b.base}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td style={{ color: 'var(--muted)' }}>Pivot (₹)</td>
                            {detail.bases.slice(0, 5).map((b) => (
                              <td key={b.base}>₹{b.pivot.toLocaleString('en-IN')}</td>
                            ))}
                          </tr>
                          <tr>
                            <td style={{ color: 'var(--muted)' }}>Breakout date</td>
                            {detail.bases.slice(0, 5).map((b) => (
                              <td key={b.base}>{b.breakoutDate}</td>
                            ))}
                          </tr>
                          <tr>
                            <td style={{ color: 'var(--muted)' }}>Market cap</td>
                            {detail.bases.slice(0, 5).map((b) => (
                              <td key={b.base}>₹{(b.marketCapCr / 1000).toFixed(1)}K cr</td>
                            ))}
                          </tr>
                          <tr>
                            <td style={{ color: 'var(--muted)' }}>Base age</td>
                            {detail.bases.slice(0, 5).map((b) => (
                              <td key={b.base}>{b.baseAge}</td>
                            ))}
                          </tr>
                          <tr>
                            <td style={{ color: 'var(--muted)' }}>Base max depth</td>
                            {detail.bases.slice(0, 5).map((b) => (
                              <td key={b.base}>{b.maxDepthPct}</td>
                            ))}
                          </tr>
                          <tr>
                            <td style={{ color: 'var(--muted)' }}>Tightening (ATR ratio)</td>
                            {detail.bases.slice(0, 5).map((b) => (
                              <td key={b.base}>{b.tighteningRatio}</td>
                            ))}
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {tab === 'measures' && (
                  <div className="bp-table-wrap">
                    <table className="bp-table tnum">
                      <thead>
                        <tr>
                          <th>Measure</th>
                          <th>{detail.stock.symbol}</th>
                          <th>Industry median</th>
                          <th>Subgroup median</th>
                        </tr>
                      </thead>
                      <tbody>
                        {detail.measures.map((m) => (
                          <tr key={m.label}>
                            <td style={{ color: 'var(--muted)' }}>{m.label}</td>
                            <td>
                              <strong>{m.stock}</strong>
                            </td>
                            <td>{m.industry}</td>
                            <td>{m.subgroup}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {tab === 'peers' && (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                      <span style={{ fontSize: 13.5, fontWeight: 600 }}>{detail.stock.industry}</span>
                      <span style={{ fontSize: 12.5, color: 'var(--muted)' }}>
                        {detail.totalIndustryPeers} names in industry
                      </span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 10 }}>
                      {detail.peers.map((p) => (
                        <button
                          key={p.isin}
                          type="button"
                          className="bp-card"
                          style={{ padding: '12px 14px', textAlign: 'left' }}
                          onClick={() => {
                            if (p.masked) {
                              openAuthModal('signup', 'Sign up free to view all industry peers unmasked.');
                            } else {
                              openStockDrawer(p.slug);
                            }
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span className={p.masked ? 'bp-blurred' : ''} style={{ fontWeight: 600, fontSize: 13.5 }}>
                              #{p.rank} {p.name}
                            </span>
                            {p.masked && <Lock size={13} color="var(--muted)" />}
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 12.5 }}>
                            <span style={{ color: 'var(--muted)' }}>RS {p.rs}</span>
                            <span className={`bp-pill ${p.quad === 'Powering up' ? 'green' : 'amber'}`} style={{ padding: '1px 8px', fontSize: 11.5 }}>
                              {p.quad}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {notesOpen && detail && (
          <div className="bp-dialog-backdrop" onClick={() => setNotesOpen(false)}>
            <div className="bp-dialog" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <strong>Notes on {detail.stock.name}</strong>
                <button type="button" onClick={() => setNotesOpen(false)} style={{ border: 'none', background: 'none' }}>
                  <X size={18} />
                </button>
              </div>
              <textarea
                rows={5}
                className="bp-input"
                style={{ width: '100%', height: 'auto', padding: 12 }}
                placeholder="Write anything about this stock"
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 12 }}>
                <button type="button" className="bp-btn" onClick={() => setNotesOpen(false)}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="bp-btn primary"
                  onClick={async () => {
                    await saveNote(detail.stock.isin, noteDraft);
                    setNotesOpen(false);
                  }}
                >
                  Save note
                </button>
              </div>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
