import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Calendar,
  CalendarHeart,
  Clock,
  Droplets,
  Sparkles,
  ArrowRight,
  Info,
} from 'lucide-react';
import CycleWheel from './trackCycle/CycleWheel';
import MenstrualCalendar from './trackCycle/MenstrualCalendar';
import DailyFeelingsTracker from './trackCycle/DailyFeelingsTracker';
import CycleHistoryPanel from './trackCycle/CycleHistoryPanel';
import {
  analyzeCycleData,
  diffDaysISO,
  formatShortDate,
  getTodayISO,
  loadTrackerState,
  saveTrackerState,
} from '../../utils/cycleTracker';
import './TrackCycleView.css';

export default function TrackCycleView({ patient, onSaveCycle, onNavigate }) {
  const userKey = patient?.email || patient?.name || 'guest';
  const todayISO = getTodayISO();

  const [trackerState, setTrackerState] = useState(() => loadTrackerState(userKey));
  const [selectedDate, setSelectedDate] = useState(todayISO);
  const [actionBanner, setActionBanner] = useState('');

  const calendarSectionRef = useRef(null);
  const dailySectionRef = useRef(null);

  // Reload if the active user changes
  useEffect(() => {
    setTrackerState(loadTrackerState(userKey));
  }, [userKey]);

  const persistState = (nextState) => {
    setTrackerState(nextState);
    saveTrackerState(userKey, nextState);
  };

  const analysis = useMemo(
    () => analyzeCycleData(trackerState.periods, trackerState.dailyLogs, todayISO),
    [trackerState.periods, trackerState.dailyLogs, todayISO]
  );

  // Sync latest computed cycle info back into parent app state for Health Analysis & Report compatibility
  const syncWithApp = (nextPeriods, nextDailyLogs) => {
    const nextAnalysis = analyzeCycleData(nextPeriods, nextDailyLogs, todayISO);
    const todayLog = nextDailyLogs[todayISO] || {};
    if (nextAnalysis.hasData && typeof onSaveCycle === 'function') {
      onSaveCycle({
        lastPeriodDate: nextAnalysis.latestPeriod.startDate,
        cycleLength: nextAnalysis.effectiveCycleLength,
        symptoms: todayLog.symptoms || patient.symptoms || [],
        otherSymptomText: '',
      });
    } else if (typeof onSaveCycle === 'function') {
      onSaveCycle({
        lastPeriodDate: patient.lastPeriodDate,
        cycleLength: patient.cycleLength,
        symptoms: todayLog.symptoms || [],
        otherSymptomText: '',
      });
    }
  };

  const handleSavePeriod = ({ startDate, endDate }) => {
    const newPeriod = {
      id: `per-${Date.now()}`,
      startDate,
      endDate,
    };

    // Replace overlapping entry if the user re-logs the exact same startDate
    const filtered = trackerState.periods.filter((p) => p.startDate !== startDate);
    const nextPeriods = [...filtered, newPeriod];
    const nextState = {
      ...trackerState,
      periods: nextPeriods,
    };

    persistState(nextState);
    syncWithApp(nextPeriods, nextState.dailyLogs);
    setActionBanner(`Period saved (${formatShortDate(startDate)} – ${formatShortDate(endDate)}). Calendar & predictions updated.`);
  };

  const handleDeletePeriod = (periodId) => {
    const nextPeriods = trackerState.periods.filter((p) => p.id !== periodId);
    const nextState = {
      ...trackerState,
      periods: nextPeriods,
    };
    persistState(nextState);
    if (nextPeriods.length > 0) {
      syncWithApp(nextPeriods, nextState.dailyLogs);
    }
    setActionBanner('Cycle record removed and history recalculated.');
  };

  const handleSaveDailyLog = (dateISO, { symptoms, moods }) => {
    const nextDailyLogs = {
      ...trackerState.dailyLogs,
      [dateISO]: {
        symptoms,
        moods,
        updatedAt: new Date().toISOString(),
      },
    };
    const nextState = {
      ...trackerState,
      dailyLogs: nextDailyLogs,
    };

    persistState(nextState);
    if (dateISO === todayISO) {
      syncWithApp(nextState.periods, nextDailyLogs);
    }
    setActionBanner(`Saved ${symptoms.length} symptom(s) and ${moods.length} mood(s) for ${formatShortDate(dateISO)}.`);
  };

  const scrollToSection = (ref) => {
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Next period countdown text
  let nextPeriodCountdownText = 'Log your first period to calculate';
  let nextPeriodExactDate = 'Not calculated yet';
  let nextPeriodWindowText = '';

  if (analysis.hasData && analysis.estimatedNextPeriod) {
    const daysLeft = diffDaysISO(todayISO, analysis.estimatedNextPeriod.startDate);
    nextPeriodExactDate = formatShortDate(analysis.estimatedNextPeriod.startDate);
    nextPeriodWindowText = `Est. ${formatShortDate(analysis.estimatedNextPeriod.startDate)} – ${formatShortDate(
      analysis.estimatedNextPeriod.endDate
    )}`;
    if (daysLeft > 1) {
      nextPeriodCountdownText = `In ${daysLeft} days`;
    } else if (daysLeft === 1) {
      nextPeriodCountdownText = 'Tomorrow (in 1 day)';
    } else if (daysLeft === 0) {
      nextPeriodCountdownText = 'Expected today';
    } else {
      nextPeriodCountdownText = `${Math.abs(daysLeft)} day(s) past estimate`;
    }
  }

  const todayEntry = trackerState.dailyLogs[selectedDate] || { symptoms: [], moods: [] };

  return (
    <div className="track-cycle-page">
      {/* Page Header */}
      <div className="page-header">
        <div className="page-title-wrap">
          <div className="page-icon-circle">
            <CalendarHeart size={20} />
          </div>
          <div>
            <h2 className="page-title">Menstrual Cycle Tracker</h2>
            <p className="page-subtitle">
              Track your cycle phases, daily symptoms, moods, and next period estimates
            </p>
          </div>
        </div>

        <button
          type="button"
          className="btn-secondary"
          onClick={() => onNavigate('health-analysis')}
        >
          View Analysis <ArrowRight size={15} />
        </button>
      </div>

      {actionBanner && (
        <div className="track-feedback-banner" role="status">
          <Sparkles size={16} />
          <span>{actionBanner}</span>
        </div>
      )}

      {/* 1. Main Cycle Tracking Dashboard */}
      <section className="card cycle-hero-dashboard" aria-label="Cycle Tracking Dashboard">
        <div className="cycle-hero-left">
          <CycleWheel
            analysis={analysis}
            onQuickLogClick={() => scrollToSection(calendarSectionRef)}
          />

          {/* Tilted / Pastel Quick Action Cards inspired by reference */}
          <div className="cycle-quick-cards">
            <button
              type="button"
              className="cycle-mini-card peach"
              onClick={() => scrollToSection(dailySectionRef)}
            >
              <span className="mini-card-kicker">Mood</span>
              <strong>
                {todayEntry.moods.length > 0 ? todayEntry.moods.slice(0, 2).join(', ') : 'How are you feeling?'}
              </strong>
            </button>

            <button
              type="button"
              className="cycle-mini-card pink"
              onClick={() => scrollToSection(dailySectionRef)}
            >
              <span className="mini-card-kicker">Symptoms</span>
              <strong>
                {todayEntry.symptoms.length > 0
                  ? `${todayEntry.symptoms.length} logged`
                  : 'Any symptoms today?'}
              </strong>
            </button>

            <button
              type="button"
              className="cycle-mini-card lavender"
              onClick={() => scrollToSection(calendarSectionRef)}
            >
              <span className="mini-card-kicker">Calendar</span>
              <strong>Log period dates</strong>
            </button>
          </div>
        </div>

        <div className="cycle-hero-right">
          {!analysis.hasData ? (
            <div className="cycle-empty-hero-box">
              <span className="status-badge moderate">Getting Started</span>
              <h3>Welcome to Your Cycle Tracker ♡</h3>
              <p>
                You haven&apos;t logged any period dates yet. Select your most recent period start and end
                dates in the calendar below to unlock your current cycle day, phase wheel, and next period estimate.
              </p>
              <button
                type="button"
                className="btn-primary"
                onClick={() => scrollToSection(calendarSectionRef)}
              >
                <Calendar size={16} /> Select Period Dates Below
              </button>
            </div>
          ) : (
            <>
              {/* Prominent Next Period Start Card */}
              <div className="next-period-spotlight">
                <div className="next-period-top">
                  <span className="next-period-badge">Next Period Starts (Estimate)</span>
                  <span className="next-period-countdown">{nextPeriodCountdownText}</span>
                </div>
                <div className="next-period-date-main">{nextPeriodExactDate}</div>
                <p className="next-period-window">
                  {nextPeriodWindowText} •{' '}
                  {analysis.avgCycleLength
                    ? `Based on your ${analysis.avgCycleLength}-day average cycle`
                    : 'Estimated using a 28-day baseline until your 2nd cycle is logged'}
                </p>
              </div>

              {/* Phase Insight Strip */}
              <div
                className="phase-insight-box"
                style={{
                  backgroundColor: analysis.currentPhase.bg,
                  borderColor: analysis.currentPhase.border,
                }}
              >
                <div className="phase-insight-title" style={{ color: analysis.currentPhase.color }}>
                  {analysis.currentPhase.title} • Day {analysis.currentCycleDay}
                </div>
                <p>{analysis.currentPhase.description}</p>
              </div>
            </>
          )}

          {/* 4 Summary Metric Tiles */}
          <div className="cycle-metrics-grid">
            <div className="cycle-metric-tile">
              <div className="metric-icon-wrap pink">
                <CalendarHeart size={18} />
              </div>
              <span className="metric-label">Current Cycle Day</span>
              <strong className="metric-value">
                {analysis.hasData ? `Day ${analysis.currentCycleDay}` : '—'}
              </strong>
            </div>

            <div className="cycle-metric-tile">
              <div className="metric-icon-wrap lavender">
                <Sparkles size={18} />
              </div>
              <span className="metric-label">Current Phase</span>
              <strong className="metric-value">
                {analysis.hasData ? analysis.currentPhase.label : '—'}
              </strong>
            </div>

            <div className="cycle-metric-tile">
              <div className="metric-icon-wrap peach">
                <Clock size={18} />
              </div>
              <span className="metric-label">Avg. Cycle Length</span>
              <strong className="metric-value">
                {analysis.avgCycleLength
                  ? `${analysis.avgCycleLength} days`
                  : analysis.hasData
                  ? 'Log 2+ cycles'
                  : '—'}
              </strong>
            </div>

            <div className="cycle-metric-tile">
              <div className="metric-icon-wrap blue">
                <Droplets size={18} />
              </div>
              <span className="metric-label">Avg. Period Duration</span>
              <strong className="metric-value">
                {analysis.avgPeriodDuration ? `${analysis.avgPeriodDuration} days` : '—'}
              </strong>
            </div>
          </div>

          <div className="prediction-disclaimer-note">
            <Info size={15} />
            <span>
              Predictions and next period dates are <strong>estimates</strong> calculated from your logged start
              dates, not confirmed medical dates.
            </span>
          </div>
        </div>
      </section>

      {/* 2. Interactive Menstrual Calendar & 3-4. Daily Symptom + Mood Tracking */}
      <div className="track-middle-grid">
        <div ref={calendarSectionRef}>
          <MenstrualCalendar
            analysis={analysis}
            dailyLogs={trackerState.dailyLogs}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            onSavePeriod={handleSavePeriod}
          />
        </div>

        <div ref={dailySectionRef}>
          <DailyFeelingsTracker
            selectedDate={selectedDate}
            dailyLog={trackerState.dailyLogs[selectedDate]}
            onSaveDailyLog={handleSaveDailyLog}
          />
        </div>
      </div>

      {/* 5. Cycle History & Regularity Graph */}
      <CycleHistoryPanel analysis={analysis} onDeletePeriod={handleDeletePeriod} />
    </div>
  );
}
