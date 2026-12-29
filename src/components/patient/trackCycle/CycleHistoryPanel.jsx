import React, { useMemo, useState } from 'react';
import {
  CalendarHeart,
  ChevronDown,
  ChevronUp,
  Droplets,
  NotebookPen,
  Pencil,
  Search,
  Trash2,
} from 'lucide-react';
import {
  FLOW_META,
  formatCompactDate,
  formatShortDate,
  getPainMeta,
} from '../../../utils/cycleTracker';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'heavy', label: 'Heavy Flow' },
  { id: 'clots', label: 'Clotting' },
  { id: 'symptoms', label: 'With Symptoms' },
  { id: 'notes', label: 'With Notes' },
];

export default function CycleHistoryPanel({
  analysis,
  onEditPeriod,
  onDeletePeriod,
}) {
  const [expandedId, setExpandedId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return analysis.historyRows.filter((row) => {
      if (activeFilter === 'heavy' && row.peakFlow !== 'Heavy') return false;
      if (activeFilter === 'clots' && !row.hasClots) return false;
      if (activeFilter === 'symptoms' && row.loggedSymptoms.length === 0) return false;
      if (activeFilter === 'notes' && row.notesList.length === 0) return false;

      if (q) {
        const haystack = [
          row.monthLabel,
          formatShortDate(row.startDate),
          ...row.loggedSymptoms,
          ...row.loggedMoods,
          ...row.loggedProducts,
          ...row.notesList.map((n) => n.text),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [analysis.historyRows, activeFilter, searchQuery]);

  if (!analysis.hasData) {
    return (
      <div className="card mp-history-empty">
        <div className="mp-history-empty-icon">
          <CalendarHeart size={26} />
        </div>
        <h3>No Period History Yet</h3>
        <p>
          Once you log your first period start and end dates in the calendar above, your past
          periods, flow peaks, pain scores, and daily check-in summaries will appear here.
        </p>
      </div>
    );
  }

  return (
    <section className="card mp-history-card" aria-label="Period History">
      <div className="mp-history-header">
        <div>
          <h3 className="mp-section-title">Period History</h3>
          <p className="mp-section-sub">
            Search, filter, edit, or inspect details for any logged period
          </p>
        </div>

        <div className="mp-history-badges">
          <span className="mp-count-pill">
            {analysis.historyRows.length}{' '}
            {analysis.historyRows.length === 1 ? 'Period' : 'Periods'} Logged
          </span>
          {analysis.avgPeriodDuration && (
            <span className="mp-count-pill soft">
              Avg. {analysis.avgPeriodDuration} days
            </span>
          )}
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="mp-history-toolbar">
        <div className="mp-filter-chips" role="tablist" aria-label="Filter periods">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={activeFilter === f.id}
              className={`mp-filter-chip ${activeFilter === f.id ? 'active' : ''}`}
              onClick={() => setActiveFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="mp-history-search">
          <Search size={14} />
          <input
            type="text"
            placeholder="Search month, symptom, note..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search period history"
          />
        </div>
      </div>

      {filteredRows.length === 0 ? (
        <div className="mp-insight-empty">
          No logged periods match this filter. Try selecting <strong>All</strong> or clearing your
          search.
        </div>
      ) : (
        <div className="mp-history-grid">
          {filteredRows.map((row) => {
            const isExpanded = expandedId === row.id;
            const isConfirming = confirmDeleteId === row.id;
            const flowMeta = row.peakFlow ? FLOW_META[row.peakFlow] : null;
            const painMeta = row.peakPain ? getPainMeta(row.peakPain) : null;
            const hasDetails =
              row.loggedSymptoms.length > 0 ||
              row.loggedMoods.length > 0 ||
              row.loggedBleeding.length > 0 ||
              row.loggedProducts.length > 0 ||
              row.loggedComfort.length > 0 ||
              row.peakPain ||
              row.hasClots ||
              row.notesList.length > 0;

            return (
              <article key={row.id} className={`mp-period-card ${isExpanded ? 'expanded' : ''}`}>
                <div className="mp-period-card-top">
                  <div className="mp-period-date-badge">
                    <Droplets size={16} />
                  </div>

                  <div className="mp-period-main-info">
                    <div className="mp-period-month-row">
                      <strong>{row.monthLabel}</strong>
                      <span className="mp-duration-chip">
                        {row.duration} {row.duration === 1 ? 'day' : 'days'}
                      </span>
                      {flowMeta && (
                        <span
                          className="mp-flow-chip"
                          style={{
                            backgroundColor: flowMeta.bg,
                            color: flowMeta.color,
                            borderColor: flowMeta.border,
                          }}
                        >
                          {row.peakFlow} flow
                        </span>
                      )}
                      {row.hasClots && <span className="mp-clot-chip">Clots</span>}
                      {painMeta && (
                        <span
                          className="mp-flow-chip"
                          style={{
                            backgroundColor: painMeta.bg,
                            color: painMeta.color,
                            borderColor: 'transparent',
                          }}
                        >
                          Pain {row.peakPain}/10
                        </span>
                      )}
                    </div>

                    <div className="mp-period-range">
                      {formatShortDate(row.startDate)} – {formatShortDate(row.endDate)}
                    </div>

                    <div className="mp-period-meta">
                      {row.daysSincePrevious
                        ? `${row.daysSincePrevious} days since previous period`
                        : 'Earliest logged period'}
                      {' • '}
                      {row.logCount} check-in{row.logCount === 1 ? '' : 's'}
                      {row.totalProductsUsed > 0
                        ? ` • ${row.totalProductsUsed} product changes`
                        : ''}
                    </div>
                  </div>
                </div>

                {/* Action Row */}
                <div className="mp-period-card-actions">
                  <button
                    type="button"
                    className="mp-card-action-btn"
                    onClick={() => setExpandedId(isExpanded ? null : row.id)}
                  >
                    {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                    {isExpanded ? 'Hide Details' : 'Details'}
                  </button>

                  <div className="mp-card-action-right">
                    {!isConfirming ? (
                      <>
                        <button
                          type="button"
                          className="mp-icon-btn"
                          aria-label={`Edit period starting ${row.startDate}`}
                          title="Edit dates"
                          onClick={() => onEditPeriod?.(row)}
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          className="mp-icon-btn danger"
                          aria-label={`Delete period starting ${row.startDate}`}
                          title="Delete period"
                          onClick={() => setConfirmDeleteId(row.id)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </>
                    ) : (
                      <div className="mp-confirm-delete">
                        <span>Delete?</span>
                        <button
                          type="button"
                          className="mp-confirm-yes"
                          onClick={() => {
                            onDeletePeriod(row.id);
                            setConfirmDeleteId(null);
                          }}
                        >
                          Yes
                        </button>
                        <button
                          type="button"
                          className="mp-confirm-no"
                          onClick={() => setConfirmDeleteId(null)}
                        >
                          No
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="mp-period-details">
                    {!hasDetails ? (
                      <p className="mp-details-empty">
                        No daily symptoms, moods, flow, or notes recorded in this period window yet.
                      </p>
                    ) : (
                      <>
                        <div className="mp-detail-line">
                          <span className="mp-detail-key">Symptoms</span>
                          <span className="mp-detail-val">
                            {row.loggedSymptoms.length > 0 ? row.loggedSymptoms.join(', ') : 'None'}
                            {row.loggedSeverities.length > 0 &&
                              ` (${row.loggedSeverities.join(', ')})`}
                          </span>
                        </div>

                        <div className="mp-detail-line">
                          <span className="mp-detail-key">Moods</span>
                          <span className="mp-detail-val">
                            {row.loggedMoods.length > 0 ? row.loggedMoods.join(', ') : 'None'}
                          </span>
                        </div>

                        <div className="mp-detail-line">
                          <span className="mp-detail-key">Flow Logged</span>
                          <span className="mp-detail-val">
                            {row.loggedBleeding.length > 0 ? row.loggedBleeding.join(', ') : 'None'}
                            {row.hasClots ? ' (Clotting noted)' : ''}
                          </span>
                        </div>

                        {row.loggedProducts.length > 0 && (
                          <div className="mp-detail-line">
                            <span className="mp-detail-key">Products</span>
                            <span className="mp-detail-val">
                              {row.loggedProducts.join(', ')}
                              {row.totalProductsUsed > 0 ? ` (${row.totalProductsUsed} used)` : ''}
                            </span>
                          </div>
                        )}

                        {row.loggedComfort.length > 0 && (
                          <div className="mp-detail-line">
                            <span className="mp-detail-key">Comfort Care</span>
                            <span className="mp-detail-val">{row.loggedComfort.join(', ')}</span>
                          </div>
                        )}

                        {row.notesList.length > 0 && (
                          <div className="mp-detail-notes">
                            <span className="mp-detail-key">
                              <NotebookPen size={13} /> Notes
                            </span>
                            <ul>
                              {row.notesList.slice(0, 4).map((item) => (
                                <li key={item.date}>
                                  <strong>{formatCompactDate(item.date)}:</strong> {item.text}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
