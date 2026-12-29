import React, { useEffect, useState } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  MessageSquare,
  Phone,
  ShieldCheck,
  Video,
  X,
} from 'lucide-react';
import { CONCERN_CHIPS, getDoctorInitials } from '../../../data/gynecologistsData';

const MODE_LABELS = {
  video: { label: 'Video Call', icon: Video, desc: 'Face-to-face private call from home' },
  audio: { label: 'Voice Call', icon: Phone, desc: 'Quick phone-style consult without camera' },
  chat: { label: 'Private Chat', icon: MessageSquare, desc: 'Message at your own pace' },
};

export default function ConnectConsultModal({
  doctor,
  initialMode = 'video',
  onClose,
  onConfirm,
}) {
  const [mode, setMode] = useState(initialMode);
  const [slot, setSlot] = useState('');
  const [concern, setConcern] = useState('');
  const [shareSummary, setShareSummary] = useState(true);

  useEffect(() => {
    if (doctor) {
      const validMode = doctor.modes.includes(initialMode)
        ? initialMode
        : doctor.modes[0];
      setMode(validMode);
      setSlot(doctor.slots[0] || doctor.nextSlot);
      setConcern('');
      setShareSummary(true);
    }
  }, [doctor, initialMode]);

  if (!doctor) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onConfirm({
      id: `consult-${Date.now()}`,
      doctorId: doctor.id,
      doctorName: doctor.name,
      specialty: doctor.specialty,
      city: doctor.city,
      area: doctor.area,
      mode,
      slot,
      fee: doctor.fee,
      concern: concern.trim() || 'General menstrual health discussion',
      shareSummary,
      status: 'Scheduled (Demo)',
      createdAt: new Date().toISOString(),
    });
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`Connect online with ${doctor.name}`}
    >
      <div className="modal-card cd-booking-modal">
        <div className="cd-modal-header">
          <div className="cd-modal-doc">
            <div
              className="cd-doc-avatar"
              style={{ backgroundColor: doctor.tint, color: doctor.accent }}
            >
              {getDoctorInitials(doctor.name)}
            </div>
            <div>
              <h3>{doctor.name}</h3>
              <p>
                {doctor.title} • {doctor.area}, {doctor.city}
              </p>
            </div>
          </div>
          <button
            type="button"
            className="cd-close-btn"
            aria-label="Close modal"
            onClick={onClose}
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="cd-booking-form">
          {/* Consultation Mode */}
          <div>
            <span className="cd-field-label">1. Choose how you want to connect (no clinic visit)</span>
            <div className="cd-mode-grid">
              {doctor.modes.map((mKey) => {
                const cfg = MODE_LABELS[mKey];
                const Icon = cfg.icon;
                const active = mode === mKey;
                return (
                  <button
                    key={mKey}
                    type="button"
                    className={`cd-mode-card ${active ? 'active' : ''}`}
                    onClick={() => setMode(mKey)}
                    aria-pressed={active}
                  >
                    <Icon size={17} />
                    <strong>{cfg.label}</strong>
                    <span>{cfg.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Time Slot */}
          <div>
            <span className="cd-field-label">
              <CalendarClock size={14} /> 2. Pick a convenient slot
            </span>
            <div className="cd-slot-grid">
              {doctor.slots.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`cd-slot-btn ${slot === s ? 'active' : ''}`}
                  onClick={() => setSlot(s)}
                  aria-pressed={slot === s}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Concern */}
          <div>
            <span className="cd-field-label">3. What would you like to talk about?</span>
            <div className="cd-concern-chips">
              {CONCERN_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  className={`cd-concern-chip ${concern === chip ? 'active' : ''}`}
                  onClick={() => setConcern(chip)}
                >
                  {chip}
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              className="form-textarea"
              placeholder="Briefly describe your symptoms, questions, or report details..."
              value={concern}
              onChange={(e) => setConcern(e.target.value)}
              style={{ marginTop: 8 }}
            />
          </div>

          {/* Share Summary Checkbox */}
          <label className="cd-share-toggle">
            <input
              type="checkbox"
              checked={shareSummary}
              onChange={(e) => setShareSummary(e.target.checked)}
            />
            <div>
              <strong>Include my Menstrual Tracker summary</strong>
              <span>Saves time during the consultation so you don’t have to repeat dates & flow.</span>
            </div>
          </label>

          <div className="cd-privacy-note">
            <ShieldCheck size={15} />
            <span>
              Demo preview: booking is saved locally on your device. No real payment or clinic
              appointment is created.
            </span>
          </div>

          <div className="cd-modal-footer">
            <div className="cd-fee-box">
              <span>Est. consult fee</span>
              <strong>₹{doctor.fee}</strong>
            </div>

            <div className="cd-modal-btns">
              <button type="button" className="btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn-primary">
                <CheckCircle2 size={16} /> Confirm Online Consult
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
