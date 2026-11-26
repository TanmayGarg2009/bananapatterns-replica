import React, { useEffect, useMemo, useRef, useState } from 'react';

export interface OhlcBar {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  ma50?: number;
  ma200?: number;
  ema21?: number;
  marker?: string | null;
}

export interface BaseBox {
  id: string;
  label: string;
  fromDate: string;
  toDate: string;
  fromIdx: number;
  toIdx: number;
  high: number;
  low: number;
}

interface StockChartProps {
  bars: OhlcBar[];
  bases?: BaseBox[];
  pivot?: number;
  rs?: number;
  height?: number;
  compact?: boolean;
  timeframe?: string;
  granularity?: 'Daily' | 'Weekly' | 'Monthly';
  showBases?: boolean;
  showMa50?: boolean;
  showMa200?: boolean;
  showEma21?: boolean;
  showRs?: boolean;
  entryPrice?: number;
  exitPrice?: number;
}

function resampleBars(bars: OhlcBar[], granularity: 'Daily' | 'Weekly' | 'Monthly'): OhlcBar[] {
  if (granularity === 'Daily' || bars.length === 0) return bars;
  const buckets = new Map<string, OhlcBar[]>();
  for (const b of bars) {
    const key = granularity === 'Monthly' ? b.date.slice(0, 7) : `${b.date.slice(0, 7)}-W${Math.ceil(Number(b.date.slice(8, 10)) / 7)}`;
    const list = buckets.get(key) || [];
    list.push(b);
    buckets.set(key, list);
  }
  const out: OhlcBar[] = [];
  for (const group of buckets.values()) {
    const first = group[0];
    const last = group[group.length - 1];
    out.push({
      date: last.date,
      open: first.open,
      high: Math.max(...group.map((g) => g.high)),
      low: Math.min(...group.map((g) => g.low)),
      close: last.close,
      volume: group.reduce((sum, g) => sum + g.volume, 0),
      ma50: last.ma50,
      ma200: last.ma200,
      ema21: last.ema21,
      marker: group.find((g) => g.marker)?.marker || null,
    });
  }
  return out;
}

function sliceByTimeframe(bars: OhlcBar[], timeframe: string): OhlcBar[] {
  if (bars.length === 0) return bars;
  const map: Record<string, number> = {
    '1W': 7,
    '1M': 22,
    '3M': 65,
    '6M': 130,
    YTD: 210,
    '12M': 220,
    '18M': 220,
    '3Y': 220,
    '5Y': 220,
    Fit: 140,
    Max: bars.length,
  };
  const n = map[timeframe] || 140;
  return bars.slice(-Math.min(bars.length, n));
}

