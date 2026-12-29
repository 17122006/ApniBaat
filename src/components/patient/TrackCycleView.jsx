import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  CalendarCheck2,
  CalendarHeart,
  CheckCircle2,
  Clock,
  Droplets,
  FileDown,
  Info,
  NotebookPen,
  Plus,
  Sparkles,
  X,
} from 'lucide-react';
import MenstrualCalendar from './trackCycle/MenstrualCalendar';
import DailyFeelingsTracker from './trackCycle/DailyFeelingsTracker';
import MenstrualInsightsPanel from './trackCycle/MenstrualInsightsPanel';
import CycleHistoryPanel from './trackCycle/CycleHistoryPanel';
import PeriodSummaryModal from './trackCycle/PeriodSummaryModal';
import {
  addDaysISO,
  analyzeCycleData,
  diffDaysISO,
  findOverlappingPeriod,
  formatCompactDate,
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
  const [editingPeriod, setEditingPeriod] = useState(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [actionBanner, setActionBanner] = useState('');

  const calendarSectionRef = useRef(null);
  const dailySectionRef = useRef(null);
  const bannerTimerRef = useRef(null);

  useEffect(() => {
    setTrackerState(loadTrackerState(userKey));
    setSelectedDate(getTodayISO());
    setEditingPeriod(null);
  }, [userKey]);

  useEffect(() => {
    return () => {
      if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
    };
  }, []);

  const showBanner = (message) => {
    setActionBanner(message);
    if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
    bannerTimerRef.current = setTimeout(() => {
      setActionBanner('');
    }, 4500);
  };

  const persistState = (nextState) => {
    setTrackerState(nextState);
    saveTrackerState(userKey, nextState);
  };

  const analysis = useMemo(
    () => analyzeCycleData(trackerState.periods, trackerState.dailyLogs, todayISO),
    [trackerState.periods, trackerState.dailyLogs, todayISO]
  );

  // Sync latest period & today's symptoms with main app state (for Health Analysis & Report)
  const syncWithApp = (nextPeriods, nextDailyLogs) => {
    const nextAnalysis = analyzeCycleData(nextPeriods, nextDailyLogs, todayISO);
    const todayLog = nextDailyLogs[todayISO] || {};

    if (typeof onSaveCycle !== 'function') return;

    if (nextAnalysis.hasData) {
      onSaveCycle({
        lastPeriodDate: nextAnalysis.latestPeriod.startDate,
        cycleLength: nextAnalysis.effectiveCycleLength,
        symptoms: Array.isArray(todayLog.symptoms)
          ? todayLog.symptoms
          : patient?.symptoms || [],
        otherSymptomText: '',
      });
    } else {
      onSaveCycle({
        lastPeriodDate: '',
        cycleLength: patient?.cycleLength || 28,
        symptoms: Array.isArray(todayLog.symptoms) ? todayLog.symptoms : [],
        otherSymptomText: '',
      });
    }
  };

  const handleSavePeriod = ({ id, startDate, endDate }) => {
    let nextPeriods;

    if (id) {
      nextPeriods = trackerState.periods.map((period) =>
        period.id === id ? { ...period, startDate, endDate } : period
      );
      setEditingPeriod(null);
      showBanner(
        `Period updated (${formatCompactDate(startDate)} – ${formatCompactDate(endDate)}).`
      );
    } else {
      const newPeriod = {
        id: `per-${Date.now()}`,
        startDate,
        endDate,
      };
      nextPeriods = [...trackerState.periods, newPeriod];
      showBanner(
        `Period saved (${formatCompactDate(startDate)} – ${formatCompactDate(endDate)}). Calendar and estimate updated.`
      );
    }

    const nextState = {
      ...trackerState,
      periods: nextPeriods,
    };

    persistState(nextState);
    syncWithApp(nextPeriods, nextState.dailyLogs);
  };

  // One-click quick log: Period started today (uses avg duration or 5-day default)
  const handleQuickStartToday = () => {
    const defaultDays = analysis.avgPeriodDuration || 5;
    const candidate = {
      startDate: todayISO,
      endDate: addDaysISO(todayISO, Math.max(0, defaultDays - 1)),
    };
    const overlap = findOverlappingPeriod(trackerState.periods, candidate);
    if (overlap) {
      setEditingPeriod(overlap);
      calendarSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      showBanner('Today overlaps an existing period — adjust its dates below.');
      return;
    }
    handleSavePeriod({ id: null, ...candidate });
    setSelectedDate(todayISO);
  };

  // One-click quick log: End active period today
  const handleQuickEndToday = () => {
    if (!analysis.activePeriod) return;
    handleSavePeriod({
      id: analysis.activePeriod.id,
      startDate: analysis.activePeriod.startDate,
      endDate: todayISO,
    });
  };

  const handleEditPeriod = (periodRow) => {
    setEditingPeriod({
      id: periodRow.id,
      startDate: periodRow.startDate,
      endDate: periodRow.endDate,
    });
    calendarSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleDeletePeriod = (periodId) => {
    const nextPeriods = trackerState.periods.filter((period) => period.id !== periodId);
    const nextState = {
      ...trackerState,
      periods: nextPeriods,
    };

    if (editingPeriod?.id === periodId) {
      setEditingPeriod(null);
    }

    persistState(nextState);
    syncWithApp(nextPeriods, nextState.dailyLogs);
    showBanner('Period record deleted and history updated.');
  };

  const handleSaveDailyLog = (dateISO, logData) => {
    const nextDailyLogs = {
      ...trackerState.dailyLogs,
      [dateISO]: {
        ...trackerState.dailyLogs[dateISO],
        ...logData,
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

    showBanner(`Daily check-in saved for ${formatCompactDate(dateISO)}.`);
  };

  const handleClearDailyLog = (dateISO) => {
    if (!trackerState.dailyLogs[dateISO]) return;

    const nextDailyLogs = { ...trackerState.dailyLogs };
    delete nextDailyLogs[dateISO];

    const nextState = {
      ...trackerState,
      dailyLogs: nextDailyLogs,
    };

    persistState(nextState);

    if (dateISO === todayISO) {
      syncWithApp(nextState.periods, nextDailyLogs);
    }

    showBanner(`Cleared check-in for ${formatCompactDate(dateISO)}.`);
  };

  const handleTogglePrepItem = (itemId) => {
    const current = trackerState.prepChecklist || {};
    const nextState = {
      ...trackerState,
      prepChecklist: {
        ...current,
        [itemId]: !current[itemId],
      },
    };
    persistState(nextState);
  };

  const scrollToSection = (ref) => {
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Next period estimate formatting
  let countdownText = '';
  let nextDateText = '—';
  let nextWindowText = '';

  if (analysis.hasData && analysis.estimatedNextPeriod) {
    const daysLeft = diffDaysISO(todayISO, analysis.estimatedNextPeriod.startDate);
    nextDateText = formatShortDate(analysis.estimatedNextPeriod.startDate);
    nextWindowText = `${formatCompactDate(analysis.estimatedNextPeriod.startDate)} – ${formatCompactDate(analysis.estimatedNextPeriod.endDate)}`;

    if (daysLeft > 1) countdownText = `In ${daysLeft} days`;
    else if (daysLeft === 1) countdownText = 'Tomorrow';
    else if (daysLeft === 0) countdownText = 'Expected today';
    else countdownText = `${Math.abs(daysLeft)} day${Math.abs(daysLeft) === 1 ? '' : 's'} past estimate`;
  }

  const isSelectedPeriodDay = analysis.sortedPeriods.some(
    (period) => selectedDate >= period.startDate && selectedDate <= period.endDate
  );

  return (
    <div className="mp-page">
      {/* Page Header */}
      <div className="page-header">
        <div className="page-title-wrap">
          <div className="page-icon-circle mp-header-icon">
            <CalendarHeart size={20} />
          </div>

          <div>
            <h2 className="page-title">Menstrual Tracker</h2>
            <p className="page-subtitle">
              Track period dates, flow, pain comfort, symptoms, hydration, and doctor-ready notes
            </p>
          </div>
        </div>

        <div className="mp-header-actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setExportOpen(true)}
          >
            <FileDown size={15} /> Export Summary
          </button>

          <button
            type="button"
            className="btn-secondary"
            onClick={() => onNavigate?.('health-analysis')}
          >
            View Analysis <ArrowRight size={15} />
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {actionBanner && (
        <div className="mp-toast-banner" role="status">
          <div className="mp-toast-banner-text">
            <Sparkles size={15} />
            <span>{actionBanner}</span>
          </div>
          <button
            type="button"
            className="mp-toast-close"
            aria-label="Dismiss message"
            onClick={() => setActionBanner('')}
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Premium Rose & Lavender Hero Summary */}
      <section className="card mp-hero" aria-label="Menstrual Summary">
        <div className="mp-hero-spotlight">
          {!analysis.hasData ? (
            <div className="mp-hero-empty">
              <span className="mp-hero-kicker">
                <Sparkles size={12} /> Getting Started
              </span>
              <h3>A calmer way to track every period</h3>
              <p>
                Log your most recent period dates to track flow intensity, clotting, pain score,
                hydration, and generate a clean summary for your doctor.
              </p>
              <div className="mp-hero-actions">
                <button type="button" className="btn-primary" onClick={handleQuickStartToday}>
                  <Plus size={15} /> Period Started Today
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => scrollToSection(calendarSectionRef)}
                >
                  <Calendar size={15} /> Pick Past Dates
                </button>
              </div>
            </div>
          ) : analysis.activePeriod ? (
            <div className="mp-hero-active">
              <div className="mp-spotlight-top">
                <span className="mp-hero-kicker active">
                  <Droplets size={13} /> Period Active
                </span>
                <span className="mp-countdown-pill active">
                  Day {analysis.activePeriod.dayNumber} of {analysis.activePeriod.duration}
                </span>
              </div>
              <div className="mp-spotlight-date">
                {formatCompactDate(analysis.activePeriod.startDate)} –{' '}
                {formatCompactDate(analysis.activePeriod.endDate)}
              </div>
              <p className="mp-spotlight-sub">
                Next estimated period after this:{' '}
                <strong>{nextDateText}</strong> ({nextWindowText}).
              </p>
              <div className="mp-hero-actions">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => {
                    setSelectedDate(todayISO);
                    scrollToSection(dailySectionRef);
                  }}
                >
                  Log Today&apos;s Check-in
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={handleQuickEndToday}
                >
                  <CheckCircle2 size={15} /> Ended Today
                </button>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => handleEditPeriod(analysis.activePeriod)}
                >
                  Adjust Dates
                </button>
              </div>
            </div>
          ) : (
            <div className="mp-hero-next">
              <div className="mp-spotlight-top">
                <span className="mp-hero-kicker">Estimated Next Period</span>
                <span
                  className={`mp-countdown-pill ${analysis.isPastEstimate ? 'past' : ''}`}
                >
                  {countdownText}
                </span>
              </div>
              <div className="mp-spotlight-date">{nextDateText}</div>
              <p className="mp-spotlight-sub">
                Estimated window: <strong>{nextWindowText}</strong> •{' '}
                {analysis.avgCycleLength
                  ? `Based on your ${analysis.avgCycleLength}-day average gap`
                  : 'Using a 28-day baseline until you log a 2nd period'}
              </p>
              <div className="mp-hero-actions">
                <button type="button" className="btn-primary" onClick={handleQuickStartToday}>
                  <Droplets size={15} /> Period Started Today
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setSelectedDate(todayISO);
                    scrollToSection(dailySectionRef);
                  }}
                >
                  Daily Check-in
                </button>
              </div>
              <div className="mp-estimate-note">
                <Info size={13} />
                <span>
                  This date is an estimate based on past start dates, not a medical prediction.
                </span>
              </div>
            </div>
          )}
        </div>

        {/* 4 Clean KPI Tiles */}
        <div className="mp-kpi-grid">
          <div className="mp-kpi-card">
            <div className="mp-kpi-icon rose">
              <CalendarHeart size={18} />
            </div>
            <span className="mp-kpi-label">Last Period</span>
            <strong className="mp-kpi-value">
              {analysis.hasData
                ? `${formatCompactDate(analysis.latestPeriod.startDate)} – ${formatCompactDate(analysis.latestPeriod.endDate)}`
                : 'Not logged'}
            </strong>
          </div>

          <div className="mp-kpi-card">
            <div className="mp-kpi-icon purple">
              <Clock size={18} />
            </div>
            <span className="mp-kpi-label">Avg. Duration</span>
            <strong className="mp-kpi-value">
              {analysis.avgPeriodDuration ? `${analysis.avgPeriodDuration} days` : '—'}
            </strong>
          </div>

          <div className="mp-kpi-card">
            <div className="mp-kpi-icon blush">
              <CalendarCheck2 size={18} />
            </div>
            <span className="mp-kpi-label">Next Estimate</span>
            <strong className="mp-kpi-value">
              {analysis.hasData ? formatCompactDate(analysis.estimatedNextPeriod.startDate) : '—'}
            </strong>
          </div>

          <div className="mp-kpi-card">
            <div className="mp-kpi-icon plum">
              <NotebookPen size={18} />
            </div>
            <span className="mp-kpi-label">Check-ins Logged</span>
            <strong className="mp-kpi-value">
              {analysis.totalDailyLogs}{' '}
              {analysis.totalDailyLogs === 1 ? 'day' : 'days'}
            </strong>
          </div>
        </div>
      </section>

      {/* Main Split: Interactive Calendar + Upgraded Tabbed Daily Check-in */}
      <div className="mp-main-grid">
        <div ref={calendarSectionRef}>
          <MenstrualCalendar
            analysis={analysis}
            dailyLogs={trackerState.dailyLogs}
            selectedDate={selectedDate}
            editingPeriod={editingPeriod}
            onSelectDate={setSelectedDate}
            onSavePeriod={handleSavePeriod}
            onCancelEdit={() => setEditingPeriod(null)}
          />
        </div>

        <div ref={dailySectionRef}>
          <DailyFeelingsTracker
            selectedDate={selectedDate}
            dailyLog={trackerState.dailyLogs[selectedDate]}
            isPeriodDay={isSelectedPeriodDay}
            onSaveDailyLog={handleSaveDailyLog}
            onClearDailyLog={handleClearDailyLog}
          />
        </div>
      </div>

      {/* Menstrual Insights, Flow Breakdown, Top Symptoms & Prep Checklist */}
      <MenstrualInsightsPanel
        analysis={analysis}
        prepChecklist={trackerState.prepChecklist}
        onTogglePrepItem={handleTogglePrepItem}
      />

      {/* Searchable, Filterable Period History Cards */}
      <CycleHistoryPanel
        analysis={analysis}
        onEditPeriod={handleEditPeriod}
        onDeletePeriod={handleDeletePeriod}
      />

      {/* Doctor-Ready Export Summary Modal */}
      <PeriodSummaryModal
        isOpen={exportOpen}
        onClose={() => setExportOpen(false)}
        patientName={patient?.name}
        analysis={analysis}
        dailyLogs={trackerState.dailyLogs}
      />
    </div>
  );
}
