import React, { useState } from 'react';
import {
  Calendar,
  Heart,
  TrendingUp,
  Star,
  Search,
  Info,
  CheckCircle2,
  Utensils,
  FileText,
  Download,
  Stethoscope,
  Upload,
  Send,
  Trophy,
  Sparkles,
  ArrowRight,
  Settings as SettingsIcon,
  MessageSquare,
} from 'lucide-react';
import {
  WomanFloralIllustration,
  CycleCalendarIllustration,
  HealthyBowlIllustration,
  DoctorConsultIllustration,
} from './Illustrations';
import {
  HealthJourneyWaveChart,
  DonutRiskGauge,
  ProgressLineChart,
} from './Charts';
import {
  SYMPTOM_OPTIONS,
  WEEKLY_DIET_PLANS,
  MONTHLY_PROGRESS_DATA,
  WEEKLY_PROGRESS_DATA,
  HEALTH_JOURNEY_POINTS,
} from '../data/mockData';

/* Screen 2: Patient Dashboard */
export function DashboardView({ patient, assessment, onNavigate }) {
  return (
    <>
      <div className="welcome-banner">
        <div>
          <h2>Welcome Back, {patient.name}!</h2>
          <p>Let&apos;s take a step towards better health ♡</p>
          <div className="welcome-actions">
            <button
              type="button"
              className="btn-primary"
              onClick={() => onNavigate('track-cycle')}
            >
              Log Today&apos;s Symptoms <ArrowRight size={16} />
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => onNavigate('health-analysis')}
            >
              View Risk Analysis
            </button>
          </div>
        </div>
        <div style={{ flexShrink: 0 }}>
          <WomanFloralIllustration compact />
        </div>
      </div>

      <div className="stat-grid-4">
        <div
          className="stat-card"
          role="button"
          tabIndex={0}
          onClick={() => onNavigate('track-cycle')}
          onKeyDown={(e) => e.key === 'Enter' && onNavigate('track-cycle')}
        >
          <div className="stat-icon blue">
            <Calendar size={22} />
          </div>
          <span className="stat-label">Next Period</span>
          <span className="stat-value">in {assessment.daysUntilNextPeriod} Days</span>
        </div>

        <div
          className="stat-card"
          role="button"
          tabIndex={0}
          onClick={() => onNavigate('health-analysis')}
          onKeyDown={(e) => e.key === 'Enter' && onNavigate('health-analysis')}
        >
          <div className="stat-icon pink">
            <Heart size={22} />
          </div>
          <span className="stat-label">Health Status</span>
          <span className="stat-value">{assessment.dashboardStatus}</span>
        </div>

        <div
          className="stat-card"
          role="button"
          tabIndex={0}
          onClick={() => onNavigate('progress')}
          onKeyDown={(e) => e.key === 'Enter' && onNavigate('progress')}
        >
          <div className="stat-icon mint">
            <TrendingUp size={22} />
          </div>
          <span className="stat-label">This Week</span>
          <span className="stat-value">On Track</span>
        </div>

        <div
          className="stat-card"
          role="button"
          tabIndex={0}
          onClick={() => onNavigate('diet-plans')}
          onKeyDown={(e) => e.key === 'Enter' && onNavigate('diet-plans')}
        >
          <div className="stat-icon amber">
            <Star size={22} />
          </div>
          <span className="stat-label">Tips For You</span>
          <span className="stat-value">Stay Hydrated!</span>
        </div>
      </div>

      <div className="card">
        <div className="page-header" style={{ marginBottom: 10 }}>
          <div>
            <h3 className="card-title" style={{ marginBottom: 2 }}>Your Health Journey</h3>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              Track. Improve. Thrive.
            </p>
          </div>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => onNavigate('progress')}
          >
            Detailed Progress <ArrowRight size={15} />
          </button>
        </div>
        <HealthJourneyWaveChart points={HEALTH_JOURNEY_POINTS} />
      </div>
    </>
  );
}

