# BananaPatterns Replica — Reverse-Engineering & Architecture Specification

## 1. Page & Component Inventory

| Page / Overlay | Purpose | Key Visible Components | Interactive Controls |
|---|---|---|---|
| **Home (`/#home`, `/`)** | Public landing & stock base lookup | Header nav, Hero (`Every base, on every listed Indian company.`), Search box + autocomplete, Quick-pick pills, 5-slide Stock Chart Carousel, Dual-row Testimonials Marquee, 9-clip Action Demo + Chapter Pills, 13-item FAQ (3 groups), Bottom CTA, Footer | Autocomplete search, quick-pick stock buttons, carousel dots, demo clip tabs + step pills, FAQ `<details>`, Watch Demo YouTube modal, Theme toggle |
| **Market Brief (`/brief`)** | Daily corporate announcements & earnings calendar | `Important announcements` / `Results filed` / `Results due today` / `Fresh breakouts` tabs, time window & category chips, stock table with sparklines, `Results calendar` side widget | Tab switches, time/category filters, search box, CSV download (member), stock drawer click |
| **Screens (`/screens`, `/screens/library`)** | Stage-based breakout screener & custom builder | Screen preset switcher (`VCP`, `Blue sky`, `Multi-year`, `IPO base`, `Multiple screens`, `Screen library`, `Your screens`), 4 Stage cards (`Forming`, `Fresh breakouts`, `Climbing`, `Played out`), `What changed` feed, Quick filter pills, `Filters` slide-over drawer, Stock Chart Cards / List Table / Split View | Stage card selection, `Cards`/`List`/`Split` toggle, Sort dropdown, pagination (`40/page`), `Filters ⚙` drawer (9 filter groups + Sliders/Numbers), `Show the full feed ›`, `Combine screens` |
| **Backtest (`/backtest`)** | Historical breakout rule simulator | Left config (`Screen`, `Period`, `Your rules`, `Your account`, `More settings`), Right KPI summary card, Log-scale Equity vs Benchmark chart (`Day by day` / `Year by year`), Sortable Trades table, `How this backtest works ›`, Full-screen Trade Walkthrough overlay | `Run backtest` / `Run again` (member), public house VCP precomputed run, Benchmark switcher, Trade row click -> Walkthrough chart overlay |
| **Market Breadth (`/market/breadth`)** | Market participation & MA health metrics | `Over time` / `Across industries` toggle, Universe/Industry/Watchlist dropdowns, Timeframe pills (`1D`–`Max`), 12 breadth chart cards (4 public, 8 member-gated), `What changed ›` slide-over drawer | Timeframe switching, threshold dropdowns (`0%`–`25%`, `10D`–`200D MA/EMA`), full-screen chart expand, `What changed` Joined/Left tabs |
| **Sector Rotation (`/market/rotation`)** | RRG-style quadrant momentum map | Ranked Industry/Index table (`#`, `Industry`, `RS`, `Change`), 4-quadrant scatter plot (`Turning up`, `Powering up`, `Cooling off`, `Falling back`), level tabs (`Industries`, `Subgroups`, `Stocks`, `Watchlist`), `Ask a question…` | Quadrant hover path trace, level switching, search highlight, industry click -> `/industry/:slug` |
| **Sector Strength (`/market/sectors`)** | Strongest & fastest-heating sectors | `Strongest sectors` (`Strong`/`Weak` toggle) & `Heating up` (`Heating`/`Cooling` toggle) panels, `Show all 51 sectors`, Watchlist prompt bar | Toggle Strong/Weak & Heating/Cooling, `Industries`/`Indices` toggle, click sector -> `/industry/:slug` |
| **Compare (`/market/compare`)** | Multi-series returns & RS comparison | Quick-add buttons (`+ Industries`, `+ Subgroups`, `+ Nifty broad`, `+ Nifty sector`, `+ Add all 23`), `Returns`/`RS` toggle, timeframe pills, search add, ranked legend, multi-line SVG/Canvas chart | Add/remove stocks/indices, toggle Returns vs RS, switch timeframe |
| **Industry & Index Detail (`/industry/:slug`, `/indices`)** | Stock-by-stock breakdown for an industry or index list | `/industry/:slug`: industry switcher, stage pills (`Powering up`, `Turning up`, `Cooling off`, `Falling back`), quick filters, Cards/List/Split views. `/indices`: 121 NSE/BSE indices table + category/stage filters | Filter by stage, sort by RS/gain, open stock drawer |
| **Watchlist (`/watchlist`)** | Private portfolio & stage tracker | Watchlist selector, Rename, Download, `Overview`/`Charts` toggle, `+ Add stock`, `Edit` mode, stage summary & stock cards | Create/rename watchlist, add/remove stocks (member-only) |
| **Stock Drawer (`#drawer` / `/stock/:slug`)** | Deep stock chart, base characteristics & filings | Header actions (`Stock backtest ›`, `Stage moves`, `Announcements`, `Share`, `×`), NSE/BSE toggle, Watchlist star, `Notes`, price/mcap/quadrant, industry chips, interactive Candlestick/Base/Pivot chart (`Fit`–`Max`, `Daily`/`Weekly`/`Monthly`, `Bases`/`Announcements`/`50 MA`/`200 MA`/`21 EMA`/`RS`), `Base characteristics`, `Stock measures`, `Peers` | Crosshair OHLCV hover, timeframe zoom, MA/EMA/RS toggles, sub-views (`Notes`, `Announcements`, `Stage moves`, `Stock backtest` full-screen chart), `Edit rows` (member) |
| **Learn & Static Pages (`/how-it-works`, `/ideas`, `/resources`, `/pricing`, `/about`, `/terms`, `/privacy`, `/refund-policy`)** | Education, pricing & legal disclosures | `/how-it-works` interactive 7-step breakout anatomy SVG + 4-step funnel + 5-step trade rules; `/ideas` 4 idea cards with primer modal; `/resources` 17 video cards + 9 guides; `/pricing` 3 tiers; `/about` + legal pages with Musa Ventures contact block | Setup selector (`VCP`/`Blue sky`/`Multi-year`/`IPO base`), interactive chart steps, video/primer preview modals |
| **Auth Modal (`.login` / `.gside`)** | Clean login/signup boundary | Lock badge, `Sign in` / `Sign up free` toggle, `Continue with Google` button, Email + optional Name/Mobile inputs, 6-digit OTP verification flow, 2-col user testimonials | Triggered only when clicking `Sign in`/`Sign up free` or a member-gated action |

