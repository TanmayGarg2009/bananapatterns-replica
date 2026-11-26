import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, FileText, Play, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

const ANATOMY_STEPS = [
  { id: 1, title: '1 · Prior uptrend', sub: 'Already a leader — RS 70+ before it pauses.' },
  { id: 2, title: '2 · The base', sub: 'Price consolidates sideways instead of giving back gains.' },
  { id: 3, title: '3 · Contractions', sub: 'Each pullback gets shallower (-25% → -15% → -8%) as weak hands exit.' },
  { id: 4, title: '4 · Volume dry-up', sub: 'Turnover shrinks inside the base while up-day buying stays heavier.' },
  { id: 5, title: '5 · The pivot', sub: 'The clear horizontal ceiling where supply finally runs out.' },
  { id: 6, title: '6 · Breakout', sub: 'A decisive close above the pivot on above-average volume.' },
  { id: 7, title: '7 · Climbing', sub: 'Holding above the pivot and trending along rising moving averages.' },
];

export function HowItWorksPage() {
  const [setup, setSetup] = useState('VCP');
  const [activeStep, setActiveStep] = useState(5);

  return (
    <div className="bp-page" style={{ maxWidth: 960 }}>
      <h1 style={{ fontSize: 32, margin: '0 0 8px' }}>How BananaPatterns works</h1>
      <p style={{ color: 'var(--muted)', fontSize: 15.5, margin: '0 0 18px' }}>
        We run a handful of screens — each hunts a different kind of setup. <strong>Pick one</strong> to see its anatomy — what it looks for, and why.
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 28 }}>
        {['VCP', 'Blue sky', 'Multi-year', 'IPO base'].map((s) => (
          <button key={s} type="button" className={`bp-pill ${setup === s ? 'active' : ''}`} onClick={() => setSetup(s)}>
            {s}
          </button>
        ))}
      </div>

      <h2 style={{ fontSize: 22, margin: '0 0 6px' }}>The anatomy of a breakout ({setup})</h2>
      <p style={{ color: 'var(--muted)', margin: '0 0 16px' }}>
        A market leader that pauses, coils tighter and quieter, then breaks out. Tap any concept below to highlight it.
      </p>

      <div className="bp-card" style={{ padding: 20, marginBottom: 18 }}>
        <svg viewBox="0 0 760 250" style={{ width: '100%', height: 'auto', display: 'block' }}>
          <rect x="210" y="34" width="230" height="150" fill="rgba(255,201,38,0.1)" rx="6" />
          <rect x="440" y="34" width="280" height="150" fill="rgba(26,138,74,0.06)" rx="6" />
          <text x="325" y="24" textAnchor="middle" fontSize="11" fontWeight="700" fill="#8a6500">FORMING A BASE</text>
          <text x="580" y="54" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1a8a4a">CLIMBING</text>
          <line x1="40" x2="720" y1="78" y2="78" stroke={activeStep === 5 ? '#1a8a4a' : '#cbd5e1'} strokeDasharray="4 4" strokeWidth={activeStep === 5 ? 2 : 1.2} />
          <text x="48" y="70" fontSize="11" fontWeight="600" fill={activeStep === 5 ? '#1a8a4a' : '#6b7480'}>
            pivot — the ceiling it must clear
          </text>
          <path
            d="M 40 190 L 140 140 L 210 78 L 245 142 L 290 88 L 328 122 L 365 92 L 398 108 L 440 78 L 510 48 L 700 26"
            fill="none"
            stroke="#1a8a4a"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <circle cx="440" cy="78" r={activeStep === 6 ? 7 : 5} fill="#1a8a4a" />
          <text x="260" y="160" fontSize="11" fontWeight="700" fill="var(--ink)">-25%</text>
          <text x="342" y="138" fontSize="11" fontWeight="700" fill="var(--ink)">-15%</text>
          <text x="400" y="122" fontSize="11" fontWeight="700" fill="var(--ink)">-8%</text>
        </svg>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 32 }}>
        {ANATOMY_STEPS.map((st) => (
          <button
            key={st.id}
            type="button"
            className="bp-card"
            onClick={() => setActiveStep(st.id)}
            style={{
              padding: '14px 18px',
              textAlign: 'left',
              borderColor: activeStep === st.id ? 'var(--accent)' : 'var(--border)',
              background: activeStep === st.id ? 'var(--accent-wash)' : 'var(--surface)',
            }}
          >
            <div style={{ fontWeight: 700, fontSize: 15 }}>{st.title}</div>
            <div style={{ fontSize: 13.5, color: 'var(--muted)', marginTop: 2 }}>{st.sub}</div>
          </button>
        ))}
      </div>

      <div className="bp-card" style={{ padding: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
        <div>
          <strong style={{ fontSize: 18 }}>From the whole market to a handful</strong>
          <div style={{ fontSize: 13.5, color: 'var(--muted)', marginTop: 4 }}>
            300cr+ mcap & ₹1cr+ daily turnover → RS 70+ leader → Real base → Coiling quietly
          </div>
        </div>
        <Link to="/backtest" className="bp-btn primary">
          See the backtest →
        </Link>
      </div>
    </div>
  );
}