/* Screen 3: Menstrual Tracking */
export function TrackCycleView({ patient, assessment, onSaveCycle, onNavigate }) {
  const [lastPeriodDate, setLastPeriodDate] = useState(patient.lastPeriodDate);
  const [cycleLength, setCycleLength] = useState(patient.cycleLength);
  const [symptoms, setSymptoms] = useState(patient.symptoms);
  const [otherSymptomText, setOtherSymptomText] = useState(patient.otherSymptomText || '');

  const toggleSymptom = (sym) => {
    setSymptoms((prev) =>
      prev.includes(sym) ? prev.filter((item) => item !== sym) : [...prev, sym]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSaveCycle({
      lastPeriodDate,
      cycleLength: Number(cycleLength),
      symptoms,
      otherSymptomText,
    });
  };

  const onTrack = Number(cycleLength) >= 24 && Number(cycleLength) <= 32 && symptoms.length <= 3;

  return (
    <>
      <div className="page-header">
        <div className="page-title-wrap">
          <div className="page-icon-circle">
            <Calendar size={20} />
          </div>
          <div>
            <h2 className="page-title">Menstrual Cycle Tracker</h2>
            <p className="page-subtitle">Log your dates and symptoms for personalized risk insights</p>
          </div>
        </div>
      </div>

      <div className="grid-2-weighted">
        <form className="card" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="last-period-date">Last Period Date</label>
            <div className="input-wrap">
              <Calendar size={17} className="input-icon" />
              <input
                id="last-period-date"
                type="date"
                className="form-input with-icon"
                value={lastPeriodDate}
                onChange={(e) => setLastPeriodDate(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="cycle-length">Cycle Length (Days)</label>
            <select
              id="cycle-length"
              className="form-select"
              value={cycleLength}
              onChange={(e) => setCycleLength(Number(e.target.value))}
            >
              {[21, 24, 26, 27, 28, 29, 30, 32, 35, 38].map((days) => (
                <option key={days} value={days}>
                  {days} days
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <span className="form-label">Symptoms (Optional)</span>
            <div className="symptom-chips">
              {SYMPTOM_OPTIONS.map((sym) => {
                const selected = symptoms.includes(sym);
                return (
                  <button
                    key={sym}
                    type="button"
                    className={`symptom-chip ${selected ? 'selected' : ''}`}
                    onClick={() => toggleSymptom(sym)}
                  >
                    {sym}
                  </button>
                );
              })}
            </div>
          </div>

          {symptoms.includes('Others') && (
            <div className="form-group">
              <label className="form-label" htmlFor="other-symptom">Describe Other Symptom</label>
              <input
                id="other-symptom"
                type="text"
                className="form-input"
                placeholder="e.g., Lower back pain, fatigue..."
                value={otherSymptomText}
                onChange={(e) => setOtherSymptomText(e.target.value)}
              />
            </div>
          )}

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 8 }}>
            <button type="submit" className="btn-primary" style={{ flex: 1 }}>
              Save Details
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => onNavigate('health-analysis')}
            >
              View Analysis <ArrowRight size={15} />
            </button>
          </div>
        </form>

        <div
          className="card"
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            gap: 14,
            background: 'linear-gradient(160deg, #ffffff 0%, #f9f3fe 100%)',
          }}
        >
          <CycleCalendarIllustration onTrack={onTrack} />
          <h3 style={{ fontSize: '1.18rem', fontWeight: 700, color: 'var(--purple-deep)' }}>
            {onTrack ? 'Your cycle is on track! ♡' : assessment.cycleMessage}
          </h3>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', maxWidth: 260 }}>
            Estimated next cycle begins in <strong>{Math.max(1, Math.round(cycleLength / 2))} days</strong> based on your {cycleLength}-day cycle.
          </p>
        </div>
      </div>
    </>
  );
}

/* Screen 4: Health Analysis & Risk Result */
export function HealthAnalysisView({ assessment, patient, onNavigate }) {
  return (
    <>
      <div className="page-header">
        <div className="page-title-wrap">
          <div className="page-icon-circle">
            <Search size={20} />
          </div>
          <div>
            <h2 className="page-title">Health Analysis Result</h2>
            <p className="page-subtitle">
              Preliminary symptom screening for {patient.name} ({patient.cycleLength}-day cycle)
            </p>
          </div>
        </div>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => onNavigate('health-report')}
        >
          <FileText size={16} /> Open Full Report
        </button>
      </div>

      <div className="grid-2">
        <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '28px 20px' }}>
          <DonutRiskGauge percentage={assessment.probability} />
        </div>

        <div className="card" style={{ background: 'linear-gradient(155deg, #fff6fb 0%, #f6edfd 100%)' }}>
          <h3 className="card-title" style={{ fontSize: '1.15rem' }}>Insights:</h3>
          <ul className="check-list" style={{ marginBottom: 20 }}>
            {assessment.insights.map((insight) => (
              <li key={insight} className="check-list-item">
                <CheckCircle2 size={20} className="check-icon-pink" />
                <span>{insight}</span>
              </li>
            ))}
          </ul>

          <div style={{ paddingTop: 14, borderTop: '1px dashed var(--border-strong)' }}>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: 10 }}>
              Active tracked symptoms:{' '}
              <strong>{patient.symptoms.length > 0 ? patient.symptoms.join(', ') : 'None logged'}</strong>
            </p>
            <button
              type="button"
              className="btn-primary"
              onClick={() => onNavigate('diet-plans')}
            >
              Explore Recommended Diet Plan <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </div>

      <div className="info-banner">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Info size={20} />
          <span>This is a preliminary result. Please consult a doctor for proper diagnosis.</span>
        </div>
        <button
          type="button"
          className="btn-primary"
          style={{ padding: '8px 16px', fontSize: '0.86rem' }}
          onClick={() => onNavigate('consult-doctor')}
        >
          Consult a Doctor
        </button>
      </div>
    </>
  );
}

