export const TRACKER_SYMPTOMS = [
  'Cramps',
  'Lower back pain',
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

export const TRACKER_SEVERITY_LEVELS = [
  'Mild',
  'Moderate',
  'Severe',
];

export const BLEEDING_LEVELS = [
  'Spotting',
  'Light',
  'Medium',
  'Heavy',
];

export const PERIOD_PRODUCTS = [
  'Pad',
  'Tampon',
  'Cup',
  'Period Underwear',
  'Panty Liner',
];

export const COMFORT_ACTIONS = [
  'Warm compress',
  'Pain relief',
  'Herbal tea',
  'Extra rest',
  'Light walk',
];

export const PREP_CHECKLIST_ITEMS = [
  { id: 'pads', label: 'Keep pads / cup / liner stocked' },
  { id: 'heat', label: 'Heating pad or warm bottle ready' },
  { id: 'bag', label: 'Pack a small emergency kit' },
  { id: 'hydrate', label: 'Plan gentle meals & extra water' },
];

export const FLOW_META = {
  Spotting: {
    label: 'Spotting',
    description: 'Very light traces before or after flow',
    color: '#ee9ec0',
    bg: '#fff7fb',
    border: '#f6d4e4',
    drops: 1,
    rank: 1,
  },
  Light: {
    label: 'Light',
    description: 'Minimal steady flow',
    color: '#e678a5',
    bg: '#fff0f6',
    border: '#f7c5da',
    drops: 1,
    rank: 2,
  },
  Medium: {
    label: 'Medium',
    description: 'Regular comfortable flow',
    color: '#d94b82',
    bg: '#fde3ee',
    border: '#f29bc0',
    drops: 2,
    rank: 3,
  },
  Heavy: {
    label: 'Heavy',
    description: 'Strong flow requiring frequent changes',
    color: '#a82258',
    bg: '#f8d2e2',
    border: '#e678a5',
    drops: 3,
    rank: 4,
  },
};

export const SEVERITY_META = {
  Mild: {
    color: '#1e8e5a',
    bg: '#eaf9f1',
    border: '#b7ebd0',
  },
  Moderate: {
    color: '#b45309',
    bg: '#fff6e5',
    border: '#f8d99a',
  },
  Severe: {
    color: '#c22750',
    bg: '#fde8ee',
    border: '#f6b3c6',
  },
};

export function getPainMeta(level = 0) {
  const value = Number(level) || 0;
  if (value === 0) return { label: 'No pain', color: '#1e8e5a', bg: '#eaf9f1' };
  if (value <= 3) return { label: 'Mild', color: '#2b9365', bg: '#edf9f2' };
  if (value <= 6) return { label: 'Moderate', color: '#b45309', bg: '#fff5e3' };
  if (value <= 8) return { label: 'Strong', color: '#c93c5f', bg: '#fdebf0' };
  return { label: 'Severe', color: '#a61c46', bg: '#f9d8e2' };
}

// DATE HELPERS

export function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isValidISODate(isoStr) {
  if (typeof isoStr !== 'string') return false;

  const match = isoStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return false;

  const [, year, month, day] = match;
  const date = new Date(Number(year), Number(month) - 1, Number(day));

  return (
    date.getFullYear() === Number(year) &&
    date.getMonth() === Number(month) - 1 &&
    date.getDate() === Number(day)
  );
}

export function parseISO(isoStr) {
  if (!isValidISODate(isoStr)) {
    return new Date(NaN);
  }

  const [y, m, d] = isoStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function toISO(dateObj) {
  if (!(dateObj instanceof Date) || Number.isNaN(dateObj.getTime())) {
    return '';
  }

  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysISO(isoStr, days) {
  const dt = parseISO(isoStr);

  if (Number.isNaN(dt.getTime()) || !Number.isFinite(Number(days))) {
    return '';
  }

  dt.setDate(dt.getDate() + Number(days));
  return toISO(dt);
}

export function diffDaysISO(fromISO, toISOStr) {
  const a = parseISO(fromISO);
  const b = parseISO(toISOStr);

  if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) {
    return NaN;
  }

  const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());

  return Math.round((utcB - utcA) / 86400000);
}

export function formatShortDate(isoStr) {
  if (!isValidISODate(isoStr)) return '—';

  return parseISO(isoStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatCompactDate(isoStr) {
  if (!isValidISODate(isoStr)) return '—';

  return parseISO(isoStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function formatMonthYear(isoStr) {
  if (!isValidISODate(isoStr)) return '';

  return parseISO(isoStr).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

// DAILY LOG HELPER

export function hasDailyLogContent(entry) {
  if (!entry || typeof entry !== 'object') return false;
  const hasSymptoms = Array.isArray(entry.symptoms) && entry.symptoms.length > 0;
  const hasMoods = Array.isArray(entry.moods) && entry.moods.length > 0;
  const hasFlow = Boolean(entry.bleeding);
  const hasNotes = typeof entry.notes === 'string' && entry.notes.trim().length > 0;
  const hasPain = Number(entry.painLevel) > 0;
  const hasProduct = Boolean(entry.product) && Number(entry.productCount) > 0;
  const hasClots = Boolean(entry.clots);
  const hasWater = Number(entry.waterGlasses) > 0;
  const hasComfort = Array.isArray(entry.comfortActions) && entry.comfortActions.length > 0;
  return (
    hasSymptoms ||
    hasMoods ||
    hasFlow ||
    hasNotes ||
    hasPain ||
    hasProduct ||
    hasClots ||
    hasWater ||
    hasComfort
  );
}

// PERIOD VALIDATION

export function validatePeriodRange(startDate, endDate, todayISO = getTodayISO()) {
  if (!isValidISODate(startDate) || !isValidISODate(endDate)) {
    return {
      valid: false,
      message: 'Please select valid period start and end dates.',
    };
  }

  if (startDate > todayISO) {
    return {
      valid: false,
      message: 'Period start date cannot be in the future.',
    };
  }

  if (endDate < startDate) {
    return {
      valid: false,
      message: 'End date cannot be earlier than start date.',
    };
  }

  const duration = diffDaysISO(startDate, endDate) + 1;

  if (duration > 15) {
    return {
      valid: false,
      message: 'Period duration cannot exceed 15 days. Please verify your dates.',
    };
  }

  return {
    valid: true,
    duration,
    message: '',
  };
}

export function periodsOverlap(first, second) {
  if (!first || !second) return false;
  return first.startDate <= second.endDate && second.startDate <= first.endDate;
}

export function findOverlappingPeriod(periods = [], candidate, excludeId = null) {
  return (
    periods.find(
      (period) =>
        period &&
        period.id !== excludeId &&
        periodsOverlap(period, candidate)
    ) || null
  );
}

// LOCAL STORAGE

export function getStorageKey(email) {
  const id = String(email || 'guest').trim().toLowerCase();
  return `apnibaat_cycle_tracker_v1:${id}`;
}

export function loadTrackerState(email) {
  const emptyState = {
    periods: [],
    dailyLogs: {},
    prepChecklist: {},
  };

  try {
    const raw = localStorage.getItem(getStorageKey(email));
    if (!raw) return emptyState;

    const parsed = JSON.parse(raw);

    return {
      ...parsed,
      periods: Array.isArray(parsed.periods) ? parsed.periods : [],
      dailyLogs:
        parsed.dailyLogs &&
        typeof parsed.dailyLogs === 'object' &&
        !Array.isArray(parsed.dailyLogs)
          ? parsed.dailyLogs
          : {},
      prepChecklist:
        parsed.prepChecklist &&
        typeof parsed.prepChecklist === 'object' &&
        !Array.isArray(parsed.prepChecklist)
          ? parsed.prepChecklist
          : {},
    };
  } catch {
    return emptyState;
  }
}

export function saveTrackerState(email, state) {
  try {
    localStorage.setItem(getStorageKey(email), JSON.stringify(state));
    return true;
  } catch (error) {
    console.error('Unable to save menstrual tracker data:', error);
    return false;
  }
}

export function sortPeriodsAsc(periods = []) {
  return [...periods]
    .filter(
      (p) =>
        p &&
        isValidISODate(p.startDate) &&
        isValidISODate(p.endDate) &&
        p.endDate >= p.startDate
    )
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
}

// MENSTRUAL DATA ANALYSIS (period, flow, symptoms & comfort — no cycle phases)

export function analyzeCycleData(
  periods,
  dailyLogs = {},
  todayISO = getTodayISO()
) {
  const sorted = sortPeriodsAsc(Array.isArray(periods) ? periods : []);
  const safeLogs = dailyLogs && typeof dailyLogs === 'object' ? dailyLogs : {};

  // Global daily log insights across all logged days
  const flowCounts = { Spotting: 0, Light: 0, Medium: 0, Heavy: 0 };
  const symptomMap = {};
  const moodMap = {};
  const painScores = [];
  const waterValues = [];
  let totalDailyLogs = 0;
  let clotsDays = 0;
  let heavyFlowDays = 0;

  Object.values(safeLogs).forEach((entry) => {
    if (!hasDailyLogContent(entry)) return;
    totalDailyLogs += 1;

    if (entry.bleeding && flowCounts[entry.bleeding] !== undefined) {
      flowCounts[entry.bleeding] += 1;
      if (entry.bleeding === 'Heavy') heavyFlowDays += 1;
    }

    if (entry.clots) clotsDays += 1;

    if (Number(entry.painLevel) > 0) {
      painScores.push(Number(entry.painLevel));
    }

    if (Number(entry.waterGlasses) > 0) {
      waterValues.push(Number(entry.waterGlasses));
    }

    if (Array.isArray(entry.symptoms)) {
      entry.symptoms.forEach((sym) => {
        if (!symptomMap[sym]) {
          symptomMap[sym] = { name: sym, count: 0, severeCount: 0 };
        }
        symptomMap[sym].count += 1;
        if (entry.severity === 'Severe') symptomMap[sym].severeCount += 1;
      });
    }

    if (Array.isArray(entry.moods)) {
      entry.moods.forEach((mood) => {
        moodMap[mood] = (moodMap[mood] || 0) + 1;
      });
    }
  });

  const totalFlowLogs = Object.values(flowCounts).reduce((sum, n) => sum + n, 0);

  const flowStats = BLEEDING_LEVELS.map((level) => ({
    level,
    count: flowCounts[level],
    pct: totalFlowLogs > 0 ? Math.round((flowCounts[level] / totalFlowLogs) * 100) : 0,
    ...FLOW_META[level],
  }));

  const topSymptoms = Object.values(symptomMap)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)
    .map((item) => ({
      ...item,
      pct: totalDailyLogs > 0 ? Math.round((item.count / totalDailyLogs) * 100) : 0,
    }));

  const topMoods = Object.entries(moodMap)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const avgPainLevel =
    painScores.length > 0
      ? Number((painScores.reduce((s, v) => s + v, 0) / painScores.length).toFixed(1))
      : null;

  const maxPainLevel = painScores.length > 0 ? Math.max(...painScores) : null;

  const avgWaterGlasses =
    waterValues.length > 0
      ? Number((waterValues.reduce((s, v) => s + v, 0) / waterValues.length).toFixed(1))
      : null;

  const insightsSummary = {
    flowStats,
    totalFlowLogs,
    heavyFlowDays,
    clotsDays,
    topSymptoms,
    topMoods,
    avgPainLevel,
    maxPainLevel,
    avgWaterGlasses,
  };

  if (sorted.length === 0) {
    return {
      hasData: false,
      sortedPeriods: [],
      historyRows: [],
      avgCycleLength: null,
      effectiveCycleLength: 28,
      avgPeriodDuration: null,
      latestPeriod: null,
      activePeriod: null,
      estimatedNextPeriod: null,
      predictedPeriods: [],
      daysUntilNextPeriod: null,
      totalDailyLogs,
      isPastEstimate: false,
      intervalCount: 0,
      insightsSummary,
    };
  }

  const durations = sorted.map((p) => diffDaysISO(p.startDate, p.endDate) + 1);

  const avgPeriodDuration = Math.round(
    durations.reduce((total, value) => total + value, 0) / durations.length
  );

  const intervals = [];

  const enriched = sorted.map((period, index) => {
    const duration = durations[index];
    const daysSincePrevious =
      index > 0 ? diffDaysISO(sorted[index - 1].startDate, period.startDate) : null;

    if (daysSincePrevious !== null && daysSincePrevious > 0) {
      intervals.push(daysSincePrevious);
    }

    const rangeEnd =
      index < sorted.length - 1
        ? addDaysISO(sorted[index + 1].startDate, -1)
        : todayISO > period.endDate
        ? todayISO
        : period.endDate;

    const symptomSet = new Set();
    const moodSet = new Set();
    const severitySet = new Set();
    const bleedingSet = new Set();
    const productSet = new Set();
    const comfortSet = new Set();
    const notesList = [];
    const periodPainValues = [];
    let hasClots = false;
    let totalProductsUsed = 0;
    let logCount = 0;

    Object.entries(safeLogs)
      .sort(([a], [b]) => a.localeCompare(b))
      .forEach(([dateKey, entry]) => {
        if (
          dateKey >= period.startDate &&
          dateKey <= rangeEnd &&
          hasDailyLogContent(entry)
        ) {
          logCount += 1;

          const symptoms = Array.isArray(entry.symptoms) ? entry.symptoms : [];
          const moods = Array.isArray(entry.moods) ? entry.moods : [];
          const comfort = Array.isArray(entry.comfortActions) ? entry.comfortActions : [];

          symptoms.forEach((item) => symptomSet.add(item));
          moods.forEach((item) => moodSet.add(item));
          comfort.forEach((item) => comfortSet.add(item));

          if (entry.severity && symptoms.length > 0) {
            severitySet.add(entry.severity);
          }
          if (entry.bleeding) {
            bleedingSet.add(entry.bleeding);
          }
          if (entry.product) {
            productSet.add(entry.product);
          }
          if (Number(entry.productCount) > 0 && dateKey <= period.endDate) {
            totalProductsUsed += Number(entry.productCount);
          }
          if (entry.clots && dateKey <= period.endDate) {
            hasClots = true;
          }
          if (Number(entry.painLevel) > 0) {
            periodPainValues.push(Number(entry.painLevel));
          }
          if (typeof entry.notes === 'string' && entry.notes.trim()) {
            notesList.push({ date: dateKey, text: entry.notes.trim() });
          }
        }
      });

    // Peak flow strictly within the logged period days
    let peakFlow = null;
    Object.entries(safeLogs).forEach(([dateKey, entry]) => {
      if (
        dateKey >= period.startDate &&
        dateKey <= period.endDate &&
        entry?.bleeding &&
        FLOW_META[entry.bleeding]
      ) {
        if (!peakFlow || FLOW_META[entry.bleeding].rank > FLOW_META[peakFlow].rank) {
          peakFlow = entry.bleeding;
        }
      }
    });

    const peakPain = periodPainValues.length > 0 ? Math.max(...periodPainValues) : null;

    return {
      ...period,
      duration,
      daysSincePrevious,
      monthLabel: formatMonthYear(period.startDate),
      loggedSymptoms: Array.from(symptomSet),
      loggedMoods: Array.from(moodSet),
      loggedSeverities: Array.from(severitySet),
      loggedBleeding: Array.from(bleedingSet),
      loggedProducts: Array.from(productSet),
      loggedComfort: Array.from(comfortSet),
      totalProductsUsed,
      hasClots,
      peakPain,
      peakFlow,
      notesList,
      logCount,
    };
  });

  const avgCycleLength =
    intervals.length > 0
      ? Math.round(intervals.reduce((sum, val) => sum + val, 0) / intervals.length)
      : null;

  const effectiveCycleLength = avgCycleLength || 28;
  const latestPeriod = enriched[enriched.length - 1];

  const activeMatch =
    enriched.find((p) => todayISO >= p.startDate && todayISO <= p.endDate) || null;

  const activePeriod = activeMatch
    ? {
        ...activeMatch,
        dayNumber: diffDaysISO(activeMatch.startDate, todayISO) + 1,
      }
    : null;

  const predictedPeriods = [1, 2, 3].map((offset) => {
    const startDate = addDaysISO(
      latestPeriod.startDate,
      offset * effectiveCycleLength
    );
    const endDate = addDaysISO(startDate, Math.max(1, avgPeriodDuration) - 1);

    return {
      offset,
      startDate,
      endDate,
      isEstimate: true,
    };
  });

  const estimatedNextPeriod = predictedPeriods[0];
  const daysUntilNextPeriod = diffDaysISO(todayISO, estimatedNextPeriod.startDate);
  const isPastEstimate = Boolean(!activePeriod && daysUntilNextPeriod < 0);

  return {
    hasData: true,
    sortedPeriods: enriched,
    historyRows: [...enriched].reverse(),
    avgCycleLength,
    effectiveCycleLength,
    avgPeriodDuration,
    latestPeriod,
    activePeriod,
    estimatedNextPeriod,
    predictedPeriods,
    daysUntilNextPeriod,
    totalDailyLogs,
    isPastEstimate,
    intervalCount: intervals.length,
    insightsSummary,
  };
}

// CALENDAR DATE STATUS (period & predicted period only)

export function getDayCycleStatus(dateISO, analysis) {
  const emptyStatus = {
    isLoggedPeriod: false,
    isPeriodStart: false,
    isPeriodEnd: false,
    isPeriodSingle: false,
    isPredictedPeriod: false,
    isPredictedStart: false,
    isPredictedEnd: false,
    isPredictedSingle: false,
  };

  if (!isValidISODate(dateISO) || !analysis?.hasData) {
    return emptyStatus;
  }

  const logged = analysis.sortedPeriods.find(
    (period) => dateISO >= period.startDate && dateISO <= period.endDate
  );

  if (logged) {
    return {
      ...emptyStatus,
      isLoggedPeriod: true,
      isPeriodStart: dateISO === logged.startDate,
      isPeriodEnd: dateISO === logged.endDate,
      isPeriodSingle: logged.startDate === logged.endDate,
    };
  }

  const predicted = analysis.predictedPeriods.find(
    (period) => dateISO >= period.startDate && dateISO <= period.endDate
  );

  if (predicted) {
    return {
      ...emptyStatus,
      isPredictedPeriod: true,
      isPredictedStart: dateISO === predicted.startDate,
      isPredictedEnd: dateISO === predicted.endDate,
      isPredictedSingle: predicted.startDate === predicted.endDate,
    };
  }

  return emptyStatus;
}

// EXPORT HELPERS (doctor-ready summary & CSV)

export function buildMenstrualSummaryText(analysis, patientName = 'Patient') {
  const lines = [
    `ApniBaat — Menstrual Log Summary`,
    `Patient: ${patientName}`,
    `Generated: ${formatShortDate(getTodayISO())}`,
    ``,
  ];

  if (!analysis.hasData) {
    lines.push('No period dates logged yet.');
  } else {
    lines.push(`OVERVIEW`);
    lines.push(`• Periods Logged: ${analysis.historyRows.length}`);
    lines.push(`• Average Period Duration: ${analysis.avgPeriodDuration} days`);
    lines.push(
      `• Last Period: ${formatShortDate(analysis.latestPeriod.startDate)} – ${formatShortDate(analysis.latestPeriod.endDate)}`
    );
    lines.push(
      `• Estimated Next Period: ${formatShortDate(analysis.estimatedNextPeriod.startDate)} (${analysis.avgCycleLength ? `based on ${analysis.avgCycleLength}-day avg gap` : '28-day baseline estimate'})`
    );
    if (analysis.insightsSummary.avgPainLevel !== null) {
      lines.push(
        `• Average Pain Score: ${analysis.insightsSummary.avgPainLevel}/10 (peak ${analysis.insightsSummary.maxPainLevel}/10)`
      );
    }
    if (analysis.insightsSummary.heavyFlowDays > 0) {
      lines.push(`• Heavy Flow Days Logged: ${analysis.insightsSummary.heavyFlowDays}`);
    }
    if (analysis.insightsSummary.clotsDays > 0) {
      lines.push(`• Days With Clotting Noted: ${analysis.insightsSummary.clotsDays}`);
    }
    lines.push(``);
    lines.push(`RECENT PERIODS`);
    analysis.historyRows.slice(0, 6).forEach((row) => {
      const extras = [];
      if (row.peakFlow) extras.push(`Peak flow: ${row.peakFlow}`);
      if (row.peakPain) extras.push(`Peak pain: ${row.peakPain}/10`);
      if (row.hasClots) extras.push('Clots noted');
      if (row.loggedSymptoms.length) extras.push(`Symptoms: ${row.loggedSymptoms.join(', ')}`);
      lines.push(
        `- ${formatShortDate(row.startDate)} to ${formatShortDate(row.endDate)} (${row.duration} days)${extras.length ? ' | ' + extras.join('; ') : ''}`
      );
    });
  }

  if (analysis.insightsSummary.topSymptoms.length > 0) {
    lines.push(``);
    lines.push(
      `MOST FREQUENT SYMPTOMS: ${analysis.insightsSummary.topSymptoms
        .map((s) => `${s.name} (${s.count}d)`)
        .join(', ')}`
    );
  }

  lines.push(``);
  lines.push(`Note: Personal tracking summary only; not a medical diagnosis.`);
  return lines.join('\n');
}

function escapeCSV(value) {
  const str = String(value ?? '');
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildMenstrualCSV(analysis, dailyLogs = {}) {
  const headers = [
    'Date',
    'Period Day',
    'Flow',
    'Clots',
    'Product',
    'Product Count',
    'Symptoms',
    'Severity',
    'Pain (0-10)',
    'Moods',
    'Water Glasses',
    'Comfort Actions',
    'Notes',
  ];

  const dateSet = new Set(Object.keys(dailyLogs || {}));
  analysis.sortedPeriods.forEach((p) => {
    let cursor = p.startDate;
    while (cursor && cursor <= p.endDate) {
      dateSet.add(cursor);
      cursor = addDaysISO(cursor, 1);
    }
  });

  const sortedDates = Array.from(dateSet).sort((a, b) => b.localeCompare(a));

  const rows = sortedDates
    .filter((date) => {
      const inPeriod = analysis.sortedPeriods.some(
        (p) => date >= p.startDate && date <= p.endDate
      );
      return inPeriod || hasDailyLogContent(dailyLogs[date]);
    })
    .map((date) => {
      const entry = dailyLogs[date] || {};
      const inPeriod = analysis.sortedPeriods.some(
        (p) => date >= p.startDate && date <= p.endDate
      );
      return [
        date,
        inPeriod ? 'Yes' : 'No',
        entry.bleeding || '',
        entry.clots ? 'Yes' : '',
        entry.product || '',
        entry.productCount || '',
        Array.isArray(entry.symptoms) ? entry.symptoms.join('; ') : '',
        entry.severity || '',
        entry.painLevel || '',
        Array.isArray(entry.moods) ? entry.moods.join('; ') : '',
        entry.waterGlasses || '',
        Array.isArray(entry.comfortActions) ? entry.comfortActions.join('; ') : '',
        (entry.notes || '').trim(),
      ]
        .map(escapeCSV)
        .join(',');
    });

  return [headers.join(','), ...rows].join('\n');
}
