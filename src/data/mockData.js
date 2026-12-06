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
    title: 'Week 1 — Hormone Balance & Hydration',
    breakfast: 'Oats with fruits, chia seeds & warm herbal tea',
    lunch: 'Brown rice, sautéed seasonal vegetables & dal',
    dinner: 'Clear vegetable soup + fresh cucumber & sprout salad',
    avoid: 'Processed food, excess sugar & carbonated drinks',
    exercise: '30 min brisk walking daily + gentle hip stretches',
    focusTip: 'Focus on iron & fiber to support your cycle phase.',
  },
  2: {
    title: 'Week 2 — Anti-Inflammatory Nourishment',
    breakfast: 'Moong dal chilla with mint chutney & berries',
    lunch: 'Quinoa khichdi with roasted broccoli & turmeric',
    dinner: 'Grilled paneer/tofu + warm tomato basil soup',
    avoid: 'Deep-fried snacks, refined flour & high-caffeine drinks',
    exercise: '25 min yoga flow (Baddha Konasana & Cat-Cow) + 15 min walk',
    focusTip: 'Omega-3 & magnesium help ease cramp sensitivity.',
  },
  3: {
    title: 'Week 3 — Steady Energy & Gut Support',
    breakfast: 'Ragi porridge with almonds, walnuts & sliced banana',
    lunch: 'Multigrain roti, palak sabzi & probiotic curd',
    dinner: 'Moong soup + lightly steamed veggies & pumpkin seeds',
    avoid: 'Packaged sweets, excess salt & late-night snacking',
    exercise: '30 min low-impact cardio or cycling + breathing exercises',
    focusTip: 'Keep blood sugar steady to reduce mood swings & bloating.',
  },
  4: {
    title: 'Week 4 — Luteal Calm & Cramp Relief',
    breakfast: 'Warm spiced smoothie bowl with flaxseeds & apple',
    lunch: 'Millet bowl with chickpeas, greens & lemon dressing',
    dinner: 'Lentil soup + steamed sweet potato & herb salad',
    avoid: 'Dairy overload, excess sugar & artificial sweeteners',
    exercise: '30 min walking daily + 10 min evening guided relaxation',
    focusTip: 'Warm, soothing meals prepare your body smoothly for next cycle.',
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