const IDEAS = [
  { id: '04', date: '17 Nov 2026', title: 'Early uptrend breakouts (Stage 2)', duration: '16:41', desc: 'Breakouts that come after a long fall or sideways base just as the 150-day average turns up.', primer: 'Check three conditions: (A) 150-MA slope over 1 year was flat or negative, (B) 1-month 150-MA slope turned positive, (C) Price reclaimed the 150-MA on expanding volume.' },
  { id: '03', date: '4 Nov 2026', title: 'Contractions and the VCP', duration: '19:34', desc: 'How sequential volatility contractions tighten supply right beneath a clean horizontal pivot.', primer: 'Look for 2 to 4 progressively tighter swings (e.g. -24% -> -12% -> -6%) accompanied by shrinking volume on the right side of the base.' },
  { id: '02', date: '28 Oct 2026', title: 'Post-Earnings Drift (PEAD)', duration: '11:30', desc: 'Strong quarterly surprises followed by tight 3-week shelves that break into higher highs.', primer: 'Earnings surprises create institutional accumulation over weeks. Focus on stocks holding their earnings gap-up low without giving it back.' },
  { id: '01', date: '19 Oct 2026', title: 'Episodic Pivots', duration: '8:22', desc: 'Major fundamental catalysts triggering massive volume expansion out of neglected bases.', primer: 'Requires >= 3× average volume on the catalyst day, closing in the top 30% of the daily range.' },
];

