import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import {
  attachSession,
  clearSessionCookie,
  getUserRecord,
  issueOtp,
  requireAuth,
  setSessionCookie,
  upsertUser,
  verifyOtp,
} from './auth.js';
import {
  ANNOUNCEMENTS,
  AS_OF_DATE,
  BREADTH_SERIES,
  INDICES_LIST,
  INDUSTRIES,
  SCREEN_LIBRARY,
  STOCKS,
  buildBacktestResult,
  buildBaseCharacteristics,
  generateOhlcForEntity,
} from './data.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT) || 4000;

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(attachSession);

// --- Session & Auth Endpoints ---
app.get('/api/session', (_req, res) => {
  res.json({
    asOf: AS_OF_DATE,
    build: '2026-11-26',
    code: true,
    lastClose: 'Thu, 26/11/2026',
    since: '2016-04-12',
  });
});

app.get('/api/me', (req, res) => {
  if (!req.user) {
    return res.json({ loggedIn: false, lockAsk: false });
  }
  const record = getUserRecord(req.user.email);
  return res.json({
    loggedIn: true,
    lockAsk: false,
    user: {
      email: record.email,
      name: record.name,
      initials: record.initials,
      trialDaysLeft: record.trialDaysLeft,
    },
  });
});

app.get('/api/auth/config', (_req, res) => {
  res.json({ code: true, emailConfigured: true, google: true });
});

app.post('/api/auth/request-code', (req, res) => {
  const { email, name } = req.body || {};
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
    return res.status(400).json({ ok: false, error: "That doesn't look like a valid email." });
  }
  const code = issueOtp(String(email).trim(), String(name || ''));
  const hint = process.env.NODE_ENV !== 'production' ? code : undefined;
  return res.json({ ok: true, message: '6-digit verification code sent.', demoCodeHint: hint });
});

app.post('/api/auth/verify-code', (req, res) => {
  const { email, code, provider, name } = req.body || {};
  if (provider === 'google-demo') {
    const cleanEmail = (email && String(email).trim()) || 'member@bananapatterns-demo.local';
    const user = upsertUser(cleanEmail, name || 'Demo Member');
    setSessionCookie(res, user);
    return res.json({
      ok: true,
      user: { email: user.email, name: user.name, initials: user.initials, trialDaysLeft: user.trialDaysLeft },
    });
  }
  if (!email || !code) {
    return res.status(400).json({ ok: false, error: 'Email and 6-digit code are required.' });
  }
  const user = verifyOtp(String(email).trim(), String(code).trim());
  if (!user) {
    return res.status(400).json({ ok: false, error: 'Invalid or expired 6-digit code.' });
  }
  setSessionCookie(res, user);
  return res.json({
    ok: true,
    user: { email: user.email, name: user.name, initials: user.initials, trialDaysLeft: user.trialDaysLeft },
  });
});

app.post('/api/auth/logout', (_req, res) => {
  clearSessionCookie(res);
  res.json({ ok: true });
});

// --- Public Metadata & Market Analytics ---
app.get('/api/price_ask', (_req, res) => {
  res.json({ ok: true, ask: false });
});

app.get('/api/calibration', (_req, res) => {
  res.json({
    ok: true,
    tag: '2026-11-26',
    asOf: AS_OF_DATE,
    factors: {
      rs: { min: 1, max: 99, defaultMin: 70 },
      trend: { dlo: -25, dhi: 60 },
      mcap: { min: 0, max: 2000000, floor: 300 },
      turnover: { min: 0, max: 2000, floor: 1 },
    },
  });
});

app.get('/api/bt_meta', (_req, res) => {
  res.json({ cutoff: '2026-10-31' });
});

app.get('/api/universe_meta', (_req, res) => {
  res.json({
    asOf: AS_OF_DATE,
    regime: 'risk-off',
    health: {
      universe: 1607,
      in_uptrend: 530,
      pct_uptrend: 33,
      leaders: 562,
      in_base: 495,
      breaking_out: 13,
      running: 29,
      exited: 360,
    },
    stocks: STOCKS.map((s) => ({
      isin: s.isin,
      slug: s.slug,
      name: s.name,
      symbol: s.symbol,
      industry: s.industry,
      subgroup: s.subgroup,
      price: s.price,
      changePct: s.changePct,
      rs: s.rs,
      quad: s.quad,
      stage: s.stage,
      baseLabel: s.baseLabel,
      pivot: s.pivot,
    })),
    industries: INDUSTRIES,
    indices: INDICES_LIST.slice(0, 25),
  });
});

