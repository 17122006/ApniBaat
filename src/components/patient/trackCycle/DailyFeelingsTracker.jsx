import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Check,
  Droplets,
  GlassWater,
  Minus,
  NotebookPen,
  Plus,
  RotateCcw,
  Save,
  Smile,
  Sparkles,
} from 'lucide-react';
import {
  BLEEDING_LEVELS,
  COMFORT_ACTIONS,
  FLOW_META,
  PERIOD_PRODUCTS,
  SEVERITY_META,
  TRACKER_MOODS,
  TRACKER_SEVERITY_LEVELS,
  TRACKER_SYMPTOMS,
  formatCompactDate,
  formatShortDate,
  getPainMeta,
  getTodayISO,
} from '../../../utils/cycleTracker';

const QUICK_NOTES = [
  'Warm compress helped',
  'Low energy today',
  'Light walk & hydrated',
  'Rested well',
];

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
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="10" fill={cfg.bg} stroke={cfg.stroke} strokeWidth="1.4" />
      <circle cx="8" cy="9.2" r="1.1" fill={cfg.stroke} />
      <circle cx="14" cy="9.2" r="1.1" fill={cfg.stroke} />
      <path d={cfg.mouth} stroke={cfg.stroke} strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function FlowDrops({ count, color }) {
  return (
    <span className="mp-flow-drops" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <Droplets
          key={i}
          size={14}
          color={i < count ? color : '#e2d4ec'}
          fill={i < count ? color : 'none'}
        />
      ))}
    </span>
  );
}

const SYMPTOM_COLORS = {
  Cramps: '#E05C97',
  'Lower back pain': '#C93D76',
  Headache: '#7B48A3',
  Acne: '#D97742',
  Bloating: '#4B7BEC',
  Fatigue: '#68587A',
  Nausea: '#20A875',
  'Breast tenderness': '#D6336C',
  Cravings: '#D97706',
};

