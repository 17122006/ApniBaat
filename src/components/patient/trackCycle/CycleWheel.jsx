import React from 'react';
import { PHASE_META } from '../../../utils/cycleTracker';

function PhaseCenterIcon({ phaseKey }) {
  if (phaseKey === 'menstrual') {
    return (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 2.5C12 2.5 6 10 6 14.5C6 17.8 8.7 20.5 12 20.5C15.3 20.5 18 17.8 18 14.5C18 10 12 2.5 12 2.5Z"
          fill="#F9A8C9"
          stroke="#D94B82"
          strokeWidth="1.8"
        />
      </svg>
    );
  }
  if (phaseKey === 'ovulation') {
    return (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="7" fill="#FDE0CA" stroke="#D97742" strokeWidth="1.8" />
        <circle cx="12" cy="12" r="2.8" fill="#D97742" />
      </svg>
    );
  }
  if (phaseKey === 'follicular') {
    return (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 4C15 8 16 13 12 20C8 13 9 8 12 4Z"
          fill="#DEC8F9"
          stroke="#7B48A3"
          strokeWidth="1.7"
        />
        <path d="M5 13C8.5 12 10.5 14 12 18C13.5 14 15.5 12 19 13" stroke="#7B48A3" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M15.5 4.5A7.5 7.5 0 1 0 19.5 15.5A6.2 6.2 0 0 1 15.5 4.5Z"
        fill="#DCE4FF"
        stroke="#5B6FD6"
        strokeWidth="1.8"
      />
    </svg>
  );
}

export default function CycleWheel({ analysis, onQuickLogClick }) {
  const size = 256;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 98;
  const circumference = 2 * Math.PI * radius;

  const totalDays = analysis.effectiveCycleLength || 28;
  const currentDay = analysis.hasData ? Math.min(analysis.currentCycleDay, totalDays) : 0;
  const progressFraction = analysis.hasData ? Math.max(0.06, currentDay / totalDays) : 0;
  const dashOffset = circumference * (1 - progressFraction);

  const phase = analysis.currentPhase || PHASE_META.follicular;
  const markerTicks = [1, 4, 8, 12, 16, 19, 22, 25, totalDays];

  // Calculate knob position at progress end
  const angleRad = (-90 + progressFraction * 360) * (Math.PI / 180);
  const knobX = cx + radius * Math.cos(angleRad);
  const knobY = cy + radius * Math.sin(angleRad);

  return (
    <div className="cycle-wheel-wrap">
      <div className="cycle-wheel-svg-box">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <defs>
            <linearGradient id="cycleArcGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F9A8C9" />
              <stop offset="100%" stopColor={phase.color} />
            </linearGradient>
          </defs>

          {/* Outer soft track */}
          <circle
            cx={cx}
            cy={cy}
            r={radius}
            fill="none"
            stroke="#F4EAF8"
            strokeWidth="18"
          />

          {/* Subtle inner dotted circle matching reference */}
          <circle
            cx={cx}
            cy={cy}
            r={radius - 17}
            fill="#FFFFFF"
            stroke="#EADDF6"
            strokeWidth="1.5"
            strokeDasharray="3 5"
          />

          {/* Tick labels around perimeter */}
          {markerTicks.map((dayNum, idx) => {
            const frac = (dayNum - 1) / totalDays;
            const rad = (-90 + frac * 360) * (Math.PI / 180);
            const tx = cx + (radius + 21) * Math.cos(rad);
            const ty = cy + (radius + 21) * Math.sin(rad);
            return (
              <text
                key={`${dayNum}-${idx}`}
                x={tx}
                y={ty + 3.5}
                textAnchor="middle"
                fontSize="10"
                fontWeight="700"
                fill="#8B7BA0"
              >
                {String(dayNum).padStart(2, '0')}
              </text>
            );
          })}

          {/* Active progress arc */}
          {analysis.hasData && (
            <>
              <circle
                cx={cx}
                cy={cy}
                r={radius}
                fill="none"
                stroke="url(#cycleArcGrad)"
                strokeWidth="18"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                transform={`rotate(-90 ${cx} ${cy})`}
                style={{ transition: 'stroke-dashoffset 0.55s ease' }}
              />
              {/* End marker knob */}
              <circle
                cx={knobX}
                cy={knobY}
                r="10"
                fill="#FFFFFF"
                stroke={phase.color}
                strokeWidth="3"
              />
            </>
          )}
        </svg>

        <div className="cycle-wheel-center">
          {analysis.hasData ? (
            <>
              <PhaseCenterIcon phaseKey={phase.key} />
              <div className="cycle-wheel-day">Day {analysis.currentCycleDay}</div>
              <span
                className="cycle-phase-pill"
                style={{
                  backgroundColor: phase.bg,
                  color: phase.color,
                  borderColor: phase.border,
                }}
              >
                {phase.label} Phase
              </span>
              <span className="cycle-wheel-sub">
                {analysis.isLate
                  ? `Beyond ${totalDays}-day avg`
                  : `of ~${totalDays} days`}
              </span>
            </>
          ) : (
            <>
              <PhaseCenterIcon phaseKey="menstrual" />
              <div className="cycle-wheel-empty-title">No Cycle Yet</div>
              <button
                type="button"
                className="btn-primary cycle-wheel-cta"
                onClick={onQuickLogClick}
              >
                Log First Period
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