app.get('/api/leaders', (_req, res) => {
  res.json({ n: 562, nNew: 5 });
});

app.get('/api/breadth_hl', (req, res) => {
  const isMember = Boolean(req.user);
  const last = BREADTH_SERIES[BREADTH_SERIES.length - 1];
  res.json({
    nh: 64,
    nl: 31,
    total: 1607,
    up: 814,
    dn: 741,
    a50: last.ma50,
    a200: last.ma200,
    memberUnlocked: isMember,
    series: isMember
      ? BREADTH_SERIES
      : BREADTH_SERIES.map((p) => ({
          date: p.date,
          ut: p.ut,
          ath: p.ath,
          ma50: p.ma50,
          ma200: p.ma200,
        })),
  });
});

app.get('/api/breadthx', (req, res) => {
  const isMember = Boolean(req.user);
  const joinedAll = STOCKS.filter((s) => s.stage === 'fresh' || s.stage === 'forming').slice(0, 14);
  const leftAll = STOCKS.filter((s) => s.stage === 'played_out' || s.quad === 'Cooling off').slice(0, 8);
  const maskList = (arr) =>
    arr.map((s, i) =>
      isMember || i === 0
        ? {
            isin: s.isin,
            slug: s.slug,
            name: s.name,
            symbol: s.symbol,
            rs: s.rs,
            vs200ma: s.vs200ma,
            masked: false,
          }
        : {
            isin: `locked_${i}`,
            slug: '',
            name: 'Members only stock',
            symbol: 'LOCKED',
            rs: s.rs,
            vs200ma: null,
            masked: true,
          },
    );

  res.json({
    card: req.query.card || 'ut',
    date: '26/11/2026',
    activeCount: 489,
    universeCount: 1484,
    joined: maskList(joinedAll),
    left: maskList(leftAll),
  });
});

app.get('/api/sector_agg', (req, res) => {
  const isMember = Boolean(req.user);
  const uni = req.query.uni || 'liquid';
  const sorted = [...INDUSTRIES].sort((a, b) => b.mom - a.mom);
  const ind = sorted.map((item, idx) => ({
    ...item,
    rank: idx + 1,
    masked: !isMember && idx >= 6,
    uni,
  }));
  res.json({ ind });
});

app.get('/api/pulse', (_req, res) => {
  res.json({
    asOf: AS_OF_DATE,
    weeks52: Array.from({ length: 12 }, (_, idx) => ({
      week: `W${idx + 1}`,
      breakouts: 8 + ((idx * 5) % 19),
      squats: 4 + ((idx * 3) % 9),
    })),
  });
});

// --- Brief & Results Calendar ---
app.post('/api/brief', (req, res) => {
  const isMember = Boolean(req.user);
  const { tab = 'announcements', window: win = 'all', category = 'All', query = '' } = req.body || {};
  if (tab === 'fresh' && !isMember) {
    return res.status(401).json({ ok: false, error: 'Sign in required for Fresh breakouts brief.' });
  }
  let items = [...ANNOUNCEMENTS];
  if (win !== 'all') {
    items = items.filter((a) => a.window === win);
  }
  if (category !== 'All') {
    items = items.filter((a) => a.category === category);
  }
  if (query.trim()) {
    const q = query.trim().toLowerCase();
    items = items.filter(
      (a) =>
        a.stockName.toLowerCase().includes(q) ||
        a.symbol.toLowerCase().includes(q) ||
        a.aiSummary.toLowerCase().includes(q),
    );
  }
  const resultsFiled = STOCKS.slice(0, 6).map((s) => ({
    isin: s.isin,
    slug: s.slug,
    name: s.name,
    symbol: s.symbol,
    quarter: 'Q2 FY27',
    revGrowth: '+18.4%',
    patGrowth: '+26.2%',
    filedAt: s.earnings,
    changePct: s.changePct,
  }));
  const dueToday = STOCKS.slice(6, 10).map((s) => ({
    isin: s.isin,
    slug: s.slug,
    name: s.name,
    symbol: s.symbol,
    expected: 'Today · Q2 FY27',
    rs: s.rs,
  }));
  const freshBreakouts = isMember ? STOCKS.filter((s) => s.stage === 'fresh') : [];
  return res.json({
    asOf: 'Thu 26 Nov · 10:54 pm',
    announcements: items,
    resultsFiled,
    dueToday,
    freshBreakouts,
  });
});

