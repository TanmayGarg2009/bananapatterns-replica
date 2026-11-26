import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  BarChart2,
  Bookmark,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Compass,
  FileText,
  Globe,
  Layers,
  LogOut,
  Moon,
  Search,
  Sparkles,
  Sun,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BananaLogo } from './Logo';

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, theme, toggleTheme, stocks, openStockDrawer, openAuthModal, logout } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === '/' || location.pathname === '';

  const [openMenu, setOpenMenu] = useState<'screens' | 'market' | 'learn' | 'account' | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setOpenMenu(null);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const searchResults = searchQuery.trim()
    ? stocks
        .filter((s) => {
          const q = searchQuery.trim().toLowerCase();
          return s.name.toLowerCase().includes(q) || s.symbol.toLowerCase().includes(q);
        })
        .slice(0, 8)
    : [];

  const goScreenPreset = (preset: string, memberOnly = false) => {
    setOpenMenu(null);
    if (memberOnly && !user) {
      openAuthModal('signup', 'Sign up free to access member screens, filters, and saved presets.');
      return;
    }
    navigate(`/screens?preset=${preset}`);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header className="bp-nav" ref={headerRef}>
        <div className="bp-nav-inner">
          <Link to="/" className="bp-brand">
            <BananaLogo size={38} />
            <div className="bp-brand-text">
              <div className="bp-wordmark">
                Banana<span>Patterns</span>
              </div>
              <div className="bp-tagline">Risk first, always.</div>
            </div>
          </Link>

          {!isHome && (
            <div className="bp-hsearch">
              <Search size={15} className="bp-hsearch-icon" />
              <input
                className="bp-hsearch-input"
                placeholder="Search any stock"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchFocused && searchResults.length > 0 && (
                <div className="bp-ac-drop">
                  {searchResults.map((s) => (
                    <button
                      key={s.isin}
                      type="button"
                      className="bp-ac-item"
                      onClick={() => {
                        setSearchQuery('');
                        setSearchFocused(false);
                        openStockDrawer(s.slug);
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 13.5 }}>{s.name}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>
                          {s.symbol} · {s.industry}
                        </div>
                      </div>
                      <div className="tnum" style={{ fontSize: 12.5, fontWeight: 600 }}>
                        RS {s.rs}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <nav className="bp-tabs" aria-label="Main navigation">
            <NavLink to="/brief" className={({ isActive }) => `bp-tab ${isActive ? 'active' : ''}`}>
              <FileText size={15} />
              Brief
            </NavLink>

            <div className="bp-menu-wrap">
              <button
                type="button"
                className={`bp-tab ${location.pathname.startsWith('/screens') ? 'active' : ''}`}
                onClick={() => setOpenMenu(openMenu === 'screens' ? null : 'screens')}
              >
                <Activity size={15} />
                Screens
              </button>
              {openMenu === 'screens' && (
                <div className="bp-dropdown wide">
                  <button type="button" className="bp-dd-item" onClick={() => goScreenPreset('all')}>
                    <Globe size={16} color="var(--muted)" />
                    <div>
                      <div className="bp-dd-title">Create your own screen</div>
                      <div className="bp-dd-sub">no screen applied — at the ₹300cr / ₹1cr floor</div>
                    </div>
                    <ChevronRight size={15} className="bp-dd-chev" />
                  </button>

                  <div className="bp-dd-section">Preset screens</div>
                  <button type="button" className="bp-dd-item" onClick={() => goScreenPreset('vcp')}>
                    <Activity size={16} color="var(--muted)" />
                    <div>
                      <div className="bp-dd-title">Volatility Contraction Pattern (VCP)</div>
                      <div className="bp-dd-sub">a tight, quiet coil under a ceiling</div>
                    </div>
                    <ChevronRight size={15} className="bp-dd-chev" />
                  </button>
                  <button type="button" className="bp-dd-item" onClick={() => goScreenPreset('bluesky', true)}>
                    <Sparkles size={16} color="var(--muted)" />
                    <div>
                      <div className="bp-dd-title">Blue sky</div>
                      <div className="bp-dd-sub">basing at its high — no sellers above</div>
                    </div>
                    <ChevronRight size={15} className="bp-dd-chev" />
                  </button>
                  <button type="button" className="bp-dd-item" onClick={() => goScreenPreset('myb')}>
                    <TrendingUp size={16} color="var(--muted)" />
                    <div>
                      <div className="bp-dd-title">Multi-year breakouts</div>
                      <div className="bp-dd-sub">clearing a year-plus base</div>
                    </div>
                    <ChevronRight size={15} className="bp-dd-chev" />
                  </button>
                  <button type="button" className="bp-dd-item" onClick={() => goScreenPreset('ipo', true)}>
                    <Activity size={16} color="var(--muted)" />
                    <div>
                      <div className="bp-dd-title">IPO base</div>
                      <div className="bp-dd-sub">a young listing's first base</div>
                    </div>
                    <ChevronRight size={15} className="bp-dd-chev" />
                  </button>

                  <div className="bp-dd-section">Combine</div>
                  <button type="button" className="bp-dd-item" onClick={() => goScreenPreset('multiple', true)}>
                    <Layers size={16} color="var(--muted)" />
                    <div>
                      <div className="bp-dd-title">Multiple screens</div>
                      <div className="bp-dd-sub">combine the presets you tick</div>
                    </div>
                    <ChevronRight size={15} className="bp-dd-chev" />
                  </button>

                  <div className="bp-dd-section">Custom screens</div>
                  <button
                    type="button"
                    className="bp-dd-item"
                    onClick={() => {
                      setOpenMenu(null);
                      if (!user) {
                        openAuthModal('signup', 'Sign up free to browse and save custom screen library presets.');
                      } else {
                        navigate('/screens/library');
                      }
                    }}
                  >
                    <Activity size={16} color="var(--muted)" />
                    <div>
                      <div className="bp-dd-title">Screen library</div>
                      <div className="bp-dd-sub">a library of custom screens</div>
                    </div>
                    <ChevronRight size={15} className="bp-dd-chev" />
                  </button>

                  <div className="bp-dd-section">Yours</div>
                  <button
                    type="button"
                    className="bp-dd-item"
                    onClick={() => {
                      setOpenMenu(null);
                      if (!user) {
                        openAuthModal('signup', 'Sign up free to save your own screens.');
                      } else {
                        navigate('/screens?preset=usr-tight-leaders');
                      }
                    }}
                  >
                    <Activity size={16} color="var(--muted)" />
                    <div>
                      <div className="bp-dd-title">Your screens</div>
                      <div className="bp-dd-sub">{user ? 'saved custom screens' : 'you have not saved one yet'}</div>
                    </div>
                    <ChevronRight size={15} className="bp-dd-chev" />
                  </button>
                </div>
              )}
            </div>

            <div className="bp-menu-wrap">
              <button
                type="button"
                className={`bp-tab ${
                  location.pathname.startsWith('/market') ||
                  location.pathname.startsWith('/industry') ||
                  location.pathname.startsWith('/indices')
                    ? 'active'
                    : ''
                }`}
                onClick={() => setOpenMenu(openMenu === 'market' ? null : 'market')}
              >
                <BarChart2 size={15} />
                Market
              </button>
              {openMenu === 'market' && (
                <div className="bp-dropdown">
                  <Link to="/market/breadth" className="bp-dd-item">
                    <BarChart2 size={16} color="var(--muted)" />
                    <div>
                      <div className="bp-dd-title">Breadth</div>
                      <div className="bp-dd-sub">how broad is the advance</div>
                    </div>
                    <ChevronRight size={15} className="bp-dd-chev" />
                  </Link>
                  <Link to="/market/rotation" className="bp-dd-item">
                    <Compass size={16} color="var(--muted)" />
                    <div>
                      <div className="bp-dd-title">Rotation</div>
                      <div className="bp-dd-sub">where money is moving</div>
                    </div>
                    <ChevronRight size={15} className="bp-dd-chev" />
                  </Link>
                  <Link to="/market/sectors" className="bp-dd-item">
                    <Layers size={16} color="var(--muted)" />
                    <div>
                      <div className="bp-dd-title">Strength</div>
                      <div className="bp-dd-sub">strong · weak · heating · cooling</div>
                    </div>
                    <ChevronRight size={15} className="bp-dd-chev" />
                  </Link>
                  <Link to="/market/compare" className="bp-dd-item">
                    <TrendingUp size={16} color="var(--muted)" />
                    <div>
                      <div className="bp-dd-title">Compare returns and RS</div>
                      <div className="bp-dd-sub">of any stocks, indices or industries</div>
                    </div>
                    <ChevronRight size={15} className="bp-dd-chev" />
                  </Link>
                  <Link to="/industry/telecom-equipment-accessories" className="bp-dd-item">
                    <Layers size={16} color="var(--muted)" />
                    <div>
                      <div className="bp-dd-title">Industries & Indices</div>
                      <div className="bp-dd-sub">any industry or index, stock by stock</div>
                    </div>
                    <ChevronRight size={15} className="bp-dd-chev" />
                  </Link>
                  <Link to="/indices" className="bp-dd-item">
                    <BarChart2 size={16} color="var(--muted)" />
                    <div>
                      <div className="bp-dd-title">All indices at a glance</div>
                      <div className="bp-dd-sub">every index, at the stage it has reached</div>
                    </div>
                    <ChevronRight size={15} className="bp-dd-chev" />
                  </Link>
                </div>
              )}
            </div>

            <NavLink to="/watchlist" className={({ isActive }) => `bp-tab ${isActive ? 'active' : ''}`}>
              <Bookmark size={15} />
              Watchlist
            </NavLink>

            <div className="bp-menu-wrap">
              <button
                type="button"
                className={`bp-tab ${
                  ['/how-it-works', '/backtest', '/ideas', '/resources'].includes(location.pathname) ? 'active' : ''
                }`}
                onClick={() => setOpenMenu(openMenu === 'learn' ? null : 'learn')}
              >
                <BookOpen size={15} />
                Learn
              </button>
              {openMenu === 'learn' && (
                <div className="bp-dropdown">
                  <Link to="/how-it-works" className="bp-dd-item">
                    <BookOpen size={16} color="var(--muted)" />
                    <div>
                      <div className="bp-dd-title">How it works</div>
                      <div className="bp-dd-sub">the pattern, step by step</div>
                    </div>
                    <ChevronRight size={15} className="bp-dd-chev" />
                  </Link>
                  <Link to="/backtest" className="bp-dd-item">
                    <Activity size={16} color="var(--muted)" />
                    <div>
                      <div className="bp-dd-title">Backtest</div>
                      <div className="bp-dd-sub">the same rules replayed across years</div>
                    </div>
                    <ChevronRight size={15} className="bp-dd-chev" />
                  </Link>
                  <Link to="/ideas" className="bp-dd-item">
                    <Sparkles size={16} color="var(--muted)" />
                    <div>
                      <div className="bp-dd-title">Ideas Library</div>
                      <div className="bp-dd-sub">one idea, on real charts</div>
                    </div>
                    <ChevronRight size={15} className="bp-dd-chev" />
                  </Link>
                  <Link to="/resources" className="bp-dd-item">
                    <FileText size={16} color="var(--muted)" />
                    <div>
                      <div className="bp-dd-title">Resources</div>
                      <div className="bp-dd-sub">videos & guides</div>
                    </div>
                    <ChevronRight size={15} className="bp-dd-chev" />
                  </Link>
                </div>
              )}
            </div>
          </nav>

          <div className="bp-nav-actions">
            <button
              type="button"
              onClick={toggleTheme}
              title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              aria-label="Toggle color theme"
              className="bp-acctbtn"
              style={{ padding: '0 10px' }}
            >
              {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
            </button>

            {user ? (
              <>
                <Link to="/pricing" className="bp-trial-pill">
                  Free · {user.trialDaysLeft} days left
                </Link>
                <div className="bp-menu-wrap">
                  <button
                    type="button"
                    className="bp-avatar-btn"
                    onClick={() => setOpenMenu(openMenu === 'account' ? null : 'account')}
                  >
                    <span className="bp-avatar-circle">{user.initials}</span>
                    <span>{user.name}</span>
                    <ChevronDown size={14} color="var(--muted)" />
                  </button>
                  {openMenu === 'account' && (
                    <div className="bp-dropdown" style={{ width: 240 }}>
                      <div style={{ padding: '8px 10px', borderBottom: '1px solid var(--border)', marginBottom: 4 }}>
                        <div style={{ fontWeight: 600, fontSize: 13.5 }}>{user.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--muted)' }}>{user.email}</div>
                      </div>
                      <Link to="/watchlist" className="bp-dd-item">
                        <Bookmark size={15} color="var(--muted)" />
                        <div className="bp-dd-title">My Watchlist</div>
                      </Link>
                      <Link to="/pricing" className="bp-dd-item">
                        <Sparkles size={15} color="var(--muted)" />
                        <div className="bp-dd-title">Plans & Billing</div>
                      </Link>
                      <button
                        type="button"
                        className="bp-dd-item"
                        onClick={() => {
                          setOpenMenu(null);
                          logout();
                        }}
                      >
                        <LogOut size={15} color="var(--red)" />
                        <div className="bp-dd-title" style={{ color: 'var(--red)' }}>
                          Sign out
                        </div>
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <button type="button" className="bp-acctbtn" onClick={() => openAuthModal('signin')}>
                  Sign in
                </button>
                <button type="button" className="bp-acctbtn primary" onClick={() => openAuthModal('signup')}>
                  Sign up free
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main style={{ flex: 1 }}>{children}</main>

      <footer className="bp-footer">
        <div className="bp-footer-inner">
          <p style={{ margin: '0 0 6px' }}>
            BananaPatterns is a stock screening, charting and market-analytics platform for Indian equities. It is not
            investment advice, and we are not registered with SEBI as an investment adviser or research analyst.
            Backtests are hypothetical, and past performance does not predict future results.
          </p>
          <p style={{ margin: '0 0 10px' }}>
            Price feed provided by{' '}
            <a href="https://www.nseindia.com" target="_blank" rel="noreferrer" style={{ textDecoration: 'underline' }}>
              www.nseindia.com
            </a>{' '}
            and{' '}
            <a href="https://www.bseindia.com" target="_blank" rel="noreferrer" style={{ textDecoration: 'underline' }}>
              www.bseindia.com
            </a>
            , value addition by{' '}
            <a href="https://www.accordfintech.com" target="_blank" rel="noreferrer" style={{ textDecoration: 'underline' }}>
              www.accordfintech.com
            </a>
            .
          </p>
          <div>Updated · 2026-11-26</div>

          <div className="bp-footer-links">
            <div className="bp-footer-group">
              <Link to="/screens">Screens</Link>
              <Link to="/market/breadth">Market</Link>
              <Link to="/indices">Indices</Link>
              <Link to="/industry/telecom-equipment-accessories">Industries</Link>
              <Link to="/backtest">Backtest</Link>
              <Link to="/resources">Resources</Link>
            </div>
            <div className="bp-footer-group">
              <Link to="/about">About us</Link>
              <Link to="/terms">Terms of Service</Link>
              <Link to="/privacy">Privacy Policy</Link>
              <Link to="/pricing">Pricing</Link>
              <Link to="/refund-policy">Refunds & Cancellations</Link>
              <span>© 2026 Musa Ventures</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Mobile Floating Bottom Bar */}
      <div className="bp-mobile-nav">
        <div className="bp-mobile-pillbar">
          <NavLink to="/brief" className={({ isActive }) => (isActive ? 'active' : '')}>
            <FileText size={16} />
            Brief
          </NavLink>
          <NavLink to="/screens" className={({ isActive }) => (isActive ? 'active' : '')}>
            <Activity size={16} />
            Screens
          </NavLink>
          <NavLink to="/market/breadth" className={({ isActive }) => (isActive ? 'active' : '')}>
            <BarChart2 size={16} />
            Market
          </NavLink>
          <NavLink to="/watchlist" className={({ isActive }) => (isActive ? 'active' : '')}>
            <Bookmark size={16} />
            Watchlist
          </NavLink>
          <NavLink to="/how-it-works" className={({ isActive }) => (isActive ? 'active' : '')}>
            <BookOpen size={16} />
            Learn
          </NavLink>
        </div>
        <button
          type="button"
          className="bp-mobile-searchfab"
          aria-label="Search stocks"
          onClick={() => setMobileSearchOpen(true)}
        >
          <Search size={20} />
        </button>
      </div>

      {mobileSearchOpen && (
        <div className="bp-dialog-backdrop" onClick={() => setMobileSearchOpen(false)}>
          <div className="bp-dialog" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ fontWeight: 700, marginBottom: 10 }}>Search any stock</div>
            <input
              autoFocus
              className="bp-input"
              style={{ width: '100%', height: 42 }}
              placeholder="Search any stock — try Laurus Labs"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
              {(searchQuery ? searchResults : stocks.slice(0, 6)).map((s) => (
                <button
                  key={s.isin}
                  type="button"
                  className="bp-ac-item"
                  onClick={() => {
                    setMobileSearchOpen(false);
                    setSearchQuery('');
                    openStockDrawer(s.slug);
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13.5 }}>{s.name}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{s.symbol}</div>
                  </div>
                  <span style={{ fontSize: 12, fontWeight: 600 }}>RS {s.rs}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