/* Screen 5: Diet & Weekly Routine */
export function DietPlanView({ currentWeek, onSelectWeek, onUpdateNextWeek }) {
  const plan = WEEKLY_DIET_PLANS[currentWeek] || WEEKLY_DIET_PLANS[1];

  return (
    <>
      <div className="page-header">
        <div className="page-title-wrap">
          <div className="page-icon-circle">
            <Utensils size={20} />
          </div>
          <div>
            <h2 className="page-title">Your Weekly Diet Plan</h2>
            <p className="page-subtitle">{plan.title}</p>
          </div>
        </div>
      </div>

      <div className="grid-2-media">
        <div className="diet-visual-card">
          <HealthyBowlIllustration />
          <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', textAlign: 'center', marginTop: 6 }}>
            {plan.focusTip}
          </p>
          <div className="diet-caption-pill">Eat Healthy, Feel Healthy ♡</div>
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 16 }}>
          <div>
            <div className="pill-tabs" style={{ marginBottom: 18, width: '100%', justifyContent: 'space-between' }}>
              {[1, 2, 3, 4].map((wk) => (
                <button
                  key={wk}
                  type="button"
                  className={`pill-tab ${currentWeek === wk ? 'active' : ''}`}
                  style={{ flex: 1 }}
                  onClick={() => onSelectWeek(wk)}
                >
                  Week {wk}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="diet-row">
                <span className="diet-row-icon">🌞</span>
                <div>
                  <strong>Breakfast:</strong> {plan.breakfast}
                </div>
              </div>
              <div className="diet-row">
                <span className="diet-row-icon">🥗</span>
                <div>
                  <strong>Lunch:</strong> {plan.lunch}
                </div>
              </div>
              <div className="diet-row">
                <span className="diet-row-icon">🌙</span>
                <div>
                  <strong>Dinner:</strong> {plan.dinner}
                </div>
              </div>
              <div className="diet-row" style={{ background: '#fff5f7', borderColor: '#fde2ea' }}>
                <span className="diet-row-icon">🚫</span>
                <div>
                  <strong>Avoid:</strong> {plan.avoid}
                </div>
              </div>
              <div className="diet-row" style={{ background: '#f1fbf5', borderColor: '#d7f3e3' }}>
                <span className="diet-row-icon">🏃‍♀️</span>
                <div>
                  <strong>Exercise:</strong> {plan.exercise}
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            className="btn-primary"
            style={{ width: '100%' }}
            onClick={onUpdateNextWeek}
          >
            Update Next Week
          </button>
        </div>
      </div>
    </>
  );
}

/* Screen 6: Health Report */
export function HealthReportView({ patient, assessment, onDownloadPdf }) {
  const handlePrintPdf = () => {
    onDownloadPdf();
    setTimeout(() => {
      window.print();
    }, 150);
  };

  return (
    <>
      <div className="page-header">
        <div className="page-title-wrap">
          <div className="page-icon-circle">
            <FileText size={20} />
          </div>
          <div>
            <h2 className="page-title">Your Health Report</h2>
            <p className="page-subtitle">Comprehensive personal wellness &amp; risk overview</p>
          </div>
        </div>
        <button type="button" className="btn-primary no-print" onClick={handlePrintPdf}>
          <Download size={16} /> Download PDF
        </button>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3 className="card-title">Personal Details</h3>
          <div className="detail-table">
            <div className="detail-row">
              <span className="detail-key">Name</span>
              <span className="detail-val">{patient.name}</span>
            </div>
            <div className="detail-row">
              <span className="detail-key">Age</span>
              <span className="detail-val">{patient.age}</span>
            </div>
            <div className="detail-row">
              <span className="detail-key">Cycle Length</span>
              <span className="detail-val">{patient.cycleLength} days</span>
            </div>
            <div className="detail-row">
              <span className="detail-key">Last Period</span>
              <span className="detail-val">{patient.lastPeriodDate}</span>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="card-title">Summary</h3>
          <div className="detail-table">
            <div className="detail-row">
              <span className="detail-key">PCOS Risk</span>
              <span className={`status-badge ${assessment.pcosRisk === 'Low' ? 'low' : 'moderate'}`}>
                {assessment.pcosRisk}
              </span>
            </div>
            <div className="detail-row">
              <span className="detail-key">Cyst Risk</span>
              <span className={`status-badge ${assessment.cystRisk === 'Low' ? 'low' : 'moderate'}`}>
                {assessment.cystRisk}
              </span>
            </div>
            <div className="detail-row">
              <span className="detail-key">Health Status</span>
              <span className={`status-badge ${assessment.healthStatus === 'Good' ? 'good' : 'attention'}`}>
                {assessment.healthStatus}
              </span>
            </div>
            <div className="detail-row">
              <span className="detail-key">Endometriosis Screening</span>
              <span className="detail-val">{assessment.probability}%</span>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="card-title">Progress Overview</h3>
        <ProgressLineChart data={MONTHLY_PROGRESS_DATA} />
      </div>
    </>
  );
}

/* Screen 7: Doctor Consultation */
export function ConsultDoctorView({ patient, messages, onSendReport, onSendMessage }) {
  const [selectedFileName, setSelectedFileName] = useState('');
  const [note, setNote] = useState('');
  const [chatReply, setChatReply] = useState('');

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFileName(file.name);
    }
  };

  const handleAttachCurrentReport = () => {
    setSelectedFileName(`${patient.name}_ApniBaat_Report_Oct2026.pdf`);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const finalFile = selectedFileName || `${patient.name}_ApniBaat_Report_Oct2026.pdf`;
    onSendReport({
      fileName: finalFile,
      notes: note.trim() || 'Requesting specialist review of my cycle and symptom screening report.',
    });
    setNote('');
  };

  const handleSendChat = (e) => {
    e.preventDefault();
    if (!chatReply.trim()) return;
    onSendMessage({
      sender: patient.name,
      recipient: 'Dr. Mehta',
      text: chatReply.trim(),
    });
    setChatReply('');
  };

  return (
    <>
      <div className="page-header">
        <div className="page-title-wrap">
          <div className="page-icon-circle">
            <Stethoscope size={20} />
          </div>
          <div>
            <h2 className="page-title">Consult a Doctor</h2>
            <p className="page-subtitle">Share your ApniBaat report securely with Dr. Mehta</p>
          </div>
        </div>
      </div>

      <div className="grid-2-weighted">
        <form className="card" onSubmit={handleSubmit}>
          <h3 className="card-title">Upload Your Health Report</h3>

          <div className="form-group">
            <label className="file-upload-box" htmlFor="report-upload-input">
              <span className="file-upload-btn">
                <Upload size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                Choose File
              </span>
              <span className="file-upload-name">
                {selectedFileName || 'No file chosen'}
              </span>
              <input
                id="report-upload-input"
                type="file"
                accept=".pdf,.png,.jpg,.jpeg"
                style={{ display: 'none' }}
                onChange={handleFileChange}
              />
            </label>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 4 }}>
              <button
                type="button"
                className="btn-ghost"
                style={{ fontSize: '0.82rem' }}
                onClick={handleAttachCurrentReport}
              >
                + Auto-attach my generated Health Report
              </button>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="consult-note">Message for Dr. Mehta (Optional)</label>
            <textarea
              id="consult-note"
              rows={3}
              className="form-textarea"
              placeholder="Share any specific questions or symptoms you'd like Dr. Mehta to review..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          <button type="submit" className="btn-primary" style={{ width: '100%' }}>
            <Send size={16} /> Send Report
          </button>
        </form>

        <div
          className="card"
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'linear-gradient(155deg, #ffffff 0%, #f6effd 100%)',
          }}
        >
          <DoctorConsultIllustration />
          <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', textAlign: 'center', marginTop: 6 }}>
            <strong>Dr. Mehta</strong> • Obstetrics &amp; Gynecology • Typical response under 2 hours
          </p>
        </div>
      </div>

      {/* Patient-Doctor Message Thread */}
      <div className="card">
        <div className="page-title-wrap" style={{ marginBottom: 14 }}>
          <MessageSquare size={18} style={{ color: 'var(--purple-main)' }} />
          <h3 className="card-title" style={{ marginBottom: 0 }}>Recent Messages with Dr. Mehta</h3>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 14 }}>
          {messages.map((m) => {
            const isDoctor = m.sender === 'Dr. Mehta';
            return (
              <div
                key={m.id}
                style={{
                  padding: '11px 14px',
                  borderRadius: 14,
                  background: isDoctor ? '#f4ebfd' : '#fdf2f8',
                  border: '1px solid var(--border-soft)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: 4 }}>
                  <strong style={{ color: 'var(--purple-deep)' }}>{m.sender}</strong>
                  <span style={{ color: 'var(--text-muted)' }}>{m.time}</span>
                </div>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{m.text}</p>
              </div>
            );
          })}
        </div>
        <form onSubmit={handleSendChat} style={{ display: 'flex', gap: 10 }}>
          <input
            type="text"
            className="form-input"
            placeholder="Write a message to Dr. Mehta..."
            value={chatReply}
            onChange={(e) => setChatReply(e.target.value)}
          />
          <button type="submit" className="btn-primary" style={{ flexShrink: 0 }}>
            Send
          </button>
        </form>
      </div>
    </>
  );
}