app.post('/api/results_cal', (_req, res) => {
  res.json({
    month: 'Nov 2026',
    calendar: [
      { day: 24, count: 4 },
      { day: 25, count: 7 },
      { day: 26, count: 3, today: true },
      { day: 27, count: 5 },
      { day: 28, count: 2 },
    ],
  });
});

// --- Screener Endpoints ---
app.post('/api/screen', (req, res) => {
  const isMember = Boolean(req.user);
  const {
    preset = 'vcp',
    stage = 'forming',
    query = '',
    industry = '',
    quadrant = '',
    sort = 'rs',
    dir = 'desc',
    minRs = 0,
    minMcap = 300,
    minTurnover = 1,
    page = 1,
    perPage = 40,
  } = req.body || {};

  const memberOnlyPresets = new Set(['bluesky', 'ipo', 'multiple']);
  if (memberOnlyPresets.has(preset) && !isMember) {
    return res.status(401).json({ ok: false, error: 'Sign in required for this screen preset.' });
  }

  let matched = STOCKS.filter((s) => {
    if (preset !== 'all' && preset !== 'multiple' && !s.screens.includes(preset)) {
      // Allow custom presets from Screen Library to match cleanly
      if (preset === 'early-stage2') return s.quad === 'Turning up' || s.vs200ma > 10;
      if (preset === 'pead') return s.rs >= 85;
      if (preset === 'power-play') return s.rs >= 90;
      if (preset === 'hvq-leaders') return s.rs >= 80;
      return false;
    }
    return true;
  });

  if (Number(minRs) > 0) matched = matched.filter((s) => s.rs >= Number(minRs));
  if (Number(minMcap) > 0) matched = matched.filter((s) => s.mcapCr >= Number(minMcap));
  if (Number(minTurnover) > 0) matched = matched.filter((s) => s.turnoverCr >= Number(minTurnover));
  if (industry) matched = matched.filter((s) => s.industry === industry);
  if (quadrant) matched = matched.filter((s) => s.quad === quadrant);
  if (query.trim()) {
    const q = query.trim().toLowerCase();
    matched = matched.filter(
      (s) => s.name.toLowerCase().includes(q) || s.symbol.toLowerCase().includes(q),
    );
  }

  const counts = {
    forming: matched.filter((s) => s.stage === 'forming').length,
    fresh: matched.filter((s) => s.stage === 'fresh').length,
    climbing: matched.filter((s) => s.stage === 'climbing').length,
    played_out: matched.filter((s) => s.stage === 'played_out').length,
  };

  let stageList = stage === 'all' ? matched : matched.filter((s) => s.stage === stage);
  stageList = [...stageList].sort((a, b) => {
    const mul = dir === 'asc' ? 1 : -1;
    if (sort === 'mcap') return (a.mcapCr - b.mcapCr) * mul;
    if (sort === 'gain') return (a.changePct - b.changePct) * mul;
    if (sort === 'turnover') return (a.turnoverCr - b.turnoverCr) * mul;
    if (sort === 'boDate') return a.boDate.localeCompare(b.boDate) * mul;
    return (a.rs - b.rs) * mul;
  });

  const total = stageList.length;
  const start = (Math.max(1, Number(page)) - 1) * Number(perPage);
  const paginated = stageList.slice(start, start + Number(perPage));

  const feed = matched
    .filter((s) => s.stage === 'fresh' || s.stage === 'forming')
    .slice(0, isMember ? 20 : 3)
    .map((s) => ({
      isin: s.isin,
      slug: s.slug,
      name: s.name,
      symbol: s.symbol,
      price: s.price,
      changePct: s.changePct,
      pivot: s.pivot,
      event:
        s.stage === 'fresh'
          ? `broke out. Closed ₹${s.price.toLocaleString('en-IN')} — ${s.boThroughPct}% above the ₹${s.pivot.toLocaleString('en-IN')} pivot, on ${s.boVol}× its 20-day median volume.`
          : `is tightening in ${s.baseLabel} below ₹${s.pivot.toLocaleString('en-IN')}.`,
      type: s.stage === 'fresh' ? 'Broke out' : 'New bases',
    }));

  return res.json({
    asOf: AS_OF_DATE,
    preset,
    counts,
    total,
    feed,
    stocks: paginated,
  });
});

app.get('/api/screens', requireAuth, (req, res) => {
  const user = getUserRecord(req.user.email);
  res.json({
    saved: user.savedScreens,
    library: SCREEN_LIBRARY,
  });
});

