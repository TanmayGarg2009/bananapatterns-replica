import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, Plus, Search, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiFetch } from '../lib/api';
import { OhlcBar, BaseBox, StockChart } from '../components/StockChart';

const HERO_SLIDES = [
  { slug: 'shreeji-shipping-global', isin: 'INE0B2I01013', name: 'Shreeji Shipping Global', symbol: 'SHREEJISPG', pct: '+35.3%', bo: 'broke out 04/09/2026', meta: '5-week base · pivot ₹673 · RS 97', pivot: 673 },
  { slug: 'indo-count-industries', isin: 'INE483B01026', name: 'Indo Count Industries', symbol: 'ICIL', pct: '+23.8%', bo: 'broke out 04/11/2026', meta: '5-week base · pivot ₹477 · RS 95', pivot: 476.55 },
  { slug: 'laurus-labs', isin: 'INE947Q01028', name: 'Laurus Labs', symbol: 'LAURUSLABS', pct: '+18.4%', bo: 'basing near pivot', meta: '8-week base · pivot ₹1,112 · RS 96', pivot: 1112 },
  { slug: 'divis-laboratories', isin: 'INE361B01024', name: "Divi's Laboratories", symbol: 'DIVISLAB', pct: '+14.9%', bo: 'broke out 11/11/2026', meta: '9-week base · pivot ₹6,120 · RS 90', pivot: 6120 },
  { slug: 'navin-fluorine-international', isin: 'INE048G01026', name: 'Navin Fluorine International', symbol: 'NAVINFLUOR', pct: '+12.2%', bo: 'VCP coiling', meta: '7-week base · pivot ₹5,540 · RS 89', pivot: 5540 },
];

const QUICK_PICKS = [
  { name: 'Emcure Pharmaceuticals', slug: 'emcure-pharmaceuticals' },
  { name: 'The South Indian Bank', slug: 'the-south-indian-bank' },
  { name: 'Kotak Mahindra Bank', slug: 'kotak-mahindra-bank' },
  { name: 'Asahi India Glass', slug: 'asahi-india-glass' },
];

const DEMO_CLIPS = [
  {
    id: 'stages',
    num: '01',
    title: 'Screens and the four stages',
    desc: 'Every stock a screen finds, sorted into Forming, Fresh breakout, Climbing and Played out.',
    url: 'bananapatterns.com/screens',
    steps: ['Forming', 'Fresh breakouts', 'Climbing', 'Played out', 'What changed'],
  },
  { id: 'stock', num: '02', title: 'Reading a stock', desc: 'Open any listed company to see its base depth, tightening, pivot, and peer rank.', url: 'bananapatterns.com/stock/emcure-pharmaceuticals', steps: ['Base chart', 'Base characteristics', 'Stock measures', 'Peers'] },
  { id: 'builder', num: '03', title: 'Building your own screen', desc: 'Combine RS rating, market cap, moving-average trend, and base tightening filters.', url: 'bananapatterns.com/screens', steps: ['Size & liquidity', 'Trend', 'Base rules', 'Save preset'] },
  { id: 'backtest', num: '04', title: 'Backtesting a screen', desc: 'Replay any screen rule across 10+ years of NSE/BSE data with realistic position sizing.', url: 'bananapatterns.com/backtest', steps: ['Rules', 'Sizing', 'Equity curve', 'Trade chart'] },
  { id: 'breadth', num: '05', title: 'Market breadth', desc: 'Track how many liquid stocks are in an uptrend or near highs before risking capital.', url: 'bananapatterns.com/market/breadth', steps: ['Confirmed uptrend', '50D MA', '200D MA', 'What changed'] },
  { id: 'rotation', num: '06', title: 'Sector rotation and industry pages', desc: 'Spot which industries are turning up and powering up relative to the market.', url: 'bananapatterns.com/market/rotation', steps: ['Quadrant map', 'Industry rank', 'Subgroups'] },
  { id: 'compare', num: '07', title: 'Compare', desc: 'Plot returns and Relative Strength across stocks, sectors, and Nifty indices.', url: 'bananapatterns.com/market/compare', steps: ['Returns', 'RS mode', 'Nifty indices'] },
  { id: 'indices', num: '08', title: 'All indices at a glance', desc: 'Every NSE and BSE index ranked by RS and stage in one sortable table.', url: 'bananapatterns.com/indices', steps: ['Broad market', 'Sector', 'Thematic'] },
  { id: 'watchlist', num: '09', title: 'Your watchlist', desc: 'Keep your holdings private and see stage moves across your own stocks.', url: 'bananapatterns.com/watchlist', steps: ['Overview', 'Charts', 'Stage alerts'] },
];