export function IdeasPage() {
  const [primer, setPrimer] = useState<(typeof IDEAS)[number] | null>(null);

  return (
    <div className="bp-page" style={{ maxWidth: 1080 }}>
      <span className="bp-pill" style={{ background: '#1a1a17', color: '#ffc926', marginBottom: 10 }}>● IDEAS LIBRARY</span>
      <h1 className="bp-page-h1" style={{ fontSize: 32, marginBottom: 6 }}>Ideas Library</h1>
      <p style={{ color: 'var(--muted)', margin: '0 0 24px' }}>
        One trading idea at a time, shown on real Indian stocks and real charts.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {IDEAS.map((idea) => (
          <div key={idea.id} className="bp-card" style={{ padding: 22, display: 'grid', gridTemplateColumns: 'minmax(240px, 320px) 1fr', gap: 22, alignItems: 'center' }}>
            <div style={{ borderRadius: 12, background: 'linear-gradient(135deg, #fff9e6, #eef8f1)', border: '1px solid var(--border)', padding: 24, textAlign: 'center' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)' }}>IDEAS LIBRARY · {idea.id}</div>
              <div style={{ fontWeight: 700, fontSize: 18, margin: '8px 0 14px' }}>{idea.title}</div>
              <span className="bp-pill">{idea.duration}</span>
            </div>
            <div>
              <div style={{ fontSize: 12.5, color: 'var(--muted)', marginBottom: 6 }}>
                <strong style={{ color: 'var(--ink)' }}>IDEA {idea.id}</strong> · {idea.date}
              </div>
              <h2 style={{ margin: '0 0 8px', fontSize: 22 }}>{idea.title}</h2>
              <p style={{ color: 'var(--muted)', margin: '0 0 16px', lineHeight: 1.55 }}>{idea.desc}</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                <button type="button" className="bp-btn primary" onClick={() => setPrimer(idea)}>
                  <Play size={14} /> Watch / Preview · {idea.duration}
                </button>
                <button type="button" className="bp-btn" onClick={() => setPrimer(idea)}>
                  <FileText size={14} /> Read the primer
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {primer && (
        <div className="bp-dialog-backdrop" onClick={() => setPrimer(null)}>
          <div className="bp-dialog" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h2 style={{ margin: 0 }}>Idea {primer.id}: {primer.title}</h2>
              <button type="button" onClick={() => setPrimer(null)} style={{ border: 'none', background: 'none' }}>
                <X size={20} />
              </button>
            </div>
            <p style={{ lineHeight: 1.65 }}>{primer.primer}</p>
          </div>
        </div>
      )}
    </div>
  );
}

const GUIDE_TITLES = [
  'How to Use BananaPatterns',
  'Blue Sky Breakouts',
  'Multi-Year Breakouts',
  'The IPO Base',
  'What Is a VCP',
  'Cut Losses Fast, Let Winners Run',
  'Who Actually Made Money Trading Breakouts',
  "Stan Weinstein's Four Stages",
  'Relative Strength (RS), Explained',
];

export function ResourcesPage() {
  return (
    <div className="bp-page" style={{ maxWidth: 1120 }}>
      <h1 className="bp-page-h1" style={{ fontSize: 32, marginBottom: 6 }}>Resources</h1>
      <p style={{ color: 'var(--muted)', margin: '0 0 20px' }}>
        Videos and plain-English guides on the base-and-breakout method behind BananaPatterns.
      </p>

      <div className="bp-card" style={{ padding: 16, marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span>
          <strong>New · Ideas Library</strong> One trading idea at a time, on real stocks.
        </span>
        <Link to="/ideas" style={{ color: 'var(--accent)', fontWeight: 600 }}>Open ›</Link>
      </div>

      <h2 style={{ fontSize: 20, margin: '0 0 12px' }}>Videos (17 episodes)</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: 12, marginBottom: 32 }}>
        {[
          'Introducing BananaPatterns',
          '01 · Reading a screen',
          '02 · Narrowing a screen',
          '03 · Climbing & Played out',
          '04 · Making it yours',
          '05 · Creating a screen',
          '06 · Creating a filter',
          '07 · Backtesting a screen',
          '08 · Backtesting a stock',
          '09 · Breadth',
          '10 · Sector rotation',
          '11 · Sector strength',
          '12 · Compare',
          '13 · Industries & indices',
          '14 · All indices at a glance',
          '15 · Tracking a watchlist',
          '16 · One stock, end to end',
        ].map((title, idx) => (
          <div key={title} className="bp-card" style={{ padding: 14 }}>
            <div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 700, marginBottom: 6 }}>
              {idx === 0 ? 'START HERE' : `EPISODE ${idx}`}
            </div>
            <div style={{ fontWeight: 600, fontSize: 13.5 }}>{title}</div>
          </div>
        ))}
      </div>

      <h2 style={{ fontSize: 20, margin: '0 0 12px' }}>Guides</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
        {GUIDE_TITLES.map((g) => (
          <Link key={g} to="/how-it-works" className="bp-card" style={{ padding: 16, display: 'flex', alignItems: 'center', gap: 10 }}>
            <BookOpen size={16} color="var(--accent)" />
            <span style={{ fontWeight: 600 }}>{g}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function PricingPage() {
  const { openAuthModal, user } = useApp();

  return (
    <div className="bp-page" style={{ maxWidth: 1040 }}>
      <div style={{ textAlign: 'center', marginBottom: 30 }}>
        <h1 style={{ fontSize: 34, margin: '0 0 8px' }}>Pick a plan</h1>
        <p style={{ color: 'var(--muted)', margin: 0 }}>Full access to BananaPatterns. Pay once — no auto-debit.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 18 }}>
        <div className="bp-card" style={{ padding: 24, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--muted)' }}>FREE</div>
            <div style={{ fontSize: 28, fontWeight: 700, margin: '8px 0' }}>Free for 5 days</div>
            <p style={{ color: 'var(--muted)', fontSize: 14 }}>Full access for 5 days, no card needed, unused days carry over.</p>
          </div>
          <button type="button" className="bp-btn" onClick={() => openAuthModal('signup')}>
            {user ? 'Current trial active' : 'Sign up free'}
          </button>
        </div>

        <div className="bp-card" style={{ padding: 24, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--muted)' }}>MONTHLY</div>
            <div style={{ fontSize: 28, fontWeight: 700, margin: '8px 0' }}>₹425 <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--muted)' }}>/month + GST</span></div>
            <p style={{ color: 'var(--muted)', fontSize: 14 }}>Full access from day one, 30 days at a time, no auto-debit.</p>
          </div>
          <button type="button" className="bp-btn" onClick={() => openAuthModal('signup')}>
            Choose monthly
          </button>
        </div>

        <div className="bp-card" style={{ padding: 24, borderColor: 'var(--accent)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <span className="bp-pill green" style={{ marginBottom: 8 }}>Chosen by 80% of our members</span>
            <div style={{ fontSize: 28, fontWeight: 700, margin: '6px 0' }}>₹292 <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--muted)' }}>/month (Save 31%)</span></div>
            <p style={{ color: 'var(--muted)', fontSize: 14 }}>₹3,499 a year + GST. Full access from day one, year starts when free access ends, no auto-debit.</p>
          </div>
          <button type="button" className="bp-btn primary" onClick={() => openAuthModal('signup')}>
            Choose yearly
          </button>
        </div>
      </div>
    </div>
  );
}

export function LegalInfoPage({ page }: { page: 'about' | 'terms' | 'privacy' | 'refund' }) {
  const titles = {
    about: 'About BananaPatterns',
    terms: 'Terms of Service',
    privacy: 'Privacy Policy',
    refund: 'Refund & Cancellation Policy',
  };

  return (
    <div className="bp-page" style={{ maxWidth: 820 }}>
      <h1 style={{ fontSize: 32, margin: '0 0 8px' }}>{titles[page]}</h1>
      <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 24 }}>Last updated 23 October 2026</div>

      <div className="bp-card" style={{ padding: 24, lineHeight: 1.7 }}>
        {page === 'about' && (
          <>
            <p>
              BananaPatterns covers 5,000+ NSE and BSE listed Indian equities and major indices, structured around
              consolidation bases, breakout pivots, relative strength, and stage analysis.
            </p>
            <p>
              BananaPatterns is not registered with SEBI as an investment adviser or research analyst. Nothing on this
              platform is investment advice.
            </p>
          </>
        )}
        {page === 'terms' && (
          <p>
            By accessing BananaPatterns, you agree to use screening, charting, and backtesting outputs for
            informational and educational research only. All market data is provided on an as-is basis.
          </p>
        )}
        {page === 'privacy' && (
          <p>
            We collect only the information required to operate your account, watchlists, and saved screens in
            accordance with applicable Indian data protection standards (DPDP Act 2023 & IT Act 2000).
          </p>
        )}
        {page === 'refund' && (
          <p>
            Memberships are one-time purchases with no auto-debit. Contact support@bananapatterns.com for billing or
            cancellation assistance.
          </p>
        )}

        <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '20px 0' }} />
        <div style={{ fontSize: 13.5, color: 'var(--muted)' }}>
          <strong>Operator & Grievance Contact</strong>
          <div>Musa Ventures, B-7-61, Dhanu Mal Street, Kotkapura, District Faridkot, Punjab 151204, India</div>
          <div>support@bananapatterns.com</div>
        </div>
      </div>
    </div>
  );
}
