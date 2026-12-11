import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, CalendarPlus, MousePointerClick } from 'lucide-react';
import {
  PHASE_META,
  addDaysISO,
  diffDaysISO,
  formatShortDate,
  getDayCycleStatus,
  getTodayISO,
  toISO,
} from '../../../utils/cycleTracker';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function MenstrualCalendar({
  analysis,
  dailyLogs,
  selectedDate,
  onSelectDate,
  onSavePeriod,
}) {
  const todayISO = getTodayISO();
  const initialDate = useMemo(() => new Date(), []);
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth()); // 0-11

  // Range selection state for logging period start & end dates
  const [selectionMode, setSelectionMode] = useState('inspect'); // 'inspect' | 'period-range'
  const [draftStart, setDraftStart] = useState('');
  const [draftEnd, setDraftEnd] = useState('');
  const [formError, setFormError] = useState('');

  const monthTitle = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const calendarDays = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const startOffset = firstOfMonth.getDay(); // 0=Sun
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    const cells = [];
    for (let i = 0; i < startOffset; i++) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const iso = toISO(new Date(viewYear, viewMonth, day));
      cells.push({ day, iso });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goToday = () => {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    onSelectDate(todayISO);
  };

  const handleDateClick = (iso) => {
    onSelectDate(iso);
    if (selectionMode !== 'period-range') return;

    setFormError('');
    if (!draftStart || (draftStart && draftEnd)) {
      setDraftStart(iso);
      setDraftEnd('');
      return;
    }

    if (iso < draftStart) {
      setDraftEnd(draftStart);
      setDraftStart(iso);
    } else {
      setDraftEnd(iso);
    }
  };

  const handleSavePeriodSubmit = (e) => {
    e.preventDefault();
    setFormError('');

    if (!draftStart) {
      setFormError('Please select a period start date.');
      return;
    }

    const effectiveEnd = draftEnd || addDaysISO(draftStart, 4);
    if (effectiveEnd < draftStart) {
      setFormError('End date cannot be earlier than start date.');
      return;
    }

    const duration = diffDaysISO(draftStart, effectiveEnd) + 1;
    if (duration > 15) {
      setFormError('Period duration looks longer than 15 days. Please verify your dates.');
      return;
    }

    onSavePeriod({ startDate: draftStart, endDate: effectiveEnd });
    setDraftStart('');
    setDraftEnd('');
    setSelectionMode('inspect');
  };

  return (
    <div className="card calendar-panel">
      <div className="calendar-top-bar">
        <div>
          <h3 className="card-title" style={{ marginBottom: 2 }}>Menstrual Calendar</h3>
          <p className="calendar-helper-text">
            {selectionMode === 'period-range'
              ? 'Click a start date and end date on the calendar (or enter below)'
              : 'Click any date to log daily symptoms & mood, or switch to Log Period'}
          </p>
        </div>

        <div className="calendar-mode-toggle">
          <button
            type="button"
            className={`cal-mode-btn ${selectionMode === 'inspect' ? 'active' : ''}`}
            onClick={() => {
              setSelectionMode('inspect');
              setFormError('');
            }}
          >
            <MousePointerClick size={14} /> Log Day
          </button>
          <button
            type="button"
            className={`cal-mode-btn ${selectionMode === 'period-range' ? 'active' : ''}`}
            onClick={() => {
              setSelectionMode('period-range');
              setFormError('');
            }}
          >
            <CalendarPlus size={14} /> Select Period
          </button>
        </div>
      </div>

      {/* Peach Month Header Strip */}
      <div className="calendar-month-strip">
        <button
          type="button"
          className="cal-nav-btn"
          aria-label="Previous month"
          onClick={goPrevMonth}
        >
          <ChevronLeft size={18} />
        </button>

        <div className="cal-month-title-group">
          <span className="cal-month-title">{monthTitle}</span>
          <button type="button" className="cal-today-pill" onClick={goToday}>
            Today
          </button>
        </div>

        <button
          type="button"
          className="cal-nav-btn"
          aria-label="Next month"
          onClick={goNextMonth}
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Weekday Labels */}
      <div className="calendar-weekdays">
        {WEEKDAYS.map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>

      {/* Day Grid */}
      <div className="calendar-grid">
        {calendarDays.map((cell, index) => {
          if (!cell) {
            return <div key={`empty-${index}`} className="cal-cell empty" />;
          }

          const { day, iso } = cell;
          const status = getDayCycleStatus(iso, analysis);
          const logEntry = dailyLogs[iso];
          const hasSymptoms = Array.isArray(logEntry?.symptoms) && logEntry.symptoms.length > 0;
          const hasMoods = Array.isArray(logEntry?.moods) && logEntry.moods.length > 0;

          const isSelectedDay = iso === selectedDate;
          const isToday = iso === todayISO;
          const inDraftRange =
            draftStart &&
            ((draftEnd && iso >= draftStart && iso <= draftEnd) || (!draftEnd && iso === draftStart));

          const classes = ['cal-cell'];
          if (status.isLoggedPeriod) classes.push('logged-period');
          else if (status.isPredictedPeriod) classes.push('predicted-period');
          else if (status.phase) classes.push(`phase-${status.phase.key}`);

          if (inDraftRange) classes.push('draft-selected');
          if (isSelectedDay) classes.push('selected-day');
          if (isToday) classes.push('today');

          const tooltipParts = [formatShortDate(iso)];
          if (status.isLoggedPeriod) tooltipParts.push('Logged Period');
          else if (status.isPredictedPeriod) tooltipParts.push('Estimated Period');
          else if (status.phase) tooltipParts.push(`${status.phase.label} Phase`);
          if (hasSymptoms) tooltipParts.push(`${logEntry.symptoms.length} symptom(s)`);
          if (hasMoods) tooltipParts.push(`${logEntry.moods.length} mood(s)`);

          return (
            <button
              key={iso}
              type="button"
              className={classes.join(' ')}
              title={tooltipParts.join(' • ')}
              onClick={() => handleDateClick(iso)}
            >
              <span className="cal-day-number">{String(day).padStart(2, '0')}</span>
              <span className="cal-dots-row">
                {status.isLoggedPeriod && <span className="cal-dot period-dot" />}
                {!status.isLoggedPeriod && status.phase && (
                  <span
                    className="cal-dot phase-dot"
                    style={{ backgroundColor: status.phase.color }}
                  />
                )}
                {hasSymptoms && <span className="cal-dot symptom-dot" />}
                {hasMoods && <span className="cal-dot mood-dot" />}
              </span>
            </button>
          );
        })}
      </div>

      {/* 4 Phase Legend Tiles (inspired by reference) */}
      <div className="phase-legend-grid">
        {Object.values(PHASE_META).map((ph) => (
          <div
            key={ph.key}
            className="phase-legend-tile"
            style={{ backgroundColor: ph.bg, borderColor: ph.border }}
          >
            <span className="phase-legend-dot" style={{ backgroundColor: ph.color }} />
            <span>{ph.label}</span>
          </div>
        ))}
      </div>

      <div className="calendar-swatch-row">
        <span className="swatch-item">
          <span className="swatch-box logged" /> Logged Period
        </span>
        <span className="swatch-item">
          <span className="swatch-box predicted" /> Predicted Period (Estimate)
        </span>
        <span className="swatch-item">
          <span className="cal-dot symptom-dot" /> Symptoms
        </span>
        <span className="swatch-item">
          <span className="cal-dot mood-dot" /> Mood
        </span>
      </div>

      {/* Period Date Range Form */}
      <form className="period-log-form" onSubmit={handleSavePeriodSubmit}>
        <div className="period-log-header">
          <strong>Log Period Dates</strong>
          {draftStart && (
            <span className="period-draft-hint">
              Selected: {formatShortDate(draftStart)}
              {draftEnd ? ` – ${formatShortDate(draftEnd)}` : ' (pick end date or save 5-day default)'}
            </span>
          )}
        </div>

        <div className="period-date-inputs">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="period-start-input">Period Start Date</label>
            <input
              id="period-start-input"
              type="date"
              className="form-input"
              max={todayISO}
              value={draftStart}
              onChange={(e) => {
                setDraftStart(e.target.value);
                setFormError('');
              }}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="period-end-input">Period End Date</label>
            <input
              id="period-end-input"
              type="date"
              className="form-input"
              min={draftStart || undefined}
              value={draftEnd}
              onChange={(e) => {
                setDraftEnd(e.target.value);
                setFormError('');
              }}
            />
          </div>

          <button type="submit" className="btn-primary period-save-btn">
            Save Period
          </button>
        </div>

        {formError && <p className="period-form-error">{formError}</p>}
      </form>
    </div>
  );
}