const TESTIMONIALS_ROW1 = [
  { quote: 'Came across this today and <mark>absolutely loved the website</mark>! Genuinely, genuinely useful.', name: 'The Chartians', handle: '@chartians on X', bg: '#0f766e', initials: 'TC' },
  { quote: 'One of the <mark>best websites</mark> I’ve come across for trading. It’s not just beautifully made; it’s genuinely useful.', name: 'Abhishek Nikam', handle: '@SailorTrader03 on X', bg: '#2563eb', initials: 'AN' },
  { quote: 'Stock data, screeners and watchlists are available on many sites, but you have <mark>presented it very beautifully</mark>!', name: 'Nee Gon', handle: '@grhviews on X', bg: '#1a8a4a', initials: 'NG' },
  { quote: 'I just discovered your platform a few days ago, and I’m <mark>completely blown away</mark>. The UI is stunning.', name: 'BananaPatterns user', handle: 'by message', bg: '#d99200', initials: 'BP' },
];

const TESTIMONIALS_ROW2 = [
  { quote: 'Really <mark>love BP</mark>. I’m a newbie, so the BP screens help a lot.', name: 'BananaPatterns user', handle: 'by message', bg: '#d99200', initials: 'BP' },
  { quote: 'One of the <mark>finest platforms</mark> for stock research available on the internet.', name: 'BananaPatterns user', handle: 'by message', bg: '#d99200', initials: 'BP' },
  { quote: 'Came across #BananaPatterns today and genuinely loved it. It does something I deeply believe in: <mark>notice, don’t predict</mark>.', name: 'Nature Wealth and more', handle: '@KonkanRoot on X', bg: '#156e3b', initials: 'NM' },
  { quote: 'Your platform is <mark>truly world-class</mark> — clean, intuitive, and thoughtfully built.', name: 'BananaPatterns user', handle: 'by message', bg: '#7c3aed', initials: 'BP' },
];

const FAQ_GROUPS = [
  {
    title: 'THE BASICS',
    items: [
      { q: 'What is BananaPatterns?', a: 'BananaPatterns is a stock screening, charting, and market-analytics platform for Indian equities focused on stage analysis, consolidation bases, and clean breakout pivots.' },
      { q: 'Who is BananaPatterns for?', a: 'Active Indian equity swing and positional traders who follow price-and-volume breakouts, relative strength leaders, and structured risk management.' },
      { q: 'What makes the approach different?', a: 'Every screen sorts stocks into four clear lifecycle stages — Forming, Fresh breakouts, Climbing, and Played out — so you know what is setting up before it moves.' },
      { q: 'Is this investment advice?', a: 'No. BananaPatterns provides analytical tools and screening data only and is not registered with SEBI as an investment adviser or research analyst.' },
    ],
  },
  {
    title: 'READING THE CHARTS',
    items: [
      { q: 'What is a base, and what is a pivot?', a: 'A base is a sideways pause or volatility contraction following an uptrend. The pivot is the ceiling resistance level a stock must clear on a closing basis to break out.' },
      { q: 'What do Forming, Fresh breakout, Climbing and Played out mean?', a: 'Forming stocks are coiling under their pivot; Fresh breakouts cleared the pivot within the last 5 sessions; Climbing stocks are holding gains above the pivot; Played out names have hit exit or stop rules.' },
      { q: 'What is the RS rating?', a: 'Relative Strength (RS) ranks each stock from 1 to 99 against all listed Indian equities based on multi-timeframe price performance.' },
      { q: 'What are squats and failed pokes on the charts?', a: 'A squat occurs when price moves intraday above the pivot and closes back below it. A failed poke marks a short-lived breakout attempt that fails to follow through.' },
    ],
  },
  {
    title: 'DATA AND TOOLS',
    items: [
      { q: 'What is covered, and how often is the data updated?', a: '5,000+ NSE and BSE listed companies plus major indices, updated end-of-day after market close along with live corporate announcements.' },
      { q: 'Can I build my own screen?', a: 'Yes — open Screens and customize filters across RS rating, market cap, turnover, moving averages, base depth, and industry.' },
      { q: 'Can I follow my own stocks?', a: 'Yes — create private watchlists to monitor stages, announcements, and relative strength across your portfolio.' },
      { q: 'Do you track announcements and results?', a: 'Yes — the Market Brief aggregates exchange filings, order wins, capacity expansions, and quarterly earnings calendars.' },
      { q: 'How does the backtest work, and does it use hindsight?', a: 'The backtest replays exact point-in-time entry, stop-loss, position-sizing, and liquidity turnover caps with zero lookahead bias.' },
    ],
  },
];

