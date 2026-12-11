export const TRACKER_SYMPTOMS = [
  'Cramps',
  'Headache',
  'Acne',
  'Bloating',
  'Fatigue',
  'Nausea',
  'Breast tenderness',
  'Cravings',
];

export const TRACKER_MOODS = [
  'Happy',
  'Calm',
  'Sad',
  'Anxious',
  'Stressed',
  'Irritated',
  'Tired',
];

export const PHASE_META = {
  menstrual: {
    key: 'menstrual',
    label: 'Menstrual',
    title: 'Menstrual Phase',
    description: 'Shedding phase — prioritize rest, warmth, iron-rich foods, and gentle movement.',
    color: '#e85d92',
    bg: '#fdeaf2',
    border: '#f9c5da',
  },
  follicular: {
    key: 'follicular',
    label: 'Follicular',
    title: 'Follicular Phase',
    description: 'Energy rises as follicles mature — great time for fresh meals and active routines.',
    color: '#7b48a3',
    bg: '#f2eafb',
    border: '#dcc6f5',
  },
  ovulation: {
    key: 'ovulation',
    label: 'Ovulation',
    title: 'Ovulation Window',
    description: 'Peak fertility window — stay hydrated and notice natural energy or cervical cues.',
    color: '#d97742',
    bg: '#fff0e5',
    border: '#f7d0b5',
  },
  luteal: {
    key: 'luteal',
    label: 'Luteal',
    title: 'Luteal Phase',
    description: 'Progesterone rises — support calm sleep, magnesium-rich foods, and stress relief.',
    color: '#5b6fd6',
    bg: '#edf1ff',
    border: '#cad5fb',
  },
};