/* Screen 9: Progress Monitoring */
export function ProgressView() {
  const [periodTab, setPeriodTab] = useState('monthly'); // 'monthly' | 'weekly'
  const chartData = periodTab === 'monthly' ? MONTHLY_PROGRESS_DATA : WEEKLY_PROGRESS_DATA;

  return (
    <>
      <div className="page-header">
        <div className="page-title-wrap">
          <div className="page-icon-circle">
            <Heart size={20} />
          </div>
          <div>
            <h2 className="page-title">Your Progress</h2>
            <p className="page-subtitle">Cycle consistency &amp; wellness milestones over time</p>
          </div>
        </div>

        <div className="pill-tabs">
          <button
            type="button"
            className={`pill-tab ${periodTab === 'monthly' ? 'active' : ''}`}
            onClick={() => setPeriodTab('monthly')}
          >
            Monthly Overview
          </button>
          <button
            type="button"
            className={`pill-tab ${periodTab === 'weekly' ? 'active' : ''}`}
            onClick={() => setPeriodTab('weekly')}
          >
            Weekly Progress
          </button>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3 className="card-title">Cycle Regularity</h3>
          <ProgressLineChart data={chartData} />
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <h3 className="card-title">Health Improvements</h3>
            <ul className="check-list" style={{ marginTop: 18 }}>
              <li className="check-list-item">
                <CheckCircle2 size={22} className="check-icon-green" />
                <span>Reduced Cramps</span>
              </li>
              <li className="check-list-item">
                <CheckCircle2 size={22} className="check-icon-green" />
                <span>Better Sleep</span>
              </li>
              <li className="check-list-item">
                <CheckCircle2 size={22} className="check-icon-green" />
                <span>Improved Energy</span>
              </li>
            </ul>
          </div>

          <div
            style={{
              marginTop: 20,
              padding: '12px 14px',
              borderRadius: 14,
              background: '#f3faf6',
              border: '1px solid #d5f2e1',
              fontSize: '0.86rem',
              color: '#1d6f46',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <Sparkles size={16} /> +22% improvement in regularity since July!
          </div>
        </div>
      </div>

      <div className="motivation-banner">
        <Trophy size={20} style={{ color: '#d97706' }} />
        <span>You&apos;re doing great! Keep going! ♡</span>
      </div>
    </>
  );
}

/* Settings View */
export function SettingsView({ patient, onUpdateProfile }) {
  const [name, setName] = useState(patient.name);
  const [age, setAge] = useState(patient.age);
  const [email, setEmail] = useState(patient.email);

  const handleSave = (e) => {
    e.preventDefault();
    onUpdateProfile({
      name: name.trim() || patient.name,
      age: Number(age) || patient.age,
      email: email.trim() || patient.email,
    });
  };

  return (
    <>
      <div className="page-header">
        <div className="page-title-wrap">
          <div className="page-icon-circle">
            <SettingsIcon size={20} />
          </div>
          <div>
            <h2 className="page-title">Account Settings</h2>
            <p className="page-subtitle">Manage your profile and cycle reminders</p>
          </div>
        </div>
      </div>

      <form className="card" style={{ maxWidth: 600 }} onSubmit={handleSave}>
        <div className="form-group">
          <label className="form-label" htmlFor="set-name">Display Name</label>
          <input
            id="set-name"
            type="text"
            className="form-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="set-age">Age</label>
          <input
            id="set-age"
            type="number"
            min="12"
            max="80"
            className="form-input"
            value={age}
            onChange={(e) => setAge(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="set-email">Email Address</label>
          <input
            id="set-email"
            type="email"
            className="form-input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <button type="submit" className="btn-primary">
          Save Profile Changes
        </button>
      </form>
    </>
  );
}
