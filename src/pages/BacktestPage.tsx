import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Lock, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiFetch, ApiAuthError } from '../lib/api';
import { BacktestEquityChart } from '../components/Charts';
import { BaseBox, OhlcBar, StockChart } from '../components/StockChart';

interface BacktestTrade {
  isin: string;
  symbol: string;
  name: string;
  base: string;
  entryDate: string;
  entryPrice: number;
  exitDate: string;
  exitPrice: number;
  held: number;
  returnPct: number;
  endedBy: string;
}

interface BacktestPayload {
  isHouseVcp: boolean;
  summary: {
    screen: string;
    capital: number;
    finalValue: number;
    multiple: number;
    cagr: number;
    bestYear: string;
    worstYear: string;
    worstFall: string;
    trades: number;
    winRate: number;
    avgGain: string;
    avgLoss: string;
    avgTrade: string;
    profitFactor: number;
    cutoff: string;
  };
  equityCurve: { date: string; year: string; account: number; benchmark: number }[];
  trades: BacktestTrade[];
}

export function BacktestPage() {
  const { user, openAuthModal } = useApp();
  const [screen, setScreen] = useState('vcp');
  const [period, setPeriod] = useState('all');
  const [capital, setCapital] = useState('1000000');
  const [positions, setPositions] = useState('10');
  const [stopPct, setStopPct] = useState('8');
  const [riskPct, setRiskPct] = useState('1');
  const [moreOpen, setMoreOpen] = useState(false);
  const [chartTab, setChartTab] = useState<'day' | 'year'>('day');
  const [data, setData] = useState<BacktestPayload | null>(null);
  const [howOpen, setHowOpen] = useState(false);
  const [walkIdx, setWalkIdx] = useState<number | null>(null);
  const [walkBars, setWalkBars] = useState<OhlcBar[]>([]);
  const [walkBases, setWalkBases] = useState<BaseBox[]>([]);

  useEffect(() => {
    apiFetch<BacktestPayload>('/api/backtest_house')
      .then(setData)
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (walkIdx === null || !data?.trades[walkIdx]) return;
    const trade = data.trades[walkIdx];
    apiFetch<{ bars: OhlcBar[]; bases: BaseBox[] }>(`/api/ohlc/${trade.isin}`)
      .then((res) => {
        setWalkBars(res.bars || []);
        setWalkBases(res.bases || []);
      })
      .catch(() => {});
  }, [walkIdx, data]);

  const handleRunBacktest = async () => {
    if (!user) {
      openAuthModal('signup', 'Sign up free to run custom screens, stops, and position-sizing backtests.');
      return;
    }
    try {
      const res = await apiFetch<BacktestPayload>('/api/backtest_screen', {
        method: 'POST',
        body: JSON.stringify({ screen, period, capital: Number(capital), positions: Number(positions), stopPct: Number(stopPct), riskPct: Number(riskPct) }),
      });
      setData(res);
    } catch (err) {
      if (err instanceof ApiAuthError) openAuthModal('signin');
    }
  };

  return (
    <div className="bp-page">
      <div className="bp-page-hd">
        <div>
          <h1 className="bp-page-h1">Backtest</h1>
          <div style={{ fontSize: 13.5, color: 'var(--muted)' }}>
            Any screen, replayed across the record the way a real person would have traded it.
          </div>
        </div>
        <button type="button" className="bp-btn" onClick={() => setHowOpen(true)}>
          How this backtest works ›
        </button>
      </div>

      {!user && (
        <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 14 }}>
          Showing VCP on the standard settings. Other screens and settings run for members.
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(270px, 315px) minmax(0, 1fr)', gap: 20, alignItems: 'start' }}>
        {/* Left Settings Sidebar */}
        <aside className="bp-card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <label style={{ fontSize: 12, color: 'var(--muted)', display: 'block', marginBottom: 4 }}>Screen</label>
            <select className="bp-select" style={{ width: '100%' }} value={screen} onChange={(e) => setScreen(e.target.value)}>
              <option value="vcp">VCP</option>
              <option value="bluesky">Blue sky</option>
              <option value="myb">Multi-year breakouts</option>
              <option value="ipo">IPO base</option>
            </select>
          </div>
          <div>
            <label style={{ fontSize: 12, color: 'var(--muted)', display: 'block', marginBottom: 4 }}>Period</label>
            <select className="bp-select" style={{ width: '100%' }} value={period} onChange={(e) => setPeriod(e.target.value)}>
              <option value="all">Apr 2016 – Oct 2026 (all history)</option>
              <option value="5y">Last 5 years</option>
              <option value="3y">Last 3 years</option>
            </select>
          </div>

          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)', marginBottom: 8 }}>YOUR RULES</div>
            <label style={{ fontSize: 12, color: 'var(--muted)' }}>Stop % below entry</label>
            <input className="bp-input" style={{ width: '100%', marginTop: 4 }} value={stopPct} onChange={(e) => setStopPct(e.target.value)} />
          </div>

          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)', marginBottom: 8 }}>YOUR ACCOUNT</div>
            <label style={{ fontSize: 12, color: 'var(--muted)' }}>Capital (₹)</label>
            <input className="bp-input" style={{ width: '100%', marginTop: 4, marginBottom: 8 }} value={capital} onChange={(e) => setCapital(e.target.value)} />
            <label style={{ fontSize: 12, color: 'var(--muted)' }}>Positions at a time</label>
            <input className="bp-input" style={{ width: '100%', marginTop: 4, marginBottom: 8 }} value={positions} onChange={(e) => setPositions(e.target.value)} />
            <label style={{ fontSize: 12, color: 'var(--muted)' }}>Risk per trade (%)</label>
            <input className="bp-input" style={{ width: '100%', marginTop: 4 }} value={riskPct} onChange={(e) => setRiskPct(e.target.value)} />
          </div>

          <button
            type="button"
            onClick={() => setMoreOpen(!moreOpen)}
            style={{ border: 'none', background: 'none', color: 'var(--accent)', fontSize: 12.5, textAlign: 'left', padding: 0 }}
          >
            {moreOpen ? 'Fewer settings ▴' : 'More settings ▾'}
          </button>

          {moreOpen && (
            <div style={{ fontSize: 12.5, color: 'var(--muted)', background: 'var(--surface-2)', padding: 10, borderRadius: 8 }}>
              Squat exit: enabled · Chase limit: 5% · Break-even stop: at +10%
            </div>
          )}

          <button type="button" className="bp-btn primary" onClick={handleRunBacktest}>
            {!user && <Lock size={13} />} Run backtest ›
          </button>
        </aside>

        {/* Right Results */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {data && (
            <>
              <div className="bp-card tnum" style={{ padding: 22 }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 14, marginBottom: 18 }}>
                  <span style={{ color: 'var(--muted)', fontSize: 16 }}>
                    ₹{data.summary.capital.toLocaleString('en-IN')} →
                  </span>
                  <strong style={{ fontSize: 32, letterSpacing: '-0.02em' }}>
                    ₹{data.summary.finalValue.toLocaleString('en-IN')}
                  </strong>
                  <span className="bp-pill green" style={{ fontWeight: 700 }}>
                    {data.summary.multiple}×
                  </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 14, marginBottom: 16 }}>
                  <div>
                    <strong style={{ fontSize: 20, color: 'var(--green)' }}>+{data.summary.cagr}%</strong>
                    <div style={{ fontSize: 11, color: 'var(--muted)' }}>GREW / YR (CAGR)</div>
                  </div>
                  <div>
                    <strong style={{ fontSize: 20, color: 'var(--green)' }}>{data.summary.bestYear}</strong>
                    <div style={{ fontSize: 11, color: 'var(--muted)' }}>BEST YEAR '17</div>
                  </div>
                  <div>
                    <strong style={{ fontSize: 20, color: 'var(--red)' }}>{data.summary.worstYear}</strong>
                    <div style={{ fontSize: 11, color: 'var(--muted)' }}>WORST YEAR '26</div>
                  </div>
                  <div>
                    <strong style={{ fontSize: 20, color: 'var(--red)' }}>{data.summary.worstFall}</strong>
                    <div style={{ fontSize: 11, color: 'var(--muted)' }}>WORST FALL</div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 14, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
                  <div>
                    <strong>{data.summary.trades}</strong>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>trades</div>
                  </div>
                  <div>
                    <strong>{data.summary.winRate}%</strong>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>won</div>
                  </div>
                  <div>
                    <strong style={{ color: 'var(--green)' }}>{data.summary.avgGain}</strong>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>average gain</div>
                  </div>
                  <div>
                    <strong style={{ color: 'var(--red)' }}>{data.summary.avgLoss}</strong>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>average loss</div>
                  </div>
                  <div>
                    <strong>{data.summary.profitFactor}</strong>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>profit factor</div>
                  </div>
                </div>
              </div>

              <div className="bp-card" style={{ padding: 20 }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, gap: 10 }}>
                  <strong>The account against a benchmark</strong>
                  <div className="bp-seg dark-active">
                    <button type="button" className={chartTab === 'day' ? 'active' : ''} onClick={() => setChartTab('day')}>
                      Day by day
                    </button>
                    <button type="button" className={chartTab === 'year' ? 'active' : ''} onClick={() => setChartTab('year')}>
                      Year by year
                    </button>
                  </div>
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--muted)', marginBottom: 10 }}>
                  <span style={{ color: 'var(--green)', fontWeight: 700 }}>■ Account {data.summary.multiple}×</span> ·{' '}
                  <span>■ Nifty 500 3.38× (log scale)</span>
                </div>
                <BacktestEquityChart curve={data.equityCurve} />
              </div>

              <div className="bp-card" style={{ padding: 20 }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                  <div>
                    <strong>The trades taken</strong>
                    <span style={{ fontSize: 12.5, color: 'var(--muted)', marginLeft: 8 }}>
                      — {data.summary.trades} trades · tap a trade to see it on the chart
                    </span>
                  </div>
                  <button
                    type="button"
                    className="bp-btn primary"
                    onClick={() => {
                      if (!user) openAuthModal('signup', 'Sign up free to walk through every trade on the chart.');
                      else setWalkIdx(0);
                    }}
                  >
                    Walk through every trade on the chart ›
                  </button>
                </div>

                <div className="bp-table-wrap">
                  <table className="bp-table tnum">
                    <thead>
                      <tr>
                        <th>Stock</th>
                        <th>The base</th>
                        <th>Entry</th>
                        <th>Exit</th>
                        <th>Held</th>
                        <th>Return</th>
                        <th>Ended by</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.trades.map((tr, i) => (
                        <tr
                          key={`${tr.isin}-${i}`}
                          style={{ cursor: 'pointer' }}
                          onClick={() => {
                            if (!user) openAuthModal('signup', 'Sign up free to inspect individual backtest trades.');
                            else setWalkIdx(i);
                          }}
                        >
                          <td>
                            <strong>{tr.symbol}</strong>
                            <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{tr.name}</div>
                          </td>
                          <td style={{ fontSize: 12.5 }}>{tr.base}</td>
                          <td>
                            {tr.entryDate}
                            <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>₹{tr.entryPrice.toLocaleString('en-IN')}</div>
                          </td>
                          <td>
                            {tr.exitDate}
                            <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>₹{tr.exitPrice.toLocaleString('en-IN')}</div>
                          </td>
                          <td>{tr.held}</td>
                          <td style={{ color: tr.returnPct >= 0 ? 'var(--green)' : 'var(--red)', fontWeight: 600 }}>
                            {tr.returnPct >= 0 ? '+' : ''}
                            {tr.returnPct}%
                          </td>
                          <td>{tr.endedBy}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Trade Walkthrough Overlay */}
      {walkIdx !== null && data?.trades[walkIdx] && (
        <div className="bp-modal-overlay" role="dialog" aria-label="Trade walkthrough">
          <div style={{ maxWidth: 1240, margin: '0 auto', padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <button type="button" className="bp-btn" onClick={() => setWalkIdx(null)}>
                  <ChevronLeft size={15} /> Back
                </button>
                <strong style={{ fontSize: 18 }}>{data.trades[walkIdx].name}</strong>
                <span className="mono" style={{ color: 'var(--muted)' }}>{data.trades[walkIdx].symbol}</span>
                <span className="bp-pill green">Backtest</span>
              </div>
              <button type="button" className="bp-btn" onClick={() => setWalkIdx(null)}>
                <X size={16} />
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 310px', gap: 18 }}>
              <div className="bp-card" style={{ padding: 18 }}>
                <StockChart
                  bars={walkBars}
                  bases={walkBases}
                  height={400}
                  timeframe="6M"
                  entryPrice={data.trades[walkIdx].entryPrice}
                  exitPrice={data.trades[walkIdx].exitDate !== 'Open' ? data.trades[walkIdx].exitPrice : undefined}
                />
              </div>

              <div className="bp-card" style={{ padding: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <button type="button" className="bp-btn" disabled={walkIdx <= 0} onClick={() => setWalkIdx(walkIdx - 1)}>
                    ‹ Previous
                  </button>
                  <span style={{ fontSize: 12.5, color: 'var(--muted)' }}>
                    {walkIdx + 1} of {data.trades.length}
                  </span>
                  <button
                    type="button"
                    className="bp-btn"
                    disabled={walkIdx >= data.trades.length - 1}
                    onClick={() => setWalkIdx(walkIdx + 1)}
                  >
                    Next ›
                  </button>
                </div>

                <div style={{ fontSize: 13, display: 'flex', flexDirection: 'column', gap: 8 }} className="tnum">
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--muted)' }}>Entry</span>
                    <strong>{data.trades[walkIdx].entryDate} · ₹{data.trades[walkIdx].entryPrice}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--muted)' }}>Exit</span>
                    <strong>{data.trades[walkIdx].exitDate} · ₹{data.trades[walkIdx].exitPrice}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--muted)' }}>Result</span>
                    <strong style={{ color: data.trades[walkIdx].returnPct >= 0 ? 'var(--green)' : 'var(--red)' }}>
                      {data.trades[walkIdx].returnPct >= 0 ? '+' : ''}
                      {data.trades[walkIdx].returnPct}%
                    </strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--muted)' }}>Ended by</span>
                    <strong>{data.trades[walkIdx].endedBy}</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {howOpen && (
        <div className="bp-dialog-backdrop" onClick={() => setHowOpen(false)}>
          <div className="bp-dialog" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h2 style={{ margin: 0, fontSize: 20 }}>How this backtest works</h2>
              <button type="button" onClick={() => setHowOpen(false)} style={{ border: 'none', background: 'none' }}>
                <X size={20} />
              </button>
            </div>
            <p style={{ color: 'var(--muted)', lineHeight: 1.6 }}>
              Every trading day since April 2016 is replayed sequentially with zero lookahead. Positions enter at the
              pivot breakout, size strictly by account risk and stock liquidity turnover caps, honour intraday stop
              losses, and trail with the selected moving average.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
