import React, { useEffect, useState } from 'react';
import { Check, Sparkles, Save } from 'lucide-react';
import {
  TRACKER_SYMPTOMS,
  TRACKER_MOODS,
  formatShortDate,
  getTodayISO,
} from '../../../utils/cycleTracker';

function MoodIcon({ mood }) {
  const palette = {
    Happy: { bg: '#FFF3D6', stroke: '#D97706', mouth: 'M8 13C9.5 15 12.5 15 14 13' },
    Calm: { bg: '#E6F9EF', stroke: '#1E8E5A', mouth: 'M8.5 13.5C10 14.5 12 14.5 13.5 13.5' },
    Sad: { bg: '#E8F0FF', stroke: '#4F6FD8', mouth: 'M8.5 15C10 13.2 12 13.2 13.5 15' },
    Anxious: { bg: '#F4EAFC', stroke: '#7B48A3', mouth: 'M8 14L10 13L12 14L14 13' },
    Stressed: { bg: '#FFE8EE', stroke: '#D94668', mouth: 'M8 14.5H14' },
    Irritated: { bg: '#FFEBE0', stroke: '#D95D39', mouth: 'M8.5 14.5C10 13.3 12 13.3 13.5 14.5' },
    Tired: { bg: '#F2EDF8', stroke: '#68587A', mouth: 'M9 14H13' },
  };
  const cfg = palette[mood] || palette.Calm;

  return (
    <svg width="24" height="24" viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="10" fill={cfg.bg} stroke={cfg.stroke} strokeWidth="1.4" />
      <circle cx="8" cy="9.2" r="1.1" fill={cfg.stroke} />
      <circle cx="14" cy="9.2" r="1.1" fill={cfg.stroke} />
      <path d={cfg.mouth} stroke={cfg.stroke} strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function SymptomIcon({ symptom }) {
  const colors = {
    Cramps: { bg: '#FDE8F1', dot: '#E05C97' },
    Headache: { bg: '#EFE6FC', dot: '#7B48A3' },
    Acne: { bg: '#FFEFE5', dot: '#D97742' },
    Bloating: { bg: '#EAF4FF', dot: '#4B7BEC' },
    Fatigue: { bg: '#F3EFFA', dot: '#68587A' },
    Nausea: { bg: '#EAF9F1', dot: '#20A875' },
    'Breast tenderness': { bg: '#FCECF4', dot: '#D6336C' },
    Cravings: { bg: '#FFF5DF', dot: '#D97706' },
  };
  const cfg = colors[symptom] || colors.Cramps;

  return (
    <span className="pill-cute-badge" style={{ backgroundColor: cfg.bg }}>
      <span className="pill-cute-dot" style={{ backgroundColor: cfg.dot }} />
    </span>
  );
}

export default function DailyFeelingsTracker({
  selectedDate,
  dailyLog,
  onSaveDailyLog,
}) {
  const [symptoms, setSymptoms] = useState(dailyLog?.symptoms || []);
  const [moods, setMoods] = useState(dailyLog?.moods || []);

  useEffect(() => {
    setSymptoms(dailyLog?.symptoms || []);
    setMoods(dailyLog?.moods || []);
  }, [selectedDate, dailyLog]);

  const toggleSymptom = (sym) => {
    setSymptoms((prev) =>
      prev.includes(sym) ? prev.filter((item) => item !== sym) : [...prev, sym]
    );
  };

  const toggleMood = (mood) => {
    setMoods((prev) =>
      prev.includes(mood) ? prev.filter((item) => item !== mood) : [...prev, mood]
    );
  };

  const handleSave = () => {
    onSaveDailyLog(selectedDate, { symptoms, moods });
  };

  const isToday = selectedDate === getTodayISO();

  return (
    <div className="daily-tracking-stack">
      {/* Daily Symptom Tracking */}
      <div className="card daily-symptoms-card">
        <div className="daily-card-header">
          <div>
            <h3 className="card-title" style={{ marginBottom: 2 }}>
              How are you feeling today?
            </h3>
            <p className="daily-date-label">
              Logging for{' '}
              <strong>{isToday ? `Today (${formatShortDate(selectedDate)})` : formatShortDate(selectedDate)}</strong>
            </p>
          </div>
          {symptoms.length > 0 && (
            <span className="status-badge moderate">{symptoms.length} selected</span>
          )}
        </div>

        <div className="cute-pill-grid">
          {TRACKER_SYMPTOMS.map((sym) => {
            const selected = symptoms.includes(sym);
            return (
              <button
                key={sym}
                type="button"
                className={`cute-tracker-pill symptom ${selected ? 'selected' : ''}`}
                onClick={() => toggleSymptom(sym)}
              >
                <SymptomIcon symptom={sym} />
                <span>{sym}</span>
                {selected && (
                  <span className="pill-check-circle">
                    <Check size={11} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Mood Tracking */}
      <div className="card daily-moods-card">
        <div className="daily-card-header">
          <div>
            <h3 className="card-title" style={{ marginBottom: 2 }}>Mood Tracking</h3>
            <p className="daily-date-label">Select one or more moods for this day</p>
          </div>
          {moods.length > 0 && (
            <span className="status-badge good">{moods.length} selected</span>
          )}
        </div>

        <div className="cute-pill-grid">
          {TRACKER_MOODS.map((mood) => {
            const selected = moods.includes(mood);
            return (
              <button
                key={mood}
                type="button"
                className={`cute-tracker-pill mood ${selected ? 'selected' : ''}`}
                onClick={() => toggleMood(mood)}
              >
                <MoodIcon mood={mood} />
                <span>{mood}</span>
                {selected && (
                  <span className="pill-check-circle peach">
                    <Check size={11} />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="daily-save-row">
          <span className="daily-saved-indicator">
            <Sparkles size={14} />
            {dailyLog?.updatedAt
              ? `Last saved for ${formatShortDate(selectedDate)}`
              : 'Not saved yet for this date'}
          </span>
          <button type="button" className="btn-primary" onClick={handleSave}>
            <Save size={15} /> Save Symptoms &amp; Mood
          </button>
        </div>
      </div>
    </div>
  );
}
