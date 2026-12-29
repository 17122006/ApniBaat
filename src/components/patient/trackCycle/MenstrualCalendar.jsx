import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  CalendarPlus,
  MousePointerClick,
  X,
  Droplets,
  Check,
  AlertCircle,
} from 'lucide-react';
import {
  FLOW_META,
  addDaysISO,
  diffDaysISO,
  findOverlappingPeriod,
  formatCompactDate,
  formatShortDate,
  getDayCycleStatus,
  getTodayISO,
  hasDailyLogContent,
  parseISO,
  toISO,
  validatePeriodRange,
} from '../../../utils/cycleTracker';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function MenstrualCalendar({
  analysis,
  dailyLogs,
  selectedDate,
  editingPeriod,
  onSelectDate,
  onSavePeriod,
  onCancelEdit,
}) {
  const todayISO = getTodayISO();
  const initialDate = useMemo(() => new Date(), []);
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth()); // 0-11

  const [selectionMode, setSelectionMode] = useState('inspect'); // 'inspect' | 'period-range'
  const [draftStart, setDraftStart] = useState('');
  const [draftEnd, setDraftEnd] = useState('');
  const [formError, setFormError] = useState('');

  // Populate form when user clicks Edit on an existing period record
  useEffect(() => {
    if (editingPeriod) {
      setDraftStart(editingPeriod.startDate);
      setDraftEnd(editingPeriod.endDate);
      setSelectionMode('period-range');
      setFormError('');
      const dt = parseISO(editingPeriod.startDate);
      if (!Number.isNaN(dt.getTime())) {
        setViewYear(dt.getFullYear());
        setViewMonth(dt.getMonth());
      }
    }
  }, [editingPeriod]);

  const monthTitle = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const calendarDays = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const startOffset = firstOfMonth.getDay();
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

  const handleClearDraft = () => {
    setDraftStart('');
    setDraftEnd('');
    setFormError('');
    if (editingPeriod) {
      onCancelEdit?.();
      setSelectionMode('inspect');
    }
  };

  const handleDateClick = (iso) => {
    onSelectDate(iso);
    if (selectionMode !== 'period-range') return;

    setFormError('');

    if (!draftStart || (draftStart && draftEnd)) {
      if (iso > todayISO) {
        setFormError('Period start date cannot be in the future.');
        return;
      }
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
      setFormError('Please pick a period start date.');
      return;
    }

    const effectiveEnd = draftEnd || addDaysISO(draftStart, 4);
    const validation = validatePeriodRange(draftStart, effectiveEnd, todayISO);
    if (!validation.valid) {
      setFormError(validation.message);
      return;
    }

    const overlap = findOverlappingPeriod(
      analysis.sortedPeriods,
      { startDate: draftStart, endDate: effectiveEnd },
      editingPeriod?.id || null
    );

    if (overlap) {
      setFormError(
        `These dates overlap with your logged period (${formatCompactDate(overlap.startDate)} – ${formatCompactDate(overlap.endDate)}). Please adjust the dates or edit that record.`
      );
      return;
    }

    onSavePeriod({
      id: editingPeriod?.id || null,
      startDate: draftStart,
      endDate: effectiveEnd,
    });

    setDraftStart('');
    setDraftEnd('');
    setSelectionMode('inspect');
  };

  const draftDuration =
    draftStart && draftEnd && draftEnd >= draftStart
      ? diffDaysISO(draftStart, draftEnd) + 1
      : null;

  return (
    <div className="card mp-calendar-card">
      {/* Top Bar */}
      <div className="mp-cal-header">
        <div>
          <h3 className="mp-section-title">Menstrual Calendar</h3>
          <p className="mp-section-sub">
            {selectionMode === 'period-range'
              ? editingPeriod
                ? 'Adjust the start and end dates to update this period'
                : 'Tap a start and end date on the calendar (or enter below)'
              : 'Tap any day to check in symptoms, mood, flow & notes'}
          </p>
        </div>

        <div className="mp-mode-switch" role="tablist" aria-label="Calendar mode">
          <button
            type="button"
            role="tab"
            aria-selected={selectionMode === 'inspect'}
            className={`mp-mode-btn ${selectionMode === 'inspect' ? 'active' : ''}`}
            onClick={() => {
              if (editingPeriod) onCancelEdit?.();
              setSelectionMode('inspect');
              setFormError('');
            }}
          >
            <MousePointerClick size={14} /> Check-in
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={selectionMode === 'period-range'}
            className={`mp-mode-btn ${selectionMode === 'period-range' ? 'active' : ''}`}
            onClick={() => {
              setSelectionMode('period-range');
              setFormError('');
            }}
          >
            <CalendarPlus size={14} /> Log Period
          </button>
        </div>
      </div>

      {/* Month Strip */}
      <div className="mp-month-bar">
        <button
          type="button"
          className="mp-month-nav"
          aria-label="Previous month"
          onClick={goPrevMonth}
        >
          <ChevronLeft size={18} />
        </button>

        <div className="mp-month-center">
          <span className="mp-month-label">{monthTitle}</span>
          <button type="button" className="mp-today-btn" onClick={goToday}>
            Today
          </button>
        </div>

        <button
          type="button"
          className="mp-month-nav"
          aria-label="Next month"
          onClick={goNextMonth}
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Weekday Headers */}
      <div className="mp-weekdays" aria-hidden="true">
        {WEEKDAYS.map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>

      {/* Day Grid */}
      <div className="mp-cal-grid">
        {calendarDays.map((cell, index) => {
          if (!cell) {
            return <div key={`empty-${index}`} className="mp-day empty" />;
          }

          const { day, iso } = cell;
          const status = getDayCycleStatus(iso, analysis);
          const logEntry = dailyLogs[iso];
          const hasLog = hasDailyLogContent(logEntry);
          const hasSymptoms = Array.isArray(logEntry?.symptoms) && logEntry.symptoms.length > 0;
          const hasMoods = Array.isArray(logEntry?.moods) && logEntry.moods.length > 0;
          const flowLevel = logEntry?.bleeding && FLOW_META[logEntry.bleeding] ? logEntry.bleeding : '';
          const hasNote = typeof logEntry?.notes === 'string' && logEntry.notes.trim().length > 0;

          const isSelectedDay = iso === selectedDate;
          const isToday = iso === todayISO;
          const isFuture = iso > todayISO;

          const inDraftRange =
            draftStart &&
            ((draftEnd && iso >= draftStart && iso <= draftEnd) ||
              (!draftEnd && iso === draftStart));
          const isDraftStart = draftStart && iso === draftStart;
          const isDraftEnd = draftEnd && iso === draftEnd;

          const classes = ['mp-day'];
          if (status.isLoggedPeriod) {
            classes.push('logged-period');
            if (status.isPeriodSingle) classes.push('range-single');
            else if (status.isPeriodStart) classes.push('range-start');
            else if (status.isPeriodEnd) classes.push('range-end');
            else classes.push('range-mid');
          } else if (status.isPredictedPeriod) {
            classes.push('predicted-period');
            if (status.isPredictedSingle) classes.push('range-single');
            else if (status.isPredictedStart) classes.push('range-start');
            else if (status.isPredictedEnd) classes.push('range-end');
            else classes.push('range-mid');
          }

          if (inDraftRange) {
            classes.push('draft-range');
            if (isDraftStart && (!draftEnd || isDraftEnd)) classes.push('range-single');
            else if (isDraftStart) classes.push('range-start');
            else if (isDraftEnd) classes.push('range-end');
            else classes.push('range-mid');
          }

          if (isSelectedDay) classes.push('selected');
          if (isToday) classes.push('today');
          if (isFuture && selectionMode === 'period-range' && !draftStart) classes.push('muted-future');
          if (hasLog) classes.push('has-log');

          const tooltipParts = [formatShortDate(iso)];
          if (status.isLoggedPeriod) tooltipParts.push('Logged period');
          else if (status.isPredictedPeriod) tooltipParts.push('Estimated period');
          if (flowLevel) tooltipParts.push(`${flowLevel} flow`);
          if (hasSymptoms) tooltipParts.push(`${logEntry.symptoms.length} symptom(s)`);
          if (hasMoods) tooltipParts.push(`${logEntry.moods.length} mood(s)`);
          if (hasNote) tooltipParts.push('Note saved');

          return (
            <button
              key={iso}
              type="button"
              className={classes.join(' ')}
              title={tooltipParts.join(' • ')}
              aria-label={tooltipParts.join(', ')}
              aria-pressed={isSelectedDay}
              onClick={() => handleDateClick(iso)}
            >
              <span className="mp-day-num">{day}</span>
              <span className="mp-day-markers">
                {flowLevel && (
                  <span
                    className="mp-flow-bar"
                    style={{ backgroundColor: FLOW_META[flowLevel].color }}
                  />
                )}
                {!flowLevel && hasSymptoms && <span className="mp-dot symptom" />}
                {flowLevel && hasSymptoms && <span className="mp-dot symptom" />}
                {hasMoods && <span className="mp-dot mood" />}
                {hasNote && <span className="mp-dot note" />}
              </span>
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mp-legend">
        <span className="mp-legend-item">
          <span className="mp-swatch logged" /> Logged Period
        </span>
        <span className="mp-legend-item">
          <span className="mp-swatch predicted" /> Estimated Period
        </span>
        <span className="mp-legend-item">
          <span className="mp-dot-legend" style={{ background: FLOW_META.Medium.color }} /> Flow
        </span>
        <span className="mp-legend-item">
          <span className="mp-dot symptom" /> Symptoms
        </span>
        <span className="mp-legend-item">
          <span className="mp-dot mood" /> Mood
        </span>
        <span className="mp-legend-item">
          <span className="mp-dot note" /> Note
        </span>
      </div>

      {/* Period Date Form */}
      <form className="mp-period-form" onSubmit={handleSavePeriodSubmit}>
        <div className="mp-period-form-top">
          <div className="mp-period-form-title">
            <Droplets size={15} />
            <span>{editingPeriod ? 'Edit Logged Period' : 'Log Period Dates'}</span>
          </div>
          {(draftStart || editingPeriod) && (
            <button type="button" className="mp-clear-link" onClick={handleClearDraft}>
              <X size={13} /> {editingPeriod ? 'Cancel Edit' : 'Clear'}
            </button>
          )}
        </div>

        {draftStart && (
          <div className="mp-draft-summary">
            <span>
              <strong>{formatCompactDate(draftStart)}</strong>
              {draftEnd
                ? ` – ${formatCompactDate(draftEnd)}`
                : ' • default 5-day duration if end date is left blank'}
            </span>
            {draftDuration && (
              <span className="mp-draft-days">
                {draftDuration} {draftDuration === 1 ? 'day' : 'days'}
              </span>
            )}
          </div>
        )}

        <div className="mp-period-inputs">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="period-start-input">
              Start Date
            </label>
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
            <label className="form-label" htmlFor="period-end-input">
              End Date
            </label>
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

          <button type="submit" className="btn-primary mp-save-period-btn">
            <Check size={15} />
            {editingPeriod ? 'Update' : 'Save'}
          </button>
        </div>

        {formError && (
          <p className="mp-form-error" role="alert">
            <AlertCircle size={14} /> {formError}
          </p>
        )}
      </form>
    </div>
  );
}
