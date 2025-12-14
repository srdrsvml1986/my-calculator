// src/pages/acplan/components/Charts.tsx
import React from "react";
import { Info } from "./common";

type LineSeries = { id: string; name: string; values: number[] };

const palette = ["#4f46e5", "#16a34a", "#ea580c", "#0ea5e9", "#a855f7"];

export function MultiLineChart(props: {
  title: string;
  tooltip: string;
  labels: string[];
  series: LineSeries[];
  height?: number;
}) {
  const { title, tooltip, labels, series, height = 260 } = props;

  const w = 980;
  const h = height;
  const pad = 36;

  const all = series.flatMap((s) => s.values);
  const min = Math.min(...all, 0);
  const max = Math.max(...all, 1);
  const span = max - min || 1;

  const n = Math.max(2, labels.length);
  const xFor = (i: number) => pad + (i / (n - 1)) * (w - pad * 2);
  const yFor = (v: number) => {
    const t = (v - min) / span;
    return h - pad - t * (h - pad * 2);
  };

  const y0 = yFor(0);

  return (
    <div className="chart card-hover">
      <div className="chart-head">
        <div className="chart-title">
          {title} <Info text={tooltip} />
        </div>
        <div className="legend">
          {series.map((s, i) => (
            <span key={s.id} className="legend-item" style={{ borderColor: palette[i % palette.length] }} title={s.name}>
              {s.name}
            </span>
          ))}
        </div>
      </div>

      <div className="chart-wrap">
        <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} role="img" aria-label={title}>
          <rect x={0} y={0} width={w} height={h} fill="#ffffff" rx={14} />

          {Array.from({ length: 5 }).map((_, i) => {
            const yy = pad + (i / 4) * (h - pad * 2);
            return <line key={i} x1={pad} x2={w - pad} y1={yy} y2={yy} stroke="#e2e8f0" strokeWidth={1} />;
          })}

          <line x1={pad} x2={w - pad} y1={y0} y2={y0} stroke="#94a3b8" strokeWidth={1.2} strokeDasharray="6 4" />

          {labels.map((lab, i) => (
            <text key={lab} x={xFor(i)} y={h - 10} textAnchor="middle" fontSize={11} fill="#64748b">
              {lab}
            </text>
          ))}

          {series.map((s, si) => {
            const color = palette[si % palette.length];
            const pts = s.values.map((v, i) => `${xFor(i)},${yFor(v)}`).join(" ");
            return (
              <g key={s.id}>
                <polyline fill="none" stroke={color} strokeWidth={3} points={pts} strokeLinejoin="round" strokeLinecap="round" />
                {s.values.map((v, i) => (
                  <circle key={`${s.id}-${i}`} cx={xFor(i)} cy={yFor(v)} r={3.5} fill={color} />
                ))}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

export function BarChart(props: { title: string; tooltip: string; labels: string[]; values: number[]; height?: number }) {
  const { title, tooltip, labels, values, height = 220 } = props;

  const w = 980;
  const h = height;
  const pad = 36;
  const maxAbs = Math.max(1, ...values.map((v) => Math.abs(v)));

  const n = labels.length;
  const barW = (w - pad * 2) / n;
  const yFor = (v: number) => {
    const mid = (h - pad * 2) / 2;
    const t = v / maxAbs;
    return pad + mid - t * mid;
  };
  const yZero = yFor(0);

  return (
    <div className="chart card-hover">
      <div className="chart-head">
        <div className="chart-title">
          {title} <Info text={tooltip} />
        </div>
      </div>

      <div className="chart-wrap">
        <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} role="img" aria-label={title}>
          <rect x={0} y={0} width={w} height={h} fill="#ffffff" rx={14} />
          <line x1={pad} x2={w - pad} y1={yZero} y2={yZero} stroke="#94a3b8" strokeWidth={1.2} />

          {values.map((v, i) => {
            const x = pad + i * barW + barW * 0.15;
            const bw = barW * 0.7;
            const y = Math.min(yFor(v), yZero);
            const bh = Math.abs(yFor(v) - yZero);
            const fill = v >= 0 ? "#22c55e" : "#ef4444";
            return (
              <g key={i}>
                <rect x={x} y={y} width={bw} height={bh} rx={8} fill={fill} opacity={0.85} />
                <text x={x + bw / 2} y={h - 10} textAnchor="middle" fontSize={11} fill="#64748b">
                  {labels[i]}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
