import React, { useState } from 'react';
import { Trash2, ChevronDown, ChevronUp, Activity, CalendarHeart } from 'lucide-react';
import { formatShortDate } from '../../../utils/cycleTracker';

function CycleRegularityGraph({ historyRows, avgCycleLength }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  // Use chronological cycles that have a computed cycleLength
  const chartPoints = [...historyRows]
    .reverse()
    .filter((r) => typeof r.cycleLength === 'number' && r.cycleLength > 0);

  if (chartPoints.length === 0) {
    return (
      <div className="history-graph-empty">
        <Activity size={24} color="#9664BD" />
        <p>
          Log at least <strong>2 period start dates</strong> to unlock your Cycle Regularity trend graph.
        </p>
      </div>
    );
  }

  const width = 520;
  const height = 195;
  const padLeft = 42;
  const padRight = 28;
  const padTop = 26;
  const padBottom = 34;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const minY = 18;
  const maxY = Math.max(40, ...chartPoints.map((p) => p.cycleLength + 4));

  const coords = chartPoints.map((pt, i) => {
    const x =
      chartPoints.length === 1
        ? padLeft + plotW / 2
        : padLeft + (i / (chartPoints.length - 1)) * plotW;
    const y = padTop + plotH - ((pt.cycleLength - minY) / (maxY - minY)) * plotH;
    return { ...pt, x, y };
  });

  let linePath = `M ${coords[0].x} ${coords[0].y}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const curr = coords[i];
    const next = coords[i + 1];
    const cx = (curr.x + next.x) / 2;
    linePath += ` C ${cx} ${curr.y}, ${cx} ${next.y}, ${next.x} ${next.y}`;
  }

  const latest = coords[coords.length - 1];
  const avgY =
    avgCycleLength && avgCycleLength >= minY && avgCycleLength <= maxY
      ? padTop + plotH - ((avgCycleLength - minY) / (maxY - minY)) * plotH
      : null;

  return (
    <div className="history-graph-box">
      <div className="history-graph-top">
        <div>
          <h4 className="history-graph-title">Cycle Regularity Trend</h4>
          <p className="history-graph-sub">Cycle length (days) across logged months</p>
        </div>
        <span
          className={`status-badge ${latest.regularity === 'Regular' ? 'good' : 'attention'}`}
        >
          Latest: {latest.regularity} ({latest.cycleLength}d)
        </span>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="history-graph-svg">
        <defs>
          <linearGradient id="latestHighlightCol" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#9B67C7" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#9B67C7" stopOpacity="0.06" />
          </linearGradient>
        </defs>

        {/* Highlight band on latest cycle inspired by reference */}
        <rect
          x={latest.x - 24}
          y={padTop - 8}
          width="48"
          height={plotH + 14}
          rx="12"
          fill="url(#latestHighlightCol)"
        />

        {/* Y grid lines */}
        {[21, 28, 35].map((tick) => {
          if (tick > maxY) return null;
          const y = padTop + plotH - ((tick - minY) / (maxY - minY)) * plotH;
          return (
            <g key={tick}>
              <line x1={padLeft} y1={y} x2={width - padRight} y2={y} stroke="#EFE6FA" strokeWidth="1.2" />
              <text x={padLeft - 8} y={y + 4} textAnchor="end" fontSize="10.5" fill="#8B7BA0" fontWeight="600">
                {tick}d
              </text>
            </g>
          );
        })}

        {/* Dotted average line */}
        {avgY !== null && (
          <line
            x1={padLeft}
            y1={avgY}
            x2={width - padRight}
            y2={avgY}
            stroke="#C7A6E8"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
        )}

        {/* Smooth curve */}
        {coords.length > 1 && (
          <path d={linePath} fill="none" stroke="#3D2654" strokeWidth="2.6" strokeLinecap="round" />
        )}

        {/* Data points */}
        {coords.map((pt, i) => (
          <g
            key={pt.id}
            style={{ cursor: 'pointer' }}
            onMouseEnter={() => setHoveredIdx(i)}
            onMouseLeave={() => setHoveredIdx(null)}
          >
            <circle cx={pt.x} cy={pt.y} r="14" fill="transparent" />
            <circle
              cx={pt.x}
              cy={pt.y}
              r={hoveredIdx === i ? 6.5 : 5}
              fill={i === coords.length - 1 ? '#FFFFFF' : '#3D2654'}
              stroke="#3D2654"
              strokeWidth="2.5"
            />
            <text
              x={pt.x}
              y={height - 10}
              textAnchor="middle"
              fontSize="10.5"
              fill="#68587A"
              fontWeight="600"
            >
              {pt.monthLabel}
            </text>
          </g>
        ))}
      </svg>

      {hoveredIdx !== null && coords[hoveredIdx] && (
        <div className="history-graph-tooltip">
          <strong>{coords[hoveredIdx].monthLabel}:</strong> {coords[hoveredIdx].cycleLength} days cycle •{' '}
          {coords[hoveredIdx].duration} days period ({coords[hoveredIdx].regularity})
        </div>
      )}
    </div>
  );
}

export default function CycleHistoryPanel({ analysis, onDeletePeriod }) {
  const [expandedId, setExpandedId] = useState(null);

  if (!analysis.hasData) {
    return (
      <div className="card history-empty-card">
        <div className="history-empty-icon">
          <CalendarHeart size={28} />
        </div>
        <h3>No Cycle History Recorded Yet</h3>
        <p>
          Once you save your first period start and end dates in the calendar above, your past cycles,
          period durations, and regularity trend chart will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="card history-panel">
      <div className="page-header" style={{ marginBottom: 16 }}>
        <div>
          <h3 className="card-title" style={{ marginBottom: 2 }}>Cycle History</h3>
          <p className="calendar-helper-text">
            Calculated from your actual logged period start and end dates
          </p>
        </div>
        <span className="status-badge moderate">
          {analysis.historyRows.length} {analysis.historyRows.length === 1 ? 'Cycle' : 'Cycles'} Logged
        </span>
      </div>

      <div className="grid-2-weighted" style={{ alignItems: 'start' }}>
        {/* Records List */}
        <div className="history-records-list">
          {analysis.historyRows.map((row) => {
            const isExpanded = expandedId === row.id;
            return (
              <div key={row.id} className="history-record-item">
                <div className="history-record-main">
                  <div>
                    <div className="history-record-month">
                      <strong>{row.monthLabel}</strong>
                      <span
                        className={`status-badge ${
                          row.regularity === 'Regular'
                            ? 'good'
                            : row.regularity === 'Irregular'
                            ? 'attention'
                            : 'moderate'
                        }`}
                      >
                        {row.regularity}
                      </span>
                    </div>
                    <div className="history-record-dates">
                      {formatShortDate(row.startDate)} – {formatShortDate(row.endDate)}
                    </div>
                    <div className="history-record-metrics">
                      <span>Period: <strong>{row.duration} days</strong></span>
                      <span>•</span>
                      <span>
                        Cycle Length:{' '}
                        <strong>{row.cycleLength ? `${row.cycleLength} days` : 'First logged cycle'}</strong>
                      </span>
                    </div>
                  </div>

                  <div className="history-record-actions">
                    <button
                      type="button"
                      className="btn-ghost"
                      style={{ padding: '6px 8px', fontSize: '0.8rem' }}
                      onClick={() => setExpandedId(isExpanded ? null : row.id)}
                    >
                      {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      Details
                    </button>
                    <button
                      type="button"
                      className="btn-ghost"
                      style={{ padding: '6px 8px', color: '#d94668' }}
                      aria-label={`Delete cycle starting ${row.startDate}`}
                      onClick={() => onDeletePeriod(row.id)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="history-record-expanded">
                    <div>
                      <span className="expanded-label">Logged Symptoms:</span>{' '}
                      {row.loggedSymptoms.length > 0 ? row.loggedSymptoms.join(', ') : 'None recorded'}
                    </div>
                    <div>
                      <span className="expanded-label">Logged Moods:</span>{' '}
                      {row.loggedMoods.length > 0 ? row.loggedMoods.join(', ') : 'None recorded'}
                    </div>
                    <div>
                      <span className="expanded-label">Daily Check-ins in Cycle:</span> {row.logCount}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Regularity Graph */}
        <CycleRegularityGraph
          historyRows={analysis.historyRows}
          avgCycleLength={analysis.avgCycleLength}
        />
      </div>
    </div>
  );
}