export function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseISO(isoStr) {
  const [y, m, d] = String(isoStr).split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function toISO(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysISO(isoStr, days) {
  const dt = parseISO(isoStr);
  dt.setDate(dt.getDate() + days);
  return toISO(dt);
}

export function diffDaysISO(fromISO, toISOStr) {
  const a = parseISO(fromISO);
  const b = parseISO(toISOStr);
  const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((utcB - utcA) / 86400000);
}

export function formatShortDate(isoStr) {
  if (!isoStr) return '—';
  return parseISO(isoStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatMonthYear(isoStr) {
  if (!isoStr) return '';
  return parseISO(isoStr).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });
}

export function getStorageKey(email) {
  const id = (email || 'guest').trim().toLowerCase();
  return `apnibaat_cycle_tracker_v1:${id}`;
}

export function loadTrackerState(email) {
  try {
    const raw = localStorage.getItem(getStorageKey(email));
    if (!raw) {
      return { periods: [], dailyLogs: {} };
    }
    const parsed = JSON.parse(raw);
    return {
      periods: Array.isArray(parsed.periods) ? parsed.periods : [],
      dailyLogs: parsed.dailyLogs && typeof parsed.dailyLogs === 'object' ? parsed.dailyLogs : {},
    };
  } catch {
    return { periods: [], dailyLogs: {} };
  }
}

export function saveTrackerState(email, state) {
  localStorage.setItem(getStorageKey(email), JSON.stringify(state));
}

export function sortPeriodsAsc(periods) {
  return [...periods].sort((a, b) => a.startDate.localeCompare(b.startDate));
}

/**
 * Computes cycle summary, cycle history with actual inter-period lengths,
 * current cycle day/phase, and future period estimates strictly from user-logged data.
 */
export function analyzeCycleData(periods, dailyLogs = {}, todayISO = getTodayISO()) {
  const sorted = sortPeriodsAsc(periods);
  if (sorted.length === 0) {
    return {
      hasData: false,
      sortedPeriods: [],
      historyRows: [],
      avgCycleLength: null,
      effectiveCycleLength: null,
      avgPeriodDuration: null,
      latestPeriod: null,
      currentCycleDay: null,
      currentPhase: null,
      estimatedNextPeriod: null,
      predictedPeriods: [],
      ovulationDayIndex: null,
      cycleCountWithLengths: 0,
    };
  }

  // Compute duration and actual cycle length (startDate[i] - startDate[i-1])
  const durations = sorted.map((p) => Math.max(1, diffDaysISO(p.startDate, p.endDate) + 1));
  const avgPeriodDuration = Math.round(
    durations.reduce((acc, d) => acc + d, 0) / durations.length
  );

  const cycleIntervals = [];
  const enriched = sorted.map((p, idx) => {
    const duration = durations[idx];
    const cycleLength = idx > 0 ? diffDaysISO(sorted[idx - 1].startDate, p.startDate) : null;
    if (cycleLength !== null && cycleLength > 0) {
      cycleIntervals.push(cycleLength);
    }

    // Gather symptoms and moods logged between this period's start and next period's start (or today)
    const rangeEnd = idx < sorted.length - 1 ? addDaysISO(sorted[idx + 1].startDate, -1) : todayISO;
    const symptomSet = new Set();
    const moodSet = new Set();
    let logCount = 0;

    Object.entries(dailyLogs).forEach(([dateKey, entry]) => {
      if (dateKey >= p.startDate && dateKey <= rangeEnd) {
        const hasSym = Array.isArray(entry?.symptoms) && entry.symptoms.length > 0;
        const hasMood = Array.isArray(entry?.moods) && entry.moods.length > 0;
        if (hasSym || hasMood) {
          logCount += 1;
          (entry.symptoms || []).forEach((s) => symptomSet.add(s));
          (entry.moods || []).forEach((m) => moodSet.add(m));
        }
      }
    });

    return {
      ...p,
      duration,
      cycleLength,
      monthLabel: formatMonthYear(p.startDate),
      loggedSymptoms: Array.from(symptomSet),
      loggedMoods: Array.from(moodSet),
      logCount,
    };
  });

  const avgCycleLength =
    cycleIntervals.length > 0
      ? Math.round(cycleIntervals.reduce((acc, c) => acc + c, 0) / cycleIntervals.length)
      : null;

  // Use actual average when >= 2 periods logged; otherwise 28-day baseline strictly for initial estimate
  const effectiveCycleLength = avgCycleLength || 28;
  const ovulationDayIndex = Math.max(avgPeriodDuration + 3, effectiveCycleLength - 14);

  const historyRows = enriched.map((row) => {
    if (row.cycleLength === null) {
      return { ...row, regularity: 'Baseline' };
    }
    const withinRange = row.cycleLength >= 21 && row.cycleLength <= 35;
    const closeToAvg = avgCycleLength ? Math.abs(row.cycleLength - avgCycleLength) <= 4 : true;
    return {
      ...row,
      regularity: withinRange && closeToAvg ? 'Regular' : 'Irregular',
    };
  });

  const latestPeriod = enriched[enriched.length - 1];
  const rawCycleDay = diffDaysISO(latestPeriod.startDate, todayISO) + 1;
  const currentCycleDay = rawCycleDay >= 1 ? rawCycleDay : 1;

  // Determine current phase
  const isTodayInLoggedPeriod = sorted.some(
    (p) => todayISO >= p.startDate && todayISO <= p.endDate
  );

  let currentPhaseKey = 'luteal';
  if (isTodayInLoggedPeriod || currentCycleDay <= avgPeriodDuration) {
    currentPhaseKey = 'menstrual';
  } else if (currentCycleDay <= ovulationDayIndex - 2) {
    currentPhaseKey = 'follicular';
  } else if (currentCycleDay <= ovulationDayIndex + 1) {
    currentPhaseKey = 'ovulation';
  } else {
    currentPhaseKey = 'luteal';
  }

  // Estimate next 3 future cycles based on latest logged start date + effectiveCycleLength
  const predictedPeriods = [1, 2, 3].map((k) => {
    const startDate = addDaysISO(latestPeriod.startDate, k * effectiveCycleLength);
    const endDate = addDaysISO(startDate, avgPeriodDuration - 1);
    return { cycleOffset: k, startDate, endDate };
  });

  return {
    hasData: true,
    sortedPeriods: enriched,
    historyRows: [...historyRows].reverse(), // newest first for display
    avgCycleLength,
    effectiveCycleLength,
    avgPeriodDuration,
    latestPeriod,
    currentCycleDay,
    currentPhase: PHASE_META[currentPhaseKey],
    estimatedNextPeriod: predictedPeriods[0],
    predictedPeriods,
    ovulationDayIndex,
    cycleCountWithLengths: cycleIntervals.length,
    isLate: currentCycleDay > effectiveCycleLength,
  };
}

/**
 * Classifies a specific calendar date (YYYY-MM-DD) for visual styling and phase indicator.
 */
export function getDayCycleStatus(dateISO, analysis) {
  if (!analysis.hasData) {
    return {
      isLoggedPeriod: false,
      isPredictedPeriod: false,
      phase: null,
      cycleDay: null,
    };
  }

  const isLoggedPeriod = analysis.sortedPeriods.some(
    (p) => dateISO >= p.startDate && dateISO <= p.endDate
  );

  const isPredictedPeriod =
    !isLoggedPeriod &&
    analysis.predictedPeriods.some((p) => dateISO >= p.startDate && dateISO <= p.endDate);

  if (isLoggedPeriod) {
    return {
      isLoggedPeriod: true,
      isPredictedPeriod: false,
      phase: PHASE_META.menstrual,
      cycleDay: null,
    };
  }

  if (isPredictedPeriod) {
    return {
      isLoggedPeriod: false,
      isPredictedPeriod: true,
      phase: PHASE_META.menstrual,
      cycleDay: null,
    };
  }

  // Find the cycle that contains this date (either an interval between two logged periods, or projected from latest)
  const sorted = analysis.sortedPeriods;
  let matchingCycle = null;
  let cycleLen = analysis.effectiveCycleLength;

  for (let i = 0; i < sorted.length; i++) {
    const start = sorted[i].startDate;
    const nextStart = i < sorted.length - 1 ? sorted[i + 1].startDate : null;
    if (dateISO >= start && (!nextStart || dateISO < nextStart)) {
      matchingCycle = sorted[i];
      if (nextStart) {
        cycleLen = diffDaysISO(start, nextStart);
      }
      break;
    }
  }

  if (!matchingCycle) {
    return {
      isLoggedPeriod: false,
      isPredictedPeriod: false,
      phase: null,
      cycleDay: null,
    };
  }

  const rawDay = diffDaysISO(matchingCycle.startDate, dateISO) + 1;
  // Project cycle day modulo effectiveCycleLength for future months beyond the next estimate
  const dayInCycle =
    rawDay > cycleLen && matchingCycle === analysis.latestPeriod
      ? ((rawDay - 1) % analysis.effectiveCycleLength) + 1
      : rawDay;

  const ovulationDay = Math.max(
    analysis.avgPeriodDuration + 3,
    (matchingCycle === analysis.latestPeriod ? analysis.effectiveCycleLength : cycleLen) - 14
  );

  let phase = PHASE_META.luteal;
  if (dayInCycle <= analysis.avgPeriodDuration) {
    phase = PHASE_META.menstrual;
  } else if (dayInCycle <= ovulationDay - 2) {
    phase = PHASE_META.follicular;
  } else if (dayInCycle <= ovulationDay + 1) {
    phase = PHASE_META.ovulation;
  }

  return {
    isLoggedPeriod: false,
    isPredictedPeriod: false,
    phase,
    cycleDay: dayInCycle,
  };
}
