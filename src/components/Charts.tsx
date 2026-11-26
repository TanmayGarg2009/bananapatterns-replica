import { useState } from 'react';

export function BreadthAreaChart({
  data,
  color = '#1a8a4a',
  height = 150,
}: {
  data: { date: string; value: number }[];
  color?: string;
  height?: number;
}) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  if (data.length < 2) return null;

  const w = 520;
  const h = height;
  const padR = 36;
  const padB = 20;
  const padT = 10;
  const plotW = w - padR;
  const plotH = h - padB - padT;

  const vals = data.map((d) => d.value);
  const min = Math.floor(Math.min(...vals));
  const max = Math.ceil(Math.max(...vals));
  const span = Math.max(1, max - min);

  const toX = (i: number) => (i / (data.length - 1)) * plotW;
  const toY = (v: number) => padT + ((max - v) / span) * plotH;

  const linePath = data.map((d, i) => `${i === 0 ? 'M' : 'L'}${toX(i).toFixed(1)},${toY(d.value).toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L${plotW},${padT + plotH} L0,${padT + plotH} Z`;
  const gradId = `grad-${color.replace('#', '')}`;

  const mid = Math.round((min + max) / 2);
  const active = hoverIdx !== null ? data[hoverIdx] : null;

  return (
    <div style={{ position: 'relative' }}>
      {active && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            right: 40,
            fontSize: 11.5,
            background: 'var(--surface-2)',
            padding: '2px 8px',
            borderRadius: 6,
            border: '1px solid var(--border)',
          }}
          className="tnum"
        >
          {active.date}: <strong>{active.value}%</strong>
        </div>
      )}
      <svg
        viewBox={`0 0 ${w} ${h}`}
        style={{ width: '100%', height: 'auto', display: 'block' }}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const relX = ((e.clientX - rect.left) / rect.width) * w;
          const idx = Math.max(0, Math.min(data.length - 1, Math.round((relX / plotW) * (data.length - 1))));
          setHoverIdx(idx);
        }}
        onMouseLeave={() => setHoverIdx(null)}
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.22" />
            <stop offset="100%" stopColor={color} stopOpacity="0.01" />
          </linearGradient>
        </defs>
        {[max, mid, min].map((tick) => (
          <g key={tick}>
            <line x1={0} x2={plotW} y1={toY(tick)} y2={toY(tick)} stroke="var(--border)" strokeDasharray="3 3" />
            <text x={plotW + 6} y={toY(tick) + 3} fontSize="10" fill="var(--muted)">
              {tick}%
            </text>
          </g>
        ))}
        <path d={areaPath} fill={`url(#${gradId})`} />
        <path d={linePath} fill="none" stroke={color} strokeWidth="1.8" />
        {hoverIdx !== null && (
          <circle cx={toX(hoverIdx)} cy={toY(data[hoverIdx].value)} r="3.5" fill={color} />
        )}
        <text x={plotW * 0.18} y={h - 4} fontSize="10" fill="var(--muted)">
          Jan '26
        </text>
        <text x={plotW * 0.5} y={h - 4} fontSize="10" fill="var(--muted)">
          May '26
        </text>
        <text x={plotW * 0.82} y={h - 4} fontSize="10" fill="var(--muted)">
          Sep '26
        </text>
      </svg>
    </div>
  );
}