export function StockChart({
  bars,
  bases = [],
  pivot,
  rs,
  height = 280,
  compact = false,
  timeframe = 'Fit',
  granularity = 'Daily',
  showBases = true,
  showMa50 = true,
  showMa200 = true,
  showEma21 = false,
  showRs = false,
  entryPrice,
  exitPrice,
}: StockChartProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [width, setWidth] = useState(640);

  const visibleBars = useMemo(() => {
    const resampled = resampleBars(bars, granularity);
    return sliceByTimeframe(resampled, timeframe);
  }, [bars, granularity, timeframe]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 50) {
          setWidth(Math.floor(entry.contentRect.width));
        }
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || visibleBars.length === 0) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const gridColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(20,30,40,0.06)';
    const textColor = isDark ? '#9aa3ad' : '#6b7480';
    const upColor = '#1a8a4a';
    const dnColor = '#d2392f';

    ctx.clearRect(0, 0, width, height);

    const padLeft = 10;
    const padRight = compact ? 54 : 72;
    const padTop = 14;
    const padBottom = compact ? 20 : 24;
    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;
    const priceH = plotH * 0.78;
    const volTop = padTop + priceH + 8;
    const volH = plotH - priceH - 8;

    let minP = Math.min(...visibleBars.map((b) => b.low));
    let maxP = Math.max(...visibleBars.map((b) => b.high));
    if (pivot) {
      minP = Math.min(minP, pivot * 0.96);
      maxP = Math.max(maxP, pivot * 1.04);
    }
    const rangeP = Math.max(1e-6, maxP - minP);
    minP -= rangeP * 0.06;
    maxP += rangeP * 0.08;

    const toY = (p: number) => padTop + ((maxP - p) / (maxP - minP)) * priceH;
    const stepX = plotW / visibleBars.length;
    const toX = (i: number) => padLeft + (i + 0.5) * stepX;

    // Horizontal gridlines & right price ticks
    ctx.font = '11px ui-monospace, Menlo, Consolas, monospace';
    ctx.textBaseline = 'middle';
    const ticks = 4;
    for (let t = 0; t <= ticks; t += 1) {
      const pVal = minP + ((maxP - minP) * t) / ticks;
      const y = toY(pVal);
      ctx.strokeStyle = gridColor;
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 3]);
      ctx.beginPath();
      ctx.moveTo(padLeft, y);
      ctx.lineTo(width - padRight, y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = textColor;
      ctx.textAlign = 'left';
      ctx.fillText(pVal.toFixed(pVal >= 1000 ? 0 : 2), width - padRight + 6, y);
    }

    // Base boxes
    if (showBases && bases.length > 0) {
      const dateToIdx = new Map<string, number>();
      visibleBars.forEach((b, idx) => dateToIdx.set(b.date, idx));
      for (const box of bases) {
        let idxA = visibleBars.findIndex((b) => b.date >= box.fromDate);
        let idxB = -1;
        for (let k = visibleBars.length - 1; k >= 0; k -= 1) {
          if (visibleBars[k].date <= box.toDate) {
            idxB = k;
            break;
          }
        }
        if (idxA === -1 || idxB === -1 || idxB <= idxA) continue;
        const x1 = toX(idxA) - stepX * 0.4;
        const x2 = toX(idxB) + stepX * 0.4;
        const y1 = toY(box.high);
        const y2 = toY(box.low);
        ctx.fillStyle = isDark ? 'rgba(255,255,255,0.03)' : 'rgba(20,30,40,0.035)';
        ctx.fillRect(x1, y1, x2 - x1, y2 - y1);
        ctx.strokeStyle = isDark ? 'rgba(154,163,173,0.45)' : 'rgba(107,116,128,0.45)';
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);
        ctx.setLineDash([]);
        ctx.fillStyle = textColor;
        ctx.font = '10.5px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(box.label, x1 + 4, Math.max(padTop + 8, y1 - 8));
      }
    }

    // Pivot horizontal line + tag
    if (pivot && pivot >= minP && pivot <= maxP) {
      const py = toY(pivot);
      ctx.strokeStyle = upColor;
      ctx.lineWidth = 1.25;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(padLeft, py);
      ctx.lineTo(width - padRight, py);
      ctx.stroke();
      ctx.setLineDash([]);

      const tagText = `pivot ₹${pivot.toLocaleString('en-IN')}`;
      ctx.font = 'bold 10.5px sans-serif';
      const tw = ctx.measureText(tagText).width + 12;
      const rx = compact ? padLeft + 6 : width - padRight - tw - 4;
      ctx.fillStyle = upColor;
      ctx.beginPath();
      ctx.roundRect(rx, py - 9, tw, 18, 4);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'left';
      ctx.fillText(tagText, rx + 6, py);
    }

    // Volume bars
    const maxVol = Math.max(1, ...visibleBars.map((b) => b.volume));
    const candleW = Math.max(2, Math.min(9, stepX * 0.65));
    visibleBars.forEach((b, i) => {
      const x = toX(i);
      const vh = (b.volume / maxVol) * volH;
      ctx.fillStyle = b.close >= b.open ? 'rgba(26,138,74,0.38)' : 'rgba(210,57,47,0.38)';
      ctx.fillRect(x - candleW / 2, volTop + volH - vh, candleW, vh);
      if (b.marker === 'HVE' || b.marker === 'HVQ') {
        ctx.fillStyle = b.marker === 'HVE' ? '#7c3aed' : '#0f766e';
        ctx.font = 'bold 9.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(b.marker, x, Math.max(volTop + 6, volTop + volH - vh - 7));
      }
    });

    // Moving average lines
    const drawLine = (getVal: (b: OhlcBar) => number | undefined, color: string, dash: number[] = []) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.3;
      ctx.setLineDash(dash);
      ctx.beginPath();
      let started = false;
      visibleBars.forEach((b, i) => {
        const v = getVal(b);
        if (v === undefined) return;
        const x = toX(i);
        const y = toY(v);
        if (!started) {
          ctx.moveTo(x, y);
          started = true;
        } else {
          ctx.lineTo(x, y);
        }
      });
      ctx.stroke();
      ctx.setLineDash([]);
    };

    if (showMa50) drawLine((b) => b.ma50, '#3b82c4', [4, 3]);
    if (showMa200) drawLine((b) => b.ma200, '#d99200', [4, 3]);
    if (showEma21) drawLine((b) => b.ema21, '#d2392f', [2, 2]);
    if (showRs) drawLine((b) => minP + ((b.close - minP) * 0.72), '#7c3aed', [2, 4]);

    // Candlesticks + markers
    visibleBars.forEach((b, i) => {
      const x = toX(i);
      const isUp = b.close >= b.open;
      const color = isUp ? upColor : dnColor;
      const yHigh = toY(b.high);
      const yLow = toY(b.low);
      const yOpen = toY(b.open);
      const yClose = toY(b.close);

      ctx.strokeStyle = color;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x, yHigh);
      ctx.lineTo(x, yLow);
      ctx.stroke();

      const bodyTop = Math.min(yOpen, yClose);
      const bodyH = Math.max(1.5, Math.abs(yClose - yOpen));
      ctx.fillStyle = color;
      ctx.fillRect(x - candleW / 2, bodyTop, candleW, bodyH);

      if (b.marker === 'BO') {
        ctx.fillStyle = upColor;
        ctx.beginPath();
        ctx.moveTo(x, yHigh - 10);
        ctx.lineTo(x - 4, yHigh - 3);
        ctx.lineTo(x + 4, yHigh - 3);
        ctx.closePath();
        ctx.fill();
      } else if (b.marker === 'squat') {
        ctx.strokeStyle = '#b8860b';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(x, yHigh - 7, 3, 0, Math.PI * 2);
        ctx.stroke();
      }
    });

    // Optional backtest entry/exit markers
    if (entryPrice) {
      const ey = toY(entryPrice);
      ctx.strokeStyle = '#1e293b';
      ctx.setLineDash([2, 2]);
      ctx.beginPath();
      ctx.moveTo(padLeft, ey);
      ctx.lineTo(width - padRight, ey);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    if (exitPrice) {
      const xy = toY(exitPrice);
      ctx.strokeStyle = dnColor;
      ctx.setLineDash([2, 2]);
      ctx.beginPath();
      ctx.moveTo(padLeft, xy);
      ctx.lineTo(width - padRight, xy);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Last price pill on right axis
    const lastBar = visibleBars[visibleBars.length - 1];
    const lastY = toY(lastBar.close);
    ctx.fillStyle = lastBar.close >= lastBar.open ? upColor : dnColor;
    ctx.beginPath();
    ctx.roundRect(width - padRight + 2, lastY - 9, padRight - 6, 18, 4);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10.5px ui-monospace, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(lastBar.close.toFixed(2), width - padRight + 6, lastY);

    // Date ticks
    const dateSteps = compact ? 3 : 4;
    ctx.fillStyle = textColor;
    ctx.font = '10.5px sans-serif';
    ctx.textAlign = 'center';
    for (let s = 1; s <= dateSteps; s += 1) {
      const idx = Math.floor((visibleBars.length * s) / (dateSteps + 1));
      const d = visibleBars[idx]?.date;
      if (d) {
        const [, mm, dd] = d.split('-');
        ctx.fillText(`${dd}/${mm}/${d.slice(2, 4)}`, toX(idx), height - 8);
      }
    }

    // Hover crosshair
    if (hoverIdx !== null && visibleBars[hoverIdx]) {
      const hx = toX(hoverIdx);
      const hy = toY(visibleBars[hoverIdx].close);
      ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.28)' : 'rgba(26,26,23,0.28)';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(hx, padTop);
      ctx.lineTo(hx, height - padBottom);
      ctx.moveTo(padLeft, hy);
      ctx.lineTo(width - padRight, hy);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }, [visibleBars, bases, pivot, width, height, compact, showBases, showMa50, showMa200, showEma21, showRs, entryPrice, exitPrice, hoverIdx]);

  const activeBar = hoverIdx !== null ? visibleBars[hoverIdx] : visibleBars[visibleBars.length - 1];
  const dayChangePct = activeBar
    ? Number((((activeBar.close - activeBar.open) / Math.max(0.01, activeBar.open)) * 100).toFixed(2))
    : 0;

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current || visibleBars.length === 0) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const padLeft = 10;
    const padRight = compact ? 54 : 72;
    const plotW = width - padLeft - padRight;
    const idx = Math.floor(((x - padLeft) / plotW) * visibleBars.length);
    if (idx >= 0 && idx < visibleBars.length) {
      setHoverIdx(idx);
    }
  };

  return (
    <div ref={wrapRef} style={{ width: '100%' }}>
      {activeBar && (
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '6px 12px',
            fontSize: 12,
            color: 'var(--muted)',
            marginBottom: 6,
          }}
          className="tnum"
        >
          <span>{activeBar.date.split('-').reverse().join('/')}</span>
          <span>
            O <strong style={{ color: 'var(--ink)' }}>{activeBar.open.toFixed(2)}</strong>
          </span>
          <span>
            H <strong style={{ color: 'var(--ink)' }}>{activeBar.high.toFixed(2)}</strong>
          </span>
          <span>
            L <strong style={{ color: 'var(--ink)' }}>{activeBar.low.toFixed(2)}</strong>
          </span>
          <span>
            C <strong style={{ color: 'var(--ink)' }}>{activeBar.close.toFixed(2)}</strong>{' '}
            <span style={{ color: dayChangePct >= 0 ? 'var(--green)' : 'var(--red)', fontWeight: 600 }}>
              ({dayChangePct >= 0 ? '+' : ''}
              {dayChangePct}%)
            </span>
          </span>
          <span>
            Vol <strong style={{ color: 'var(--ink)' }}>{(activeBar.volume / 1000).toFixed(1)}K</strong>
          </span>
          {rs !== undefined && (
            <span>
              RS <strong style={{ color: 'var(--ink)' }}>{rs}</strong>
            </span>
          )}
        </div>
      )}
      <canvas
        ref={canvasRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setHoverIdx(null)}
        style={{ width: '100%', height, display: 'block', cursor: 'crosshair' }}
      />
    </div>
  );
}
