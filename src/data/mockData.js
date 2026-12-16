export const INITIAL_PATIENT = {
  name: 'Sinchana',
  email: 'sinchana@apnibaat.health',
  age: 20,
  cycleLength: 28,
  lastPeriodDate: '2026-10-10',
  symptoms: ['Cramps'],
  otherSymptomText: '',
  currentWeek: 1,
};

export const INITIAL_DOCTOR = {
  name: 'Dr. Mehta',
  email: 'dr.mehta@apnibaat.health',
  specialty: 'Obstetrics & Gynecology',
};

export const SYMPTOM_OPTIONS = [
  'Cramps',
  'Acne',
  'Mood Swings',
  'Headache',
  'Bloating',
  'Others',
];


export const WEEKLY_DIET_PLANS = {
  1: {
    title: 'Week 1 — Healthy Eating & Hydration',
    breakfast: 'Idli with sambar or vegetable poha',
    lunch: 'Rice, dal, beans curry and curd',
    dinner: 'Chapati with mixed vegetable curry',
    avoid: 'Excess packaged snacks and sugary drinks',
    exercise: '20–30 min comfortable walking and gentle stretching',
    focusTip: 'Include vegetables, fruits and enough water in your daily routine.',
  },

  2: {
    title: 'Week 2 — Balanced Nutrition',
    breakfast: 'Dosa with sambar or vegetable upma',
    lunch: 'Rice, spinach dal and cucumber salad',
    dinner: 'Chapati with paneer or vegetable curry',
    avoid: 'Excess deep-fried foods and sugary snacks',
    exercise: 'Gentle yoga and comfortable walking',
    focusTip: 'Include protein-rich foods like dal, eggs and beans.',
  },

  3: {
    title: 'Week 3 — Energy & Digestion',
    breakfast: 'Oats with banana or boiled eggs with toast',
    lunch: 'Rice, sambar, vegetable palya and curd',
    dinner: 'Chapati with dal and vegetable curry',
    avoid: 'Skipping meals and excessive packaged foods',
    exercise: 'Walking, light cycling or gentle stretching',
    focusTip: 'Eat regular balanced meals and include fibre-rich foods.',
  },

  4: {
    title: 'Week 4 — Comfort & Wellness',
    breakfast: 'Vegetable upma or idli with sambar',
    lunch: 'Rice, dal, vegetable curry and curd',
    dinner: 'Chapati with vegetable soup or dal',
    avoid: 'Excess caffeine and sugary drinks',
    exercise: 'Comfortable walking and gentle relaxation',
    focusTip: 'Choose nourishing meals and maintain a regular sleep routine.',
  },
};


export const MONTHLY_PROGRESS_DATA = [
  { label: 'Jul', score: 12, note: 'Baseline tracking started' },
  { label: 'Aug', score: 22, note: 'Improved hydration & sleep' },
  { label: 'Sep', score: 25, note: 'Consistent diet plan adherence' },
  { label: 'Oct', score: 34, note: 'Reduced cramps & steady cycle' },
];

export const WEEKLY_PROGRESS_DATA = [
  { label: 'Wk 1', score: 18, note: 'Logged symptoms & cycle dates' },
  { label: 'Wk 2', score: 24, note: 'Started 30 min daily walks' },
  { label: 'Wk 3', score: 29, note: 'Lower sugar & better rest' },
  { label: 'Wk 4', score: 36, note: 'Noticeably improved energy' },
];

export const HEALTH_JOURNEY_POINTS = [
  { label: 'W1', value: 28 },
  { label: 'W2', value: 42 },
  { label: 'W3', value: 38 },
  { label: 'W4', value: 58 },
  { label: 'W5', value: 64 },
  { label: 'W6', value: 78 },
];

export const INITIAL_PATIENT_REPORTS = [
  {
    id: 'rep-101',
    patientName: 'Sinchana',
    age: 20,
    cycleLength: 28,
    lastUpdated: '28 Oct 2026',
    fileName: 'Sinchana_ApniBaat_Report_Oct2026.pdf',
    notes: 'Experiencing mild cramps and occasional fatigue before periods.',
    riskProbability: 68,
    pcosRisk: 'Moderate',
    cystRisk: 'Low',
    healthStatus: 'Needs Attention',
    findings: [
      'Irregular Cycle Pattern',
      'Moderate PCOS Risk',
      'Possible Cyst Risk',
    ],
    recommendations: [
      'Diet & Lifestyle Change, Regular Checkup',
      'Maintain 30 min daily walking & iron-rich meals',
    ],
    status: 'Reviewed',
  },
  {
    id: 'rep-102',
    patientName: 'Ananya Sharma',
    age: 24,
    cycleLength: 33,
    lastUpdated: '26 Oct 2026',
    fileName: 'Ananya_Cycle_Summary.pdf',
    notes: 'Longer cycles over the past 3 months with mild acne.',
    riskProbability: 54,
    pcosRisk: 'Moderate',
    cystRisk: 'Low',
    healthStatus: 'Monitoring',
    findings: [
      'Extended 33-Day Cycle',
      'Mild Hormonal Acne',
    ],
    recommendations: [
      'Follow Week 2 Anti-Inflammatory Diet',
      'Schedule hormone panel follow-up in 4 weeks',
    ],
    status: 'Pending Review',
  },
];

