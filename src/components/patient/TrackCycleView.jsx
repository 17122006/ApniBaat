import React, { useState } from 'react';
import { Calendar, ArrowRight } from 'lucide-react';
import { CycleCalendarIllustration } from '../Illustrations';
import { SYMPTOM_OPTIONS } from '../../data/mockData';
import './TrackCycleView.css';

export default function TrackCycleView({ patient, assessment, onSaveCycle, onNavigate }) {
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

          <div className="track-cycle-actions">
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

        <div className="card track-cycle-status-card">
          <CycleCalendarIllustration onTrack={onTrack} />
          <h3 className="track-cycle-status-title">
            {onTrack ? 'Your cycle is on track! ♡' : assessment.cycleMessage}
          </h3>
          <p className="track-cycle-status-note">
            Estimated next cycle begins in <strong>{Math.max(1, Math.round(cycleLength / 2))} days</strong> based on your {cycleLength}-day cycle.
          </p>
        </div>
      </div>
    </>
  );
}