app.post('/api/screens', requireAuth, (req, res) => {
  const user = getUserRecord(req.user.email);
  const { name, filters } = req.body || {};
  if (!name || !String(name).trim()) {
    return res.status(400).json({ ok: false, error: 'Screen name is required.' });
  }
  const created = {
    id: `usr-${Date.now()}`,
    name: String(name).trim(),
    subtitle: 'Saved custom screen',
    filters: filters || {},
  };
  user.savedScreens.push(created);
  return res.json({ ok: true, screen: created, saved: user.savedScreens });
});

// --- Stock Detail, OHLC & Member Sub-views ---
app.get('/api/stock/:isinOrSlug', (req, res) => {
  const key = req.params.isinOrSlug.toLowerCase();
  const stock = STOCKS.find((s) => s.isin.toLowerCase() === key || s.slug === key || s.symbol.toLowerCase() === key);
  if (!stock) {
    return res.status(404).json({ ok: false, error: 'Stock not found.' });
  }
  const isMember = Boolean(req.user);
  const industryObj = INDUSTRIES.find((i) => i.name === stock.industry) || INDUSTRIES[0];
  const industryPeers = STOCKS.filter((s) => s.industry === stock.industry);
  const peers = industryPeers.map((p, idx) =>
    isMember || idx % 2 === 1 || p.isin === stock.isin
      ? {
          rank: idx + 1,
          isin: p.isin,
          slug: p.slug,
          name: p.name,
          symbol: p.symbol,
          rs: p.rs,
          quad: p.quad,
          masked: false,
        }
      : {
          rank: idx + 1,
          isin: `locked_peer_${idx}`,
          slug: '',
          name: 'Members only peer',
          symbol: 'LOCKED',
          rs: p.rs,
          quad: p.quad,
          masked: true,
        },
  );

  return res.json({
    stock,
    industrySlug: industryObj.slug,
    bases: buildBaseCharacteristics(stock),
    measures: [
      { label: 'Mcap', stock: `₹${(stock.mcapCr / 1000).toFixed(1)}K cr`, industry: '₹33.2K cr', subgroup: '₹33.2K cr' },
      { label: '1d turnover', stock: `${stock.turnoverCr}`, industry: '109', subgroup: '109' },
      { label: 'RS', stock: `${stock.rs}`, industry: `${industryObj.rs}`, subgroup: `${industryObj.rs}` },
      { label: '1w gain', stock: `${(stock.changePct - 0.9).toFixed(2)}%`, industry: '-0.4%', subgroup: '-0.6%' },
      { label: '1m gain', stock: `+${(stock.vs50ma * 1.4).toFixed(1)}%`, industry: '+5.6%', subgroup: '+5.5%' },
      { label: 'vs 50-MA', stock: `${stock.vs50ma >= 0 ? '+' : ''}${stock.vs50ma}%`, industry: '+15%', subgroup: '+15%' },
      { label: 'vs 200-MA', stock: `${stock.vs200ma >= 0 ? '+' : ''}${stock.vs200ma}%`, industry: '+41%', subgroup: '+41%' },
      { label: 'From 52w high', stock: `${stock.dist52w}%`, industry: '1.4%', subgroup: '1.4%' },
    ],
    peers,
    totalIndustryPeers: industryObj.count,
  });
});

app.get('/api/ohlc/:id', (req, res) => {
  const id = req.params.id;
  const stock = STOCKS.find((s) => s.isin === id || s.slug === id);
  if (stock) {
    const data = generateOhlcForEntity(stock.isin, stock.price, stock.pivot);
    return res.json({ id: stock.isin, symbol: stock.symbol, ...data });
  }
  const indexItem = INDICES_LIST.find((idx) => idx.code === id);
  if (indexItem) {
    const data = generateOhlcForEntity(indexItem.code, indexItem.price, indexItem.price * 0.98);
    return res.json({ id: indexItem.code, symbol: indexItem.name, ...data });
  }
  return res.status(404).json({ ok: false, error: 'Series not found.' });
});