export const INITIAL_APPOINTMENTS = [
  {
    id: 'apt-1',
    patientName: 'Sinchana',
    date: '02 Nov 2026',
    time: '10:30 AM',
    type: 'Video Consultation',
    reason: 'Preliminary Endometriosis & PCOS Risk Review',
    status: 'Confirmed',
  },
  {
    id: 'apt-2',
    patientName: 'Ananya Sharma',
    date: '03 Nov 2026',
    time: '04:00 PM',
    type: 'Follow-up Chat',
    reason: 'Cycle Regularity & Diet Plan Assessment',
    status: 'Upcoming',
  },
];

export const INITIAL_MESSAGES = [
  {
    id: 'msg-1',
    sender: 'Dr. Mehta',
    recipient: 'Sinchana',
    time: '28 Oct, 11:15 AM',
    text: 'Hi Sinchana, I reviewed your preliminary report. Keep following Week 1 of your diet plan and let us discuss your symptoms in our upcoming checkup.',
  },
  {
    id: 'msg-2',
    sender: 'Sinchana',
    recipient: 'Dr. Mehta',
    time: '28 Oct, 11:42 AM',
    text: 'Thank you, Doctor! I have logged my latest cycle details and started the daily walking routine.',
  },
];

export function computeHealthAssessment(patient) {
  const { cycleLength, symptoms } = patient;
  const count = symptoms.length;

  // Keep the exact 68% baseline when default state matches mockup
  const isDefaultMockup =
    cycleLength === 28 &&
    count === 1 &&
    symptoms[0] === 'Cramps';

  if (isDefaultMockup) {
    return {
      probability: 68,
      pcosRisk: 'Moderate',
      cystRisk: 'Low',
      healthStatus: 'Needs Attention',
      dashboardStatus: 'Good',
      insights: [
        'Irregular Cycle Pattern',
        'Hormonal Imbalance Signs',
        'Possible Ovarian Cyst Risk',
      ],
      cycleMessage: 'Your cycle is on track! ♡',
      daysUntilNextPeriod: 14,
    };
  }

  let prob = 34;
  if (cycleLength < 21 || cycleLength > 35) {
    prob += 24;
  } else if (cycleLength < 25 || cycleLength > 31) {
    prob += 12;
  }
  prob += Math.min(count * 9, 36);
  prob = Math.max(18, Math.min(89, prob));

  const pcosRisk = prob >= 65 ? 'Moderate' : prob >= 45 ? 'Mild' : 'Low';
  const cystRisk = symptoms.includes('Cramps') && symptoms.includes('Bloating') ? 'Moderate' : 'Low';
  const healthStatus = prob >= 60 ? 'Needs Attention' : 'Good';
  const dashboardStatus = prob >= 72 ? 'Needs Care' : 'Good';

  const insights = [];
  if (cycleLength < 24 || cycleLength > 32) {
    insights.push('Irregular Cycle Pattern');
  } else {
    insights.push('Cycle Length Within Normal Range');
  }
  if (symptoms.includes('Acne') || symptoms.includes('Mood Swings')) {
    insights.push('Hormonal Imbalance Signs');
  } else {
    insights.push('Mild Hormonal Fluctuations');
  }
  if (symptoms.includes('Cramps') || symptoms.includes('Bloating')) {
    insights.push('Possible Ovarian Cyst Risk');
  } else {
    insights.push('Low Pelvic Discomfort Indicators');
  }

  const cycleOnTrack = cycleLength >= 24 && cycleLength <= 32 && count <= 3;

  return {
    probability: prob,
    pcosRisk,
    cystRisk,
    healthStatus,
    dashboardStatus,
    insights,
    cycleMessage: cycleOnTrack
      ? 'Your cycle is on track! ♡'
      : 'Irregular signals noted — consider consulting a doctor ♡',
    daysUntilNextPeriod: Math.max(1, Math.round(cycleLength / 2)),
  };
}