export default function DailyFeelingsTracker({
  selectedDate,
  dailyLog,
  isPeriodDay = false,
  onSaveDailyLog,
  onClearDailyLog,
}) {
  const [activeTab, setActiveTab] = useState('symptoms');
  const [symptoms, setSymptoms] = useState([]);
  const [moods, setMoods] = useState([]);
  const [severity, setSeverity] = useState('Mild');
  const [painLevel, setPainLevel] = useState(0);
  const [bleeding, setBleeding] = useState('');
  const [clots, setClots] = useState(false);
  const [product, setProduct] = useState('');
  const [productCount, setProductCount] = useState(0);
  const [waterGlasses, setWaterGlasses] = useState(0);
  const [comfortActions, setComfortActions] = useState([]);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    setSymptoms(Array.isArray(dailyLog?.symptoms) ? dailyLog.symptoms : []);
    setMoods(Array.isArray(dailyLog?.moods) ? dailyLog.moods : []);
    setSeverity(dailyLog?.severity || 'Mild');
    setPainLevel(Number(dailyLog?.painLevel) || 0);
    setBleeding(dailyLog?.bleeding || '');
    setClots(Boolean(dailyLog?.clots));
    setProduct(dailyLog?.product || '');
    setProductCount(Number(dailyLog?.productCount) || 0);
    setWaterGlasses(Number(dailyLog?.waterGlasses) || 0);
    setComfortActions(Array.isArray(dailyLog?.comfortActions) ? dailyLog.comfortActions : []);
    setNotes(dailyLog?.notes || '');
  }, [selectedDate, dailyLog]);

  const isDirty = useMemo(() => {
    const savedSymptoms = Array.isArray(dailyLog?.symptoms) ? dailyLog.symptoms : [];
    const savedMoods = Array.isArray(dailyLog?.moods) ? dailyLog.moods : [];
    const savedComfort = Array.isArray(dailyLog?.comfortActions) ? dailyLog.comfortActions : [];
    const savedSeverity = savedSymptoms.length ? dailyLog?.severity || 'Mild' : '';
    const currSeverity = symptoms.length ? severity : '';

    return (
      JSON.stringify([...symptoms].sort()) !== JSON.stringify([...savedSymptoms].sort()) ||
      JSON.stringify([...moods].sort()) !== JSON.stringify([...savedMoods].sort()) ||
      JSON.stringify([...comfortActions].sort()) !== JSON.stringify([...savedComfort].sort()) ||
      currSeverity !== savedSeverity ||
      painLevel !== (Number(dailyLog?.painLevel) || 0) ||
      bleeding !== (dailyLog?.bleeding || '') ||
      clots !== Boolean(dailyLog?.clots) ||
      product !== (dailyLog?.product || '') ||
      productCount !== (Number(dailyLog?.productCount) || 0) ||
      waterGlasses !== (Number(dailyLog?.waterGlasses) || 0) ||
      notes.trim() !== (dailyLog?.notes || '').trim()
    );
  }, [
    dailyLog,
    symptoms,
    moods,
    comfortActions,
    severity,
    painLevel,
    bleeding,
    clots,
    product,
    productCount,
    waterGlasses,
    notes,
  ]);

  const toggleSymptom = (sym) => {
    setSymptoms((prev) => {
      const next = prev.includes(sym)
        ? prev.filter((item) => item !== sym)
        : [...prev, sym];
      if (next.length === 0) setSeverity('Mild');
      return next;
    });
  };

  const toggleMood = (mood) => {
    setMoods((prev) =>
      prev.includes(mood) ? prev.filter((item) => item !== mood) : [...prev, mood]
    );
  };

  const toggleComfort = (action) => {
    setComfortActions((prev) =>
      prev.includes(action) ? prev.filter((item) => item !== action) : [...prev, action]
    );
  };

  const handleQuickNote = (snippet) => {
    setNotes((prev) => {
      const trimmed = prev.trim();
      if (!trimmed) return snippet;
      if (trimmed.toLowerCase().includes(snippet.toLowerCase())) return prev;
      const combined = `${trimmed}. ${snippet}`;
      return combined.length <= 500 ? combined : prev;
    });
  };

  const handleSave = () => {
    onSaveDailyLog(selectedDate, {
      symptoms,
      moods,
      severity: symptoms.length > 0 ? severity : '',
      painLevel,
      bleeding,
      clots,
      product: productCount > 0 ? product : '',
      productCount: product ? productCount : 0,
      waterGlasses,
      comfortActions,
      notes: notes.trim(),
    });
  };

  const handleReset = () => {
    setSymptoms([]);
    setMoods([]);
    setSeverity('Mild');
    setPainLevel(0);
    setBleeding('');
    setClots(false);
    setProduct('');
    setProductCount(0);
    setWaterGlasses(0);
    setComfortActions([]);
    setNotes('');
    onClearDailyLog?.(selectedDate);
  };

  const isToday = selectedDate === getTodayISO();
  const painMeta = getPainMeta(painLevel);
  const hasAnySelection =
    symptoms.length > 0 ||
    moods.length > 0 ||
    painLevel > 0 ||
    Boolean(bleeding) ||
    clots ||
    (Boolean(product) && productCount > 0) ||
    waterGlasses > 0 ||
    comfortActions.length > 0 ||
    Boolean(notes.trim());

  const tabs = [
    {
      id: 'symptoms',
      label: 'Symptoms',
      icon: Activity,
      badge: symptoms.length || null,
      dot: painLevel > 0,
    },
    { id: 'mood', label: 'Mood', icon: Smile, badge: moods.length || null },
    {
      id: 'flow',
      label: 'Flow',
      icon: Droplets,
      dot: Boolean(bleeding) || clots || productCount > 0,
    },
    {
      id: 'notes',
      label: 'Care & Notes',
      icon: NotebookPen,
      dot: Boolean(notes.trim()) || waterGlasses > 0 || comfortActions.length > 0,
    },
  ];

  return (
    <div className="card mp-checkin-card">
      {/* Header */}
      <div className="mp-checkin-header">
        <div>
          <div className="mp-checkin-eyebrow">
            {isToday ? 'Today' : formatCompactDate(selectedDate)}
            {isPeriodDay && <span className="mp-period-tag">Period Day</span>}
          </div>
          <h3 className="mp-section-title">Daily Check-in</h3>
          <p className="mp-section-sub">{formatShortDate(selectedDate)}</p>
        </div>

        <span
          className={`mp-save-state ${isDirty ? 'unsaved' : dailyLog?.updatedAt ? 'saved' : ''}`}
        >
          {isDirty ? 'Unsaved changes' : dailyLog?.updatedAt ? 'Saved' : 'No log yet'}
        </span>
      </div>

      {/* Tabs */}
      <div className="mp-tabs" role="tablist" aria-label="Daily check-in sections">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`mp-tab-btn ${isActive ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <Icon size={14} />
              <span>{tab.label}</span>
              {tab.badge && <span className="mp-tab-badge">{tab.badge}</span>}
              {tab.dot && !tab.badge && <span className="mp-tab-dot" />}
            </button>
          );
        })}
      </div>

      {/* Tab Panel */}
      <div className="mp-tab-panel" key={activeTab}>
        {activeTab === 'symptoms' && (
          <div className="mp-panel-stack">
            <p className="mp-panel-hint">Track physical symptoms and cramp/pain comfort score.</p>
            <div className="mp-pill-grid">
              {TRACKER_SYMPTOMS.map((sym) => {
                const selected = symptoms.includes(sym);
                const dotColor = SYMPTOM_COLORS[sym] || '#e05c97';
                return (
                  <button
                    key={sym}
                    type="button"
                    className={`mp-choice-pill symptom ${selected ? 'selected' : ''}`}
                    onClick={() => toggleSymptom(sym)}
                    aria-pressed={selected}
                  >
                    <span className="mp-choice-dot" style={{ backgroundColor: dotColor }} />
                    <span>{sym}</span>
                    {selected && <Check size={13} className="mp-pill-check" />}
                  </button>
                );
              })}
            </div>

            {symptoms.length > 0 && (
              <div className="mp-severity-box">
                <span className="mp-severity-label">Overall symptom intensity</span>
                <div className="mp-severity-row">
                  {TRACKER_SEVERITY_LEVELS.map((level) => {
                    const meta = SEVERITY_META[level];
                    const active = severity === level;
                    return (
                      <button
                        key={level}
                        type="button"
                        className={`mp-severity-btn ${active ? 'active' : ''}`}
                        style={
                          active
                            ? {
                                backgroundColor: meta.bg,
                                borderColor: meta.color,
                                color: meta.color,
                              }
                            : undefined
                        }
                        onClick={() => setSeverity(level)}
                      >
                        {level}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Pain Scale 0-10 */}
            <div className="mp-pain-box">
              <div className="mp-pain-top">
                <span className="mp-severity-label">Pain / cramp scale (0–10)</span>
                <span
                  className="mp-pain-badge"
                  style={{ backgroundColor: painMeta.bg, color: painMeta.color }}
                >
                  {painLevel}/10 • {painMeta.label}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="10"
                step="1"
                value={painLevel}
                aria-label="Pain level from 0 to 10"
                className="mp-pain-slider"
                onChange={(e) => setPainLevel(Number(e.target.value))}
              />
              <div className="mp-pain-ticks" aria-hidden="true">
                <span>0 None</span>
                <span>5 Moderate</span>
                <span>10 Severe</span>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'mood' && (
          <div className="mp-panel-stack">
            <p className="mp-panel-hint">How are you feeling emotionally today? Pick one or more.</p>
            <div className="mp-pill-grid">
              {TRACKER_MOODS.map((mood) => {
                const selected = moods.includes(mood);
                return (
                  <button
                    key={mood}
                    type="button"
                    className={`mp-choice-pill mood ${selected ? 'selected' : ''}`}
                    onClick={() => toggleMood(mood)}
                    aria-pressed={selected}
                  >
                    <MoodIcon mood={mood} />
                    <span>{mood}</span>
                    {selected && <Check size={13} className="mp-pill-check peach" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'flow' && (
          <div className="mp-panel-stack">
            <p className="mp-panel-hint">Record bleeding intensity, clotting, and product changes.</p>

            <div className="mp-flow-grid-2">
              {BLEEDING_LEVELS.map((level) => {
                const meta = FLOW_META[level];
                const active = bleeding === level;
                return (
                  <button
                    key={level}
                    type="button"
                    className={`mp-flow-card ${active ? 'active' : ''}`}
                    style={
                      active
                        ? {
                            backgroundColor: meta.bg,
                            borderColor: meta.color,
                          }
                        : undefined
                    }
                    onClick={() => setBleeding(active ? '' : level)}
                    aria-pressed={active}
                  >
                    <div className="mp-flow-card-top">
                      <FlowDrops count={meta.drops} color={meta.color} />
                      <strong style={active ? { color: meta.color } : undefined}>{level}</strong>
                    </div>
                    <span className="mp-flow-card-desc">{meta.description}</span>
                  </button>
                );
              })}
            </div>

            <label className={`mp-clots-toggle ${clots ? 'checked' : ''}`}>
              <input
                type="checkbox"
                checked={clots}
                onChange={(e) => setClots(e.target.checked)}
              />
              <div>
                <strong>Clotting noted today</strong>
                <span>Helpful detail to share during a checkup</span>
              </div>
            </label>

            <div className="mp-product-box">
              <div className="mp-severity-label">Product used & changes today</div>
              <div className="mp-product-pills">
                {PERIOD_PRODUCTS.map((item) => {
                  const active = product === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      className={`mp-quick-chip ${active ? 'active' : ''}`}
                      onClick={() => {
                        if (active) {
                          setProduct('');
                          setProductCount(0);
                        } else {
                          setProduct(item);
                          if (productCount === 0) setProductCount(1);
                        }
                      }}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>

              {product && (
                <div className="mp-stepper-row">
                  <span className="mp-stepper-label">
                    {product} changes logged:
                  </span>
                  <div className="mp-stepper">
                    <button
                      type="button"
                      aria-label="Decrease count"
                      onClick={() => setProductCount((c) => Math.max(0, c - 1))}
                    >
                      <Minus size={14} />
                    </button>
                    <strong>{productCount}</strong>
                    <button
                      type="button"
                      aria-label="Increase count"
                      onClick={() => setProductCount((c) => Math.min(20, c + 1))}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'notes' && (
          <div className="mp-panel-stack">
            {/* Hydration Tracker */}
            <div className="mp-water-box">
              <div className="mp-pain-top">
                <span className="mp-water-label">
                  <GlassWater size={15} /> Water intake today
                </span>
                <span className="mp-water-count">{waterGlasses} / 8 glasses</span>
              </div>
              <div className="mp-water-row">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
                  <button
                    key={num}
                    type="button"
                    aria-label={`${num} glass${num > 1 ? 'es' : ''} of water`}
                    className={`mp-water-glass ${num <= waterGlasses ? 'filled' : ''}`}
                    onClick={() => setWaterGlasses(num === waterGlasses ? num - 1 : num)}
                  >
                    {num}
                  </button>
                ))}
              </div>
            </div>

            {/* Comfort Actions */}
            <div>
              <span className="mp-severity-label" style={{ display: 'block', marginBottom: 7 }}>
                Comfort & self-care today
              </span>
              <div className="mp-quick-notes">
                {COMFORT_ACTIONS.map((action) => {
                  const active = comfortActions.includes(action);
                  return (
                    <button
                      key={action}
                      type="button"
                      className={`mp-quick-chip ${active ? 'active' : ''}`}
                      onClick={() => toggleComfort(action)}
                    >
                      {active ? '✓ ' : '+ '}
                      {action}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quick Note Chips & Textarea */}
            <div>
              <div className="mp-quick-notes" style={{ marginBottom: 8 }}>
                {QUICK_NOTES.map((snippet) => (
                  <button
                    key={snippet}
                    type="button"
                    className="mp-quick-chip subtle"
                    onClick={() => handleQuickNote(snippet)}
                  >
                    + {snippet}
                  </button>
                ))}
              </div>
              <textarea
                className="mp-notes-textarea"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Write anything helpful to remember or discuss with your doctor..."
                rows={3}
                maxLength={500}
              />
              <div className="mp-char-count">{notes.length} / 500 characters</div>
            </div>
          </div>
        )}
      </div>

      {/* Selected Summary Strip */}
      {hasAnySelection && (
        <div className="mp-checkin-preview">
          <Sparkles size={13} className="mp-preview-icon" />
          <div className="mp-preview-chips">
            {bleeding && (
              <span
                className="mp-preview-chip"
                style={{
                  backgroundColor: FLOW_META[bleeding]?.bg,
                  color: FLOW_META[bleeding]?.color,
                }}
              >
                {bleeding} flow
              </span>
            )}
            {clots && <span className="mp-preview-chip clots">Clots</span>}
            {product && productCount > 0 && (
              <span className="mp-preview-chip note">
                {productCount}× {product}
              </span>
            )}
            {symptoms.length > 0 && (
              <span className="mp-preview-chip symptom">
                {symptoms.length} symptom{symptoms.length > 1 ? 's' : ''} ({severity})
              </span>
            )}
            {painLevel > 0 && (
              <span className="mp-preview-chip pain">Pain {painLevel}/10</span>
            )}
            {moods.length > 0 && (
              <span className="mp-preview-chip mood">
                {moods.slice(0, 2).join(', ')}
                {moods.length > 2 ? ` +${moods.length - 2}` : ''}
              </span>
            )}
            {waterGlasses > 0 && (
              <span className="mp-preview-chip water">{waterGlasses} water</span>
            )}
            {notes.trim() && <span className="mp-preview-chip note">Note added</span>}
          </div>
        </div>
      )}

      {/* Footer Actions */}
      <div className="mp-checkin-footer">
        <button
          type="button"
          className="btn-ghost mp-clear-day-btn"
          disabled={!hasAnySelection && !dailyLog?.updatedAt}
          onClick={handleReset}
        >
          <RotateCcw size={14} /> Clear Day
        </button>

        <button type="button" className="btn-primary mp-save-log-btn" onClick={handleSave}>
          <Save size={15} /> Save Check-in
        </button>
      </div>
    </div>
  );
}