export function RotationQuadrantChart({
  items,
  onSelect,
}: {
  items: { name: string; slug: string; rs: number; mom: number; quad: string; masked?: boolean }[];
  onSelect: (slug: string) => void;
}) {
  const [hovered, setHovered] = useState<string | null>(null);
  const w = 720;
  const h = 460;
  const pad = 32;
  const plotW = w - pad * 2;
  const plotH = h - pad * 2;

  const toX = (rs: number) => pad + ((Math.max(20, Math.min(100, rs)) - 20) / 80) * plotW;
  const toY = (mom: number) => pad + ((35 - Math.max(-20, Math.min(35, mom))) / 55) * plotH;
  const midX = toX(55);
  const midY = toY(0);

  const quadColor = (q: string) => {
    if (q === 'Powering up') return '#1a8a4a';
    if (q === 'Turning up') return '#3b82c4';
    if (q === 'Cooling off') return '#d99200';
    return '#d2392f';
  };

  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', height: 'auto', display: 'block', borderRadius: 12 }}>
      <rect x={pad} y={pad} width={midX - pad} height={midY - pad} fill="rgba(59,130,196,0.06)" />
      <rect x={midX} y={pad} width={pad + plotW - midX} height={midY - pad} fill="rgba(26,138,74,0.07)" />
      <rect x={pad} y={midY} width={midX - pad} height={pad + plotH - midY} fill="rgba(210,57,47,0.06)" />
      <rect x={midX} y={midY} width={pad + plotW - midX} height={pad + plotH - midY} fill="rgba(217,146,0,0.07)" />

      <line x1={pad} x2={pad + plotW} y1={midY} y2={midY} stroke="var(--border-2)" />
      <line x1={midX} x2={midX} y1={pad} y2={pad + plotH} stroke="var(--border-2)" />

      <text x={pad + 10} y={pad + 16} fontSize="11" fontWeight="700" fill="#3b82c4">
        TURNING UP
      </text>
      <text x={pad + plotW - 10} y={pad + 16} textAnchor="end" fontSize="11" fontWeight="700" fill="#1a8a4a">
        POWERING UP
      </text>
      <text x={pad + 10} y={pad + plotH - 8} fontSize="11" fontWeight="700" fill="#d2392f">
        FALLING BACK
      </text>
      <text x={pad + plotW - 10} y={pad + plotH - 8} textAnchor="end" fontSize="11" fontWeight="700" fill="#d99200">
        COOLING OFF
      </text>

      {items.map((item, idx) => {
        const cx = toX(item.rs);
        const cy = toY(item.mom);
        const c = quadColor(item.quad);
        const isHov = hovered === item.slug;
        const showLabel = isHov || (!item.masked && idx < 9);
        return (
          <g
            key={item.slug}
            style={{ cursor: item.masked ? 'not-allowed' : 'pointer' }}
            onMouseEnter={() => setHovered(item.slug)}
            onMouseLeave={() => setHovered(null)}
            onClick={() => !item.masked && onSelect(item.slug)}
          >
            <circle cx={cx} cy={cy} r={isHov ? 7 : 5} fill={c} opacity={item.masked ? 0.35 : 0.92} />
            {showLabel && (
              <text x={cx + 8} y={cy + 3} fontSize="11" fontWeight={isHov ? '700' : '500'} fill="var(--ink)">
                {item.masked ? 'Member sector' : item.name}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

export function CompareLineChart({
  series,
  height = 340,
}: {
  series: { id: string; label: string; color: string; data: number[] }[];
  height?: number;
}) {
  if (series.length === 0) return null;
  const w = 780;
  const h = height;
  const padR = 46;
  const padB = 24;
  const padT = 16;
  const plotW = w - padR;
  const plotH = h - padB - padT;

  const allVals = series.flatMap((s) => s.data);
  const min = Math.floor(Math.min(...allVals, 0) - 2);
  const max = Math.ceil(Math.max(...allVals, 5) + 2);
  const span = Math.max(1, max - min);

  const len = series[0].data.length;
  const toX = (i: number) => (i / Math.max(1, len - 1)) * plotW;
  const toY = (v: number) => padT + ((max - v) / span) * plotH;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
      {[max, Math.round((max + min) / 2), 0, min].map((tick, idx) => (
        <g key={`${tick}-${idx}`}>
          <line x1={0} x2={plotW} y1={toY(tick)} y2={toY(tick)} stroke="var(--border)" strokeDasharray={tick === 0 ? undefined : '3 3'} />
          <text x={plotW + 6} y={toY(tick) + 4} fontSize="10.5" fill="var(--muted)">
            {tick > 0 ? `+${tick}%` : `${tick}%`}
          </text>
        </g>
      ))}
      {series.map((s) => {
        const d = s.data.map((v, i) => `${i === 0 ? 'M' : 'L'}${toX(i).toFixed(1)},${toY(v).toFixed(1)}`).join(' ');
        return <path key={s.id} d={d} fill="none" stroke={s.color} strokeWidth="2" />;
      })}
    </svg>
  );
}

export function BacktestEquityChart({
  curve,
  height = 280,
}: {
  curve: { date: string; account: number; benchmark: number }[];
  height?: number;
}) {
  if (curve.length < 2) return null;
  const w = 740;
  const h = height;
  const padR = 52;
  const padB = 24;
  const padT = 14;
  const plotW = w - padR;
  const plotH = h - padB - padT;

  const logMin = Math.log10(85);
  const maxVal = Math.max(...curve.map((c) => Math.max(c.account, c.benchmark)));
  const logMax = Math.log10(Math.max(400, maxVal * 1.15));

  const toX = (i: number) => (i / (curve.length - 1)) * plotW;
  const toY = (v: number) => padT + ((logMax - Math.log10(Math.max(50, v))) / (logMax - logMin)) * plotH;

  const accPath = curve.map((c, i) => `${i === 0 ? 'M' : 'L'}${toX(i).toFixed(1)},${toY(c.account).toFixed(1)}`).join(' ');
  const bmPath = curve.map((c, i) => `${i === 0 ? 'M' : 'L'}${toX(i).toFixed(1)},${toY(c.benchmark).toFixed(1)}`).join(' ');

  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
      {[100, 200, 400, 800, 1600].map((tick) =>
        Math.log10(tick) <= logMax ? (
          <g key={tick}>
            <line x1={0} x2={plotW} y1={toY(tick)} y2={toY(tick)} stroke="var(--border)" strokeDasharray="3 3" />
            <text x={plotW + 8} y={toY(tick) + 4} fontSize="10.5" fill="var(--muted)">
              {tick}
            </text>
          </g>
        ) : null,
      )}
      <path d={bmPath} fill="none" stroke="var(--muted)" strokeWidth="1.6" strokeDasharray="3 3" />
      <path d={accPath} fill="none" stroke="#1a8a4a" strokeWidth="2.2" />
      {['2016', '2018', '2020', '2022', '2024', '2026'].map((yr, idx) => (
        <text key={yr} x={(idx / 5) * (plotW - 30) + 8} y={h - 5} fontSize="10.5" fill="var(--muted)">
          {yr}
        </text>
      ))}
    </svg>
  );
}