export function HomePage() {
  const { stocks, openStockDrawer, openAuthModal, user } = useApp();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [slideIdx, setSlideIdx] = useState(1);
  const [slideBars, setSlideBars] = useState<OhlcBar[]>([]);
  const [slideBases, setSlideBases] = useState<BaseBox[]>([]);
  const [activeClipIdx, setActiveClipIdx] = useState(0);
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [demoModalOpen, setDemoModalOpen] = useState(false);

  const activeSlide = HERO_SLIDES[slideIdx];
  const activeClip = DEMO_CLIPS[activeClipIdx];

  useEffect(() => {
    apiFetch<{ bars: OhlcBar[]; bases: BaseBox[] }>(`/api/ohlc/${activeSlide.isin}`)
      .then((res) => {
        setSlideBars(res.bars || []);
        setSlideBases(res.bases || []);
      })
      .catch(() => {});
  }, [activeSlide.isin]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(id);
  }, []);

  const searchHits = query.trim()
    ? stocks
        .filter((s) => {
          const q = query.trim().toLowerCase();
          return s.name.toLowerCase().includes(q) || s.symbol.toLowerCase().includes(q);
        })
        .slice(0, 7)
    : [];

  return (
    <div>
      <section className="hmband">
        <div className="hmtop">
          <div>
            <div className="hmeye">INDIAN EQUITIES</div>
            <h1 className="hmh1">Every base, on every listed Indian company.</h1>
            <p className="hmsub">
              Look up any listed company and see the base it is building, the level that sets it off, and every base
              it has broken out of this year.
            </p>

            <div className="hmsearch">
              <Search size={18} color="var(--accent)" />
              <input
                placeholder="Search any stock — try Laurus Labs"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {searchHits.length > 0 && (
                <div className="bp-ac-drop">
                  {searchHits.map((hit) => (
                    <button
                      key={hit.isin}
                      type="button"
                      className="bp-ac-item"
                      onClick={() => {
                        setQuery('');
                        openStockDrawer(hit.slug);
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 13.5 }}>{hit.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                          {hit.symbol} · {hit.industry}
                        </div>
                      </div>
                      <span className="bp-pill green">RS {hit.rs}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="hmtry">
              <span>Or look at</span>
              {QUICK_PICKS.map((qp) => (
                <button key={qp.slug} type="button" className="hmtryb" onClick={() => openStockDrawer(qp.slug)}>
                  {qp.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <button type="button" className="hmcard" onClick={() => openStockDrawer(activeSlide.slug)}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 4 }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 17 }}>{activeSlide.name}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--muted)' }}>
                    {activeSlide.symbol} · {activeSlide.bo}
                  </div>
                </div>
                <div style={{ fontWeight: 700, fontSize: 17, color: 'var(--green)' }} className="tnum">
                  {activeSlide.pct}
                </div>
              </div>

              <StockChart
                bars={slideBars}
                bases={slideBases}
                pivot={activeSlide.pivot}
                height={195}
                compact
                timeframe="6M"
                showMa50={false}
                showMa200={false}
              />

              <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 8 }}>{activeSlide.meta}</div>
            </button>

            <div className="hmdots">
              {HERO_SLIDES.map((s, idx) => (
                <button
                  key={s.isin}
                  type="button"
                  aria-label={`Slide ${idx + 1}: ${s.name}`}
                  className={`hmdot ${idx === slideIdx ? 'on' : ''}`}
                  onClick={() => setSlideIdx(idx)}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="hmsec">
        <div className="hmsec-hd">
          <div className="hmeye">IN THEIR WORDS</div>
          <h2>What our users say</h2>
        </div>

        <div className="marquee-wrap">
          <div className="marquee-row">
            {[...TESTIMONIALS_ROW1, ...TESTIMONIALS_ROW1].map((t, i) => (
              <figure key={i} className="say-card">
                <blockquote className="say-quote" style={{ margin: 0 }} dangerouslySetInnerHTML={{ __html: t.quote }} />
                <figcaption className="say-author">
                  <span className="say-avatar" style={{ background: t.bg }}>
                    {t.initials}
                  </span>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{t.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>{t.handle}</div>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
          <div className="marquee-row reverse">
            {[...TESTIMONIALS_ROW2, ...TESTIMONIALS_ROW2].map((t, i) => (
              <figure key={i} className="say-card">
                <blockquote className="say-quote" style={{ margin: 0 }} dangerouslySetInnerHTML={{ __html: t.quote }} />
                <figcaption className="say-author">
                  <span className="say-avatar" style={{ background: t.bg }}>
                    {t.initials}
                  </span>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{t.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>{t.handle}</div>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Demo Switcher */}
      <section className="hmsec">
        <div className="hmsec-hd">
          <div className="hmeye">HOW IT WORKS</div>
          <h2>See BananaPatterns in action</h2>
          <p className="hmsec-sub">Short walkthroughs of the real workspace. Pick a topic, jump to any step, or explore live.</p>
        </div>

        <div className="hmdemo-body">
          <div className="hmdemo-tiles" role="tablist">
            {DEMO_CLIPS.map((clip, idx) => {
              const active = idx === activeClipIdx;
              return (
                <button
                  key={clip.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`hmdemo-tile ${active ? 'active' : ''}`}
                  onClick={() => {
                    setActiveClipIdx(idx);
                    setActiveStepIdx(0);
                  }}
                >
                  <span className="hmdemo-num">{clip.num}</span>
                  <div>
                    <div className="hmdemo-title">{clip.title}</div>
                    {active && <div className="hmdemo-desc">{clip.desc}</div>}
                  </div>
                </button>
              );
            })}
          </div>

          <div>
            <div className="hmdemo-screen">
              <div className="hmdemo-chrome">
                <div className="hmdemo-dots">
                  <span />
                  <span />
                  <span />
                </div>
                <span style={{ margin: '0 auto', fontSize: 12 }}>{activeClip.url}</span>
              </div>
              <div style={{ padding: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 18 }}>
                      {activeClip.steps[activeStepIdx] || activeClip.title}
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--muted)' }}>{activeClip.desc}</div>
                  </div>
                  <button
                    type="button"
                    className="bp-btn primary"
                    onClick={() => navigate(`/${activeClip.id === 'stages' || activeClip.id === 'builder' ? 'screens' : activeClip.id === 'backtest' ? 'backtest' : activeClip.id === 'watchlist' ? 'watchlist' : activeClip.id === 'stock' ? 'screens' : activeClip.id === 'indices' ? 'indices' : `market/${activeClip.id}`}`)}
                  >
                    Open live view →
                  </button>
                </div>

                <div
                  style={{
                    border: '1px solid var(--border)',
                    borderRadius: 12,
                    padding: 16,
                    background: 'var(--surface-2)',
                  }}
                >
                  <StockChart
                    bars={slideBars}
                    bases={slideBases}
                    pivot={activeSlide.pivot}
                    height={210}
                    timeframe="6M"
                  />
                </div>
              </div>
            </div>

            <div className="hmdemo-steps">
              {activeClip.steps.map((st, idx) => (
                <button
                  key={st}
                  type="button"
                  className={`hmdemo-step ${idx === activeStepIdx ? 'active' : ''}`}
                  onClick={() => setActiveStepIdx(idx)}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="hmsec">
        <div className="hmsec-hd">
          <div className="hmeye">QUESTIONS</div>
          <h2>Frequently asked questions</h2>
          <p className="hmsec-sub">The method, the data, and what you can do with it.</p>
        </div>

        {FAQ_GROUPS.map((grp) => (
          <div key={grp.title} className="hmfaq-grid">
            <div className="hmfaq-group-title">{grp.title}</div>
            <div>
              {grp.items.map((item) => (
                <details key={item.q} className="hmfaq-q">
                  <summary>
                    <span>{item.q}</span>
                    <Plus size={16} color="var(--muted)" />
                  </summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        ))}
      </section>

      {/* Bottom CTA */}
      <section className="hmcta">
        <h2>Build screens and watchlists, and backtest your rules.</h2>
        <div className="hmcta-btns">
          <button
            type="button"
            className="bp-acctbtn primary"
            style={{ height: 42, padding: '0 20px' }}
            onClick={() => (user ? navigate('/screens') : openAuthModal('signup'))}
          >
            {user ? 'Open screens' : 'Sign up now'}
          </button>
          <button
            type="button"
            className="bp-acctbtn"
            style={{ height: 42, padding: '0 20px' }}
            onClick={() => navigate('/screens')}
          >
            Explore first
          </button>
          <button
            type="button"
            className="bp-acctbtn"
            style={{ height: 42, padding: '0 20px' }}
            onClick={() => setDemoModalOpen(true)}
          >
            <Play size={14} /> Watch a demo
          </button>
        </div>
      </section>

      {demoModalOpen && (
        <div className="bp-dialog-backdrop" onClick={() => setDemoModalOpen(false)}>
          <div className="bp-dialog" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div style={{ fontWeight: 700, fontSize: 17 }}>Introducing BananaPatterns</div>
              <button
                type="button"
                onClick={() => setDemoModalOpen(false)}
                style={{ border: 'none', background: 'none', padding: 4 }}
              >
                <X size={20} />
              </button>
            </div>
            <div
              style={{
                borderRadius: 12,
                background: 'var(--surface-2)',
                border: '1px solid var(--border)',
                padding: 28,
                textAlign: 'center',
              }}
            >
              <p style={{ margin: '0 0 16px', color: 'var(--muted)' }}>
                4:01 walkthrough: Find the bases. Spot the breakouts. Built for Indian equities.
              </p>
              <button
                type="button"
                className="bp-btn primary"
                onClick={() => {
                  setDemoModalOpen(false);
                  navigate('/how-it-works');
                }}
              >
                Explore interactive walkthrough →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