app.get('/api/ann', requireAuth, (req, res) => {
  const isin = String(req.query.isins || '');
  const stock = STOCKS.find((s) => s.isin === isin);
  const matching = ANNOUNCEMENTS.filter((a) => !isin || a.isin === isin);
  const fallback = stock
    ? [
        {
          id: `ann-${stock.isin}-1`,
          isin: stock.isin,
          stockName: stock.name,
          symbol: stock.symbol,
          filedLabel: '18 Nov 2026',
          filedTime: '4:42 pm',
          category: 'Shareholding & Ratings',
          badge: 'Investor presentation',
          aiSummary: `${stock.name} filed its Q2 FY27 earnings presentation highlighting capacity utilization, margin trajectory, and order book visibility.`,
        },
        {
          id: `ann-${stock.isin}-2`,
          isin: stock.isin,
          stockName: stock.name,
          symbol: stock.symbol,
          filedLabel: '03 Nov 2026',
          filedTime: '6:15 pm',
          category: 'Results',
          badge: 'Financial results',
          aiSummary: `${stock.name} reported quarterly financial results for the period ended September 30, 2026 with board approval on record.`,
        },
      ]
    : [];
  res.json({ items: matching.length ? matching : fallback });
});

app.get('/api/stage_moves/:isin', requireAuth, (req, res) => {
  const stock = STOCKS.find((s) => s.isin === req.params.isin) || STOCKS[0];
  res.json({
    summary: `10 breakouts in the last 12 months · 10 of 10 are above their pivot today`,
    moves: [
      {
        base: 'B10',
        date: '4 Nov',
        pivot: stock.pivot,
        abovePct: 15.9,
        summary: `Base from 14 Aug · 11 weeks long · 15% deep · tested the pivot 7 times before clearing it · ${stock.boVol}× its usual volume on the day.`,
        events: [
          { date: '11 Nov', label: 'Climbing', color: 'green', text: `Still above the ₹${stock.pivot} pivot five sessions after breaking out.` },
          { date: '5 Nov', label: '+10%', color: 'green', text: `Closed 10% above the ₹${stock.pivot} pivot it broke out of on 4 Nov.` },
          { date: '4 Nov', label: 'Broke out', color: 'gold', text: `Closed above the ₹${stock.pivot} pivot on ${stock.boVol}× usual volume.` },
          { date: '3 Nov', label: 'Squat', color: 'amber', text: `Went above the ₹${stock.pivot} pivot and closed back under.` },
          { date: '27 Aug', label: 'New base', color: 'muted', text: `A new base under ₹${stock.pivot} — 11 weeks, 14.6% deep.` },
        ],
      },
      { base: 'B9', date: '31 Jul', pivot: Number((stock.pivot * 0.95).toFixed(1)), abovePct: 21.0, events: [] },
      { base: 'B8', date: '23 Jun', pivot: Number((stock.pivot * 0.89).toFixed(1)), abovePct: 29.9, events: [] },
    ],
  });
});

app.get('/api/stock_bt/:isin', requireAuth, (req, res) => {
  const stock = STOCKS.find((s) => s.isin === req.params.isin) || STOCKS[0];
  const stop = Number(req.query.stop) || 8;
  res.json({
    stock: stock.symbol,
    summary: {
      trades: 12,
      winRate: 41.7,
      totalReturnPct: 148.4,
      maxDrawdownPct: -stop,
    },
    trades: [
      { entryDate: '2026-11-04', entryPrice: stock.pivot, exitDate: 'Open', exitPrice: stock.price, returnPct: Number((((stock.price - stock.pivot) / stock.pivot) * 100).toFixed(1)), reason: 'Still open' },
      { entryDate: '2026-07-31', entryPrice: Number((stock.pivot * 0.95).toFixed(1)), exitDate: '2026-08-22', exitPrice: Number((stock.pivot * 0.99).toFixed(1)), returnPct: 4.2, reason: 'Lost the 50 DMA' },
      { entryDate: '2026-03-25', entryPrice: Number((stock.pivot * 0.78).toFixed(1)), exitDate: '2026-05-14', exitPrice: Number((stock.pivot * 0.89).toFixed(1)), returnPct: 14.1, reason: 'Lost the 50 DMA' },
    ],
  });
});

// --- Backtest Endpoints ---
app.get('/api/backtest_house', (_req, res) => {
  res.json(buildBacktestResult({ screen: 'vcp', capital: 1000000, stopPct: 8, riskPct: 1 }));
});

app.post('/api/backtest_screen', requireAuth, (req, res) => {
  res.json(buildBacktestResult(req.body || {}));
});