---

## 2. Route Map

| Route | View / Component | Auth Required? |
|---|---|---|
| `/` & `/#home` | Home Landing View | Public |
| `/brief` | Market Brief & Results Calendar | Public (`Fresh breakouts` tab & CSV export gated) |
| `/screens` | Screener (VCP, Multi-year, Custom) | Public (`Blue sky`, `IPO base`, `Filters`, `List`/`Split`, `Multiple screens`, `Your screens`, full feed gated) |
| `/screens/library` | Screen Library | Member-gated |
| `/backtest` | Backtest Simulator | Public (VCP house preset) / Member (custom runs & trade walkthrough) |
| `/watchlist` | Personal Watchlist | Member-gated |
| `/market/breadth` | Market Breadth | Public (4 core charts) / Member (all 12 charts + unmasked `What changed`) |
| `/market/rotation` | Sector Rotation | Public (top 6 preview) / Member (full 58 industries & stock map) |
| `/market/sectors` | Sector Strength | Public |
| `/market/compare` | Compare Returns & RS | Public (default Nifty indices) / Member (custom series queries) |
| `/industry`, `/industry/:slug` | Industry / Index Detail | Public |
| `/indices` | All Indices at a Glance | Member-gated (or public preview notice when logged out) |
| `/stock/:slug` | Opens Stock Drawer over current view | Public (chart, measures, base table) / Member (Notes, Announcements, Stage moves, Stock backtest, Edit rows, full Peers) |
| `/how-it-works`, `/ideas`, `/resources`, `/learn/:slug` | Education & Guides | Public |
| `/pricing`, `/about`, `/terms`, `/privacy`, `/refund-policy` | Pricing & Legal | Public |

---

## 3. API / Network Inventory

