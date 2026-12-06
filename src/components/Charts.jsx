import React, { useState } from 'react';
import { Heart } from 'lucide-react';

export function HealthJourneyWaveChart({ points }) {
  const width = 640;
  const height = 140;
  const padX = 24;
  const padY = 20;

  const coords = points.map((pt, i) => {
    const x = padX + (i / (points.length - 1)) * (width - padX * 2);
    const y = height - padY - ((pt.value - 15) / 80) * (height - padY * 2);
    return { x, y, ...pt };
  });

  let linePath = `M ${coords[0].x} ${coords[0].y}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const curr = coords[i];
    const next = coords[i + 1];
    const cx = (curr.x + next.x) / 2;
    linePath += ` C ${cx} ${curr.y}, ${cx} ${next.y}, ${next.x} ${next.y}`;
  }

  const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${height} L ${coords[0].x} ${height} Z`;
  const last = coords[coords.length - 1];

  return (
    <div style={{ width: '100%', overflow: 'hidden' }}>
      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: '130px', display: 'block' }}>
        <defs>
          <linearGradient id="journeyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#A774D8" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#F4B6D6" stopOpacity="0.03" />
          </linearGradient>
        </defs>
        <path d={areaPath} fill="url(#journeyGrad)" />
        <path d={linePath} fill="none" stroke="#8B58B4" strokeWidth="3.5" strokeLinecap="round" />
        {coords.map((c) => (
          <circle key={c.label} cx={c.x} cy={c.y} r="4.5" fill="#FFFFFF" stroke="#8B58B4" strokeWidth="2.5" />
        ))}
        {/* Heart marker at latest point */}
        <g transform={`translate(${last.x - 10}, ${last.y - 10})`}>
          <circle cx="10" cy="10" r="13" fill="#FDEBF3" />
          <path
            d="M10 15.5C10 15.5 4.5 12 4.5 8.5C4.5 6.8 5.8 5.5 7.4 5.5C8.5 5.5 9.4 6.1 10 7C10.6 6.1 11.5 5.5 12.6 5.5C14.2 5.5 15.5 6.8 15.5 8.5C15.5 12 10 15.5 10 15.5Z"
            fill="#8B58B4"
          />
        </g>
      </svg>
    </div>
  );
}

export function DonutRiskGauge({ percentage, label = 'Probability of Endometriosis' }) {
  const size = 210;
  const strokeWidth = 22;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (percentage / 100) * circumference;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ position: 'relative', width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <defs>
            <linearGradient id="riskRingGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F2A4C7" />
              <stop offset="50%" stopColor="#D6689C" />
              <stop offset="100%" stopColor="#9B5CC2" />
            </linearGradient>
          </defs>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#F4EAF8"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="url(#riskRingGrad)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
            style={{ transition: 'stroke-dashoffset 0.6s ease' }}
          />
        </svg>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            padding: '0 26px',
          }}
        >
          <span style={{ fontSize: '2.4rem', fontWeight: 800, color: '#3F2556', lineHeight: 1.05 }}>
            {percentage}%
          </span>
          <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#68587A', marginTop: 4 }}>
            {label}
          </span>
        </div>
      </div>
    </div>
  );
}

export function ProgressLineChart({ data, yTicks = [10, 20, 30, 40], maxVal = 42 }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const width = 460;
  const height = 190;
  const padLeft = 40;
  const padRight = 24;
  const padTop = 18;
  const padBottom = 34;

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const points = data.map((d, i) => {
    const x = padLeft + (i / Math.max(1, data.length - 1)) * plotW;
    const y = padTop + plotH - (d.score / maxVal) * plotH;
    return { ...d, x, y };
  });

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${padTop + plotH} L ${points[0].x} ${padTop + plotH} Z`;

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
        <defs>
          <linearGradient id="progressAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#9461BF" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#9461BF" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {yTicks.map((tick) => {
          const y = padTop + plotH - (tick / maxVal) * plotH;
          return (
            <g key={tick}>
              <line x1={padLeft} y1={y} x2={width - padRight} y2={y} stroke="#EDE4F7" strokeWidth="1.2" />
              <text x={padLeft - 10} y={y + 4} textAnchor="end" fontSize="11" fill="#8B7BA0" fontWeight="600">
                {tick}
              </text>
            </g>
          );
        })}

        <path d={areaPath} fill="url(#progressAreaGrad)" />
        <path d={linePath} fill="none" stroke="#7B48A3" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

        {points.map((pt, i) => (
          <g
            key={pt.label}
            style={{ cursor: 'pointer' }}
            onMouseEnter={() => setHoveredIdx(i)}
            onMouseLeave={() => setHoveredIdx(null)}
          >
            <circle cx={pt.x} cy={pt.y} r="14" fill="transparent" />
            <circle
              cx={pt.x}
              cy={pt.y}
              r={hoveredIdx === i ? 7 : 5.5}
              fill="#7B48A3"
              stroke="#FFFFFF"
              strokeWidth="2.5"
            />
            <text
              x={pt.x}
              y={height - 10}
              textAnchor="middle"
              fontSize="12"
              fill="#68587A"
              fontWeight="600"
            >
              {pt.label}
            </text>
          </g>
        ))}
      </svg>

      {hoveredIdx !== null && points[hoveredIdx] && (
        <div
          style={{
            marginTop: 8,
            padding: '8px 12px',
            borderRadius: 10,
            background: '#FAF5FE',
            border: '1px solid #E5D4F8',
            fontSize: '0.84rem',
            color: '#4E266B',
            fontWeight: 600,
          }}
        >
          <strong>{points[hoveredIdx].label}:</strong> Regularity Score {points[hoveredIdx].score}/40 —{' '}
          {points[hoveredIdx].note}
        </div>
      )}
    </div>
  );
}