// --- Compare & Indices & Industry ---
app.post('/api/cmp_values', (req, res) => {
  const { items = [], range = '1Y', mode = 'returns' } = req.body || {};
  const isDefaultIndices =
    items.length === 0 ||
    items.every((id) => String(id).startsWith('IDX_NIFTY_'));
  if (!isDefaultIndices && !req.user) {
    return res.status(401).json({ ok: false, error: 'Sign in required for custom comparisons.' });
  }
  const ids = items.length
    ? items
    : ['IDX_NIFTY_MICRO250', 'IDX_NIFTY_SMALL250', 'IDX_NIFTY_NEXT50', 'IDX_NIFTY_MID150', 'IDX_NIFTY_50'];

  const colors = ['#2563eb', '#d99200', '#1a8a4a', '#d2392f', '#7c3aed', '#0f766e', '#c2410c'];
  const pointsLen = range === '1W' ? 7 : range === '1M' ? 22 : range === '3M' ? 65 : 130;

  const series = ids.map((id, idx) => {
    const foundIdx = INDICES_LIST.find((x) => x.code === id);
    const foundStock = STOCKS.find((x) => x.isin === id || x.slug === id);
    const foundInd = INDUSTRIES.find((x) => x.slug === id);
    const label = foundIdx
      ? `(${foundIdx.constituents}) ${foundIdx.name}`
      : foundStock
      ? `${foundStock.name} (${foundStock.symbol})`
      : foundInd
      ? foundInd.name
      : id;
    const rand = seededRand(`cmp-${id}-${range}-${mode}`);
    const targetEnd = foundIdx
      ? foundIdx.ret1y
      : foundStock
      ? foundStock.vs50ma
      : (idx + 1) * 3.2;
    let val = 0;
    const data = [];
    for (let i = 0; i < pointsLen; i += 1) {
      const progress = i / (pointsLen - 1);
      const dip = Math.sin(progress * Math.PI * 1.6) * -12;
      val = targetEnd * progress + dip + (rand() - 0.5) * 3.5;
      data.push(Number((mode === 'rs' ? 50 + val : val).toFixed(2)));
    }
    data[0] = mode === 'rs' ? 50 : 0;
    data[data.length - 1] = mode === 'rs' ? Number((50 + targetEnd).toFixed(1)) : Number(targetEnd.toFixed(2));
    return {
      id,
      label,
      color: colors[idx % colors.length],
      latest: data[data.length - 1],
      data,
    };
  });

  return res.json({ range, mode, series });
});

app.get('/api/indices', requireAuth, (req, res) => {
  const exchange = req.query.exchange || 'NSE';
  const category = req.query.category || 'All';
  let list = INDICES_LIST.filter((i) => i.exchange === exchange);
  if (category !== 'All') list = list.filter((i) => i.category === category);
  res.json({ total: list.length, indices: list });
});

app.get('/api/industry/:slug', (req, res) => {
  const ind = INDUSTRIES.find((i) => i.slug === req.params.slug) || INDUSTRIES[0];
  const stocks = STOCKS.filter((s) => s.industry === ind.name);
  const rank = [...INDUSTRIES].sort((a, b) => b.rs - a.rs).findIndex((i) => i.slug === ind.slug) + 1;
  res.json({
    industry: ind,
    rank,
    totalIndustries: 51,
    stocks,
  });
});

// --- User Watchlist, Notes & Preferences ---
app.get('/api/prefs', requireAuth, (req, res) => {
  const user = getUserRecord(req.user.email);
  res.json({
    watchlists: user.watchlists,
    notes: user.notes,
    chartPrefs: user.chartPrefs,
  });
});

app.post('/api/prefs', requireAuth, (req, res) => {
  const user = getUserRecord(req.user.email);
  const { watchlists, notes, chartPrefs, toggleStarIsin, noteIsin, noteText } = req.body || {};
  if (Array.isArray(watchlists)) user.watchlists = watchlists;
  if (notes && typeof notes === 'object') user.notes = { ...user.notes, ...notes };
  if (chartPrefs && typeof chartPrefs === 'object') user.chartPrefs = { ...user.chartPrefs, ...chartPrefs };
  if (toggleStarIsin && user.watchlists.length > 0) {
    const wl = user.watchlists[0];
    if (wl.isins.includes(toggleStarIsin)) {
      wl.isins = wl.isins.filter((id) => id !== toggleStarIsin);
    } else {
      wl.isins.push(toggleStarIsin);
    }
  }
  if (noteIsin !== undefined) {
    user.notes[noteIsin] = String(noteText || '');
  }
  res.json({ ok: true, watchlists: user.watchlists, notes: user.notes, chartPrefs: user.chartPrefs });
});

app.post('/api/track', (_req, res) => {
  res.json({ ok: true });
});

// Serve built Vite SPA in production
const distDir = path.resolve(__dirname, '../dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`BananaPatterns Replica server running on http://localhost:${PORT}`);
});