| Endpoint | Method | Purpose | Works Logged Out? | Response Shape |
|---|---|---|---|---|
| `/api/session` | `GET` | Session metadata (`asOf`, `build`, `lastClose`) | Yes | `{ asOf, build, code, lastClose, since }` |
| `/api/me` | `GET` | Current auth status & user profile | Yes | `{ loggedIn, lockAsk, user?: { name, email, initials, trialDaysLeft } }` |
| `/api/auth/config` | `GET` | Auth provider flags | Yes | `{ code: true, emailConfigured: true, google: true }` |
| `/api/auth/request-code` | `POST` | Request 6-digit email OTP (local demo auth) | Yes | `{ ok: true, demoCodeHint }` |
| `/api/auth/verify-code` | `POST` | Verify OTP or Google demo sign-in | Yes | `{ ok: true, user }` |
| `/api/auth/logout` | `POST` | Sign out current session | Yes | `{ ok: true }` |
| `/api/universe_meta` | `GET` | Stock search index, regime & health counts | Yes | `{ asOf, regime, health, stocks, industries, indices }` |
| `/api/calibration` | `GET` | Filter bounds (`rs`, `trend`, `mcap`, `turnover`) | Yes | `{ ok, tag, asOf, factors }` |
| `/api/bt_meta` | `GET` | Backtest cutoff metadata | Yes | `{ cutoff }` |
| `/api/breadth_hl` | `GET` | Breadth summary counts & series | Partial (4 public, 8 member) | `{ nh, nl, total, up, dn, a50, a200, series }` |
| `/api/breadthx` | `GET` | Breadth `What changed` joined/left stocks | Partial (masked if logged out) | `{ joined, left, total, date }` |
| `/api/leaders` | `GET` | Market leader count (`n`, `nNew`) | Yes | `{ n, nNew }` |
| `/api/sector_agg` | `GET` | Sector RS, momentum & trail data (`?uni=all\|liquid`) | Yes (ranks 7+ masked in rotation if logged out) | `{ ind: [...] }` |
| `/api/pulse` | `GET` | 52-week market pulse summary | Yes | `{ asOf, weeks52 }` |
| `/api/brief` | `POST` | Corporate announcements & results feed | Yes (`freshBreakouts` gated) | `{ announcements, resultsFiled, dueToday }` |
| `/api/results_cal` | `POST` | Results calendar dates | Yes | `{ calendar }` |
| `/api/screen` | `POST` | Run screen preset or custom filter rules | Public for `vcp`/`myb`/`all`; member for `bluesky`/`ipo`/custom | `{ counts, feed, stocks }` |
| `/api/screens` | `GET` / `POST` | Saved user screens & library | **No (`401`)** | `{ screens, library }` |
| `/api/rows` | `POST` | Paginated stock rows for screen/drawer | Partial | `{ rows, total }` |
| `/api/stock/:isin` | `GET` | Full stock metadata & base characteristics | Yes | `{ stock, bases, measures, peers }` |
| `/api/ohlc/:isin` | `GET` | OHLCV + MA50/MA200/EMA21/RS + base overlays | Yes | `{ bars, bases, markers, last }` |
| `/api/ann` | `GET` | Stock corporate announcements | **No (`401`)** | `{ items }` |
| `/api/stage_moves/:isin` | `GET` | 12-month stage move timeline by base | **No (`401`)** | `{ moves }` |
| `/api/stock_bt/:isin` | `GET` | Single-stock backtest simulator | **No (`401`)** | `{ trades, summary }` |
| `/api/backtest_house` | `GET` | Precomputed public VCP backtest | Yes | `{ summary, equityCurve, benchmarkCurve, trades }` |
| `/api/backtest_screen` | `POST` | Custom screen backtest execution | **No (`401`)** | `{ summary, equityCurve, benchmarkCurve, trades }` |
| `/api/cmp_values` | `POST` | Multi-series comparison returns / RS | Partial (default Nifty indices public; custom `401`) | `{ series }` |
| `/api/indices` | `GET` | NSE & BSE index list with stages & RS | **No (`401` when strict)** | `{ indices }` |
| `/api/prefs` | `GET` / `POST` | User watchlists, notes & chart prefs | **No (`401`)** | `{ watchlists, notes, chartPrefs }` |

---

## 4. Authentication Boundary Map

- **Unauthenticated Visitors** can freely browse:
  - `#home` stock search, carousel, demo clips, FAQs
  - `/brief` announcements & results calendar
  - `/screens` (`VCP`, `Multi-year breakouts`, `Create your own screen` Cards view)
  - `/backtest` precomputed VCP house backtest
  - `/market/breadth` (top 4 core charts), `/market/rotation` (top 6 rows), `/market/sectors`, `/market/compare` (default 5 Nifty indices), `/industry/:slug`
  - `/stock/:slug` interactive chart, `Base characteristics`, `Stock measures`, top unlocked `Peers`
  - `/how-it-works`, `/ideas`, `/resources`, `/pricing`, `/about`, `/terms`, `/privacy`, `/refund-policy`
- **Member-Only Actions (trigger clean Auth Modal only on click/navigation):**
  - `Watchlist` (`/watchlist`), starring stocks, saving custom screens (`Your screens`), `Screen library`, `Filters ⚙`, `List`/`Split` views, `Blue sky` & `IPO base` screens, `Multiple screens`, `Show the full feed ›`
  - Custom `Run backtest` & `Walk through every trade on the chart ›`
  - Full 12 Breadth charts & unmasked `What changed`, full Rotation table, custom Compare queries, `/indices` full table
  - Stock `Notes`, `Announcements`, `Stage moves`, `Stock backtest`, `Edit rows`, full unmasked `Peers`
- **Authentication Implementation:**
  - Clean local session cookie (`HttpOnly`, `SameSite=Lax`) signed with HMAC-SHA256 using `process.env.AUTH_SECRET`.
  - Passwordless 6-digit OTP email flow (returns a visible dev/demo OTP hint in non-production for easy testing) + one-click Demo Member Sign-In matching the target's `Continue with Google` / `Email me a code` UX.
  - Zero target-site cookies, tokens, or credentials exist anywhere in code or `.env`.

---

## 5. Visual Design System

- **Colors (Light):** `--bg: #ffffff`, `--surface: #ffffff`, `--surface-2: #f7f8fa`, `--border: #e9ecef`, `--border-2: #dfe3e8`, `--ink: #1a1a17`, `--muted: #6b7480`, `--faint: #9aa3ad`, `--accent: #1a8a4a`, `--accent-ink: #156e3b`, `--accent-wash: #eaf5ee`, `--green: #1a8a4a`, `--green-bg: #e6f4ec`, `--red: #d2392f`, `--red-bg: #fbeae8`, `--banana: #FFC926`, `--banana-soft: #fff3cf`, `--banana-ink: #8a6500`, `--pick: #2563eb`, `--pick-bg: #e7effd`, `--pick-ink: #1d4ed8`.
- **Colors (Dark `[data-theme="dark"]`):** `--bg: #0e1116`, `--surface: #161a20`, `--surface-2: #1d2229`, `--border: #272d36`, `--border-2: #323945`, `--ink: #e8eaed`, `--muted: #9aa3ad`, `--faint: #6b7480`, `--accent-ink: #7fe3a6`, `--green-bg: #12301f`, `--red-bg: #331715`, `--banana-soft: #3a2f0d`, `--banana-ink: #ffd75e`.
- **Typography:**
  - UI Sans: `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif`, base `15px`, `line-height: 1.5`.
  - Wordmark: `"Space Grotesk"`, `700`, `18px` (`17px` mobile), `letter-spacing: -0.02em`.
  - Monospace: `ui-monospace, "SF Mono", Menlo, Consolas, monospace`, `font-variant-numeric: tabular-nums`.
  - Hero H1: `37px`, `font-weight: 700`, `letter-spacing: -1.1px`, `line-height: 1.12`.
- **Radii & Shadows:**
  - `--radius: 12px`, cards `14px`, hero/backtest panel `16px`, pills `999px`, buttons `9px`/`10px`.
  - Search ring: `0 0 0 4px rgba(26,138,74,.07), 0 6px 18px rgba(20,30,40,.06)`.
  - Card shadow: `0 1px 2px rgba(20,30,40,.04), 0 8px 22px rgba(20,30,40,.05)`.
- **Responsive Breakpoint (`<=820px`):**
  - Header collapses to Logo + Auth/Account controls.
  - Primary 5 nav tabs relocate to a floating bottom pill bar + floating green search FAB.
  - Hero grid collapses from `5fr / 7fr` to `1fr`; demo tiles switch to horizontal scroll-snap cards.

---

## 6. Implementation Plan

1. **Backend (`server/`)**: Express API server with deterministic Indian equity sample corpus (realistic synthetic OHLCV + base/pivot/RS generator for 40+ curated NSE/BSE equities across industries, 121 indices metadata, breadth series, sector rotation stats, corporate announcements, and backtest engine) + clean HMAC-signed cookie auth + JSON store for user watchlists/notes/saved screens.
2. **Design System & Shell (`src/styles/tokens.css`, `src/components/Layout.tsx`)**: Exact CSS custom properties, light/dark/auto theme switcher, Header, dropdown menus (`Screens`, `Market`, `Learn`, `Account`), mobile floating bottom nav + search FAB, Footer, and Auth Modal.
3. **Interactive Chart Engine (`src/components/StockChart.tsx`, `src/components/Charts.tsx`)**: HTML5 Canvas/SVG Candlestick + Base Box + Pivot Line + MA50/MA200/EMA21 + Volume + HVE/HVQ/Squat/Poke markers + crosshair OHLCV tooltip; plus Breadth Area Chart, Sector Rotation 4-Quadrant Scatter Plot, Multi-Series Compare Line Chart, and Backtest Equity Curve.
4. **Feature Pages (`src/pages/`)**: Home, Brief, Screens (Cards/List/Split + Filter Drawer + Full Feed + Screen Library), Backtest (+ Trade Walkthrough), Market (Breadth, Rotation, Sectors, Compare), Industry Detail, Indices, Watchlist, How It Works (interactive 7-step SVG), Ideas, Resources, Pricing, About & Legal pages, plus Stock Slide-Over Drawer.
5. **Verification & GitHub Publish**: `tsc --noEmit`, `vite build`, live server + browser smoke check, then `git init` and `gh repo create` push without `.env` or secrets.
