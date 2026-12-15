import React, { useState } from 'react';
import {
  UserCheck,
  FileText,
  CalendarClock,
  MessageSquare,
  CheckCircle2,
  X,
  Plus,
  Send,
} from 'lucide-react';
import './DoctorViews.css';

export function DoctorPortalView({
  activeTab,
  doctor,
  reports,
  appointments,
  messages,
  onAddRecommendation,
  onMarkReviewed,
  onSendMessage,
}) {
  const [selectedReportId, setSelectedReportId] = useState(reports[0]?.id || null);
  const [modalReport, setModalReport] = useState(null);
  const [newRec, setNewRec] = useState('');
  const [replyText, setReplyText] = useState('');

  const doctorName = doctor?.name || 'Dr. Mehta';
  const doctorSpecialty = doctor?.specialty || 'Obstetrics & Gynecology';
  const activeReport = reports.find((r) => r.id === selectedReportId) || reports[0];

  const handleAddRecSubmit = (e) => {
    e.preventDefault();
    if (!newRec.trim() || !activeReport) return;
    onAddRecommendation(activeReport.id, newRec.trim());
    setNewRec('');
  };

  const handleSendReply = (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    onSendMessage({
      sender: doctorName,
      recipient: activeReport?.patientName || 'Sinchana',
      text: replyText.trim(),
    });
    setReplyText('');
  };

  return (
    <>
      {activeTab === 'doctor-panel' && activeReport && (
        <>
          <div className="page-header">
            <div className="page-title-wrap">
              <div className="page-icon-circle">
                <UserCheck size={20} />
              </div>
              <div>
                <h2 className="page-title">Patient Health Overview</h2>
                <p className="page-subtitle">
                  {doctorName} • {doctorSpecialty}
                </p>
              </div>
            </div>
            {reports.length > 1 && (
              <select
                className="form-select"
                style={{ width: 'auto', minWidth: 190 }}
                value={activeReport.id}
                onChange={(e) => setSelectedReportId(e.target.value)}
                aria-label="Select patient"
              >
                {reports.map((rep) => (
                  <option key={rep.id} value={rep.id}>
                    Patient: {rep.patientName}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div
            className="card"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 16,
              background: 'linear-gradient(135deg, #ffffff 0%, #f9f3fe 100%)',
            }}
          >
            <div style={{ display: 'flex', gap: 36, flexWrap: 'wrap' }}>
              <div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                  Patient Name:
                </div>
                <div style={{ fontSize: '1.15rem', fontWeight: 700, color: '#d6336c', marginTop: 2 }}>
                  {activeReport.patientName}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                  Last Updated:
                </div>
                <div style={{ fontSize: '1.08rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: 2 }}>
                  {activeReport.lastUpdated}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                  Status:
                </div>
                <span
                  className={`status-badge ${activeReport.status === 'Reviewed' ? 'good' : 'moderate'}`}
                  style={{ marginTop: 4 }}
                >
                  {activeReport.status}
                </span>
              </div>
            </div>

            <button
              type="button"
              className="btn-primary"
              onClick={() => setModalReport(activeReport)}
            >
              View Full Report
            </button>
          </div>

          <div className="grid-2">
            <div className="card">
              <h3 className="card-title">Key Findings</h3>
              <ul className="check-list">
                {activeReport.findings.map((finding) => (
                  <li key={finding} className="check-list-item">
                    <CheckCircle2 size={20} className="check-icon-pink" />
                    <span>{finding}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="card">
              <h3 className="card-title">Recommendation</h3>
              <ul className="check-list" style={{ marginBottom: 16 }}>
                {activeReport.recommendations.map((rec) => (
                  <li key={rec} className="check-list-item">
                    <CheckCircle2 size={20} className="check-icon-purple" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>

              <form onSubmit={handleAddRecSubmit} style={{ display: 'flex', gap: 8 }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Add clinical recommendation..."
                  value={newRec}
                  onChange={(e) => setNewRec(e.target.value)}
                />
                <button type="submit" className="btn-secondary" style={{ flexShrink: 0 }}>
                  <Plus size={16} /> Add
                </button>
              </form>
            </div>
          </div>
        </>
      )}

      {activeTab === 'patient-reports' && (
        <>
          <div className="page-header">
            <div className="page-title-wrap">
              <div className="page-icon-circle">
                <FileText size={20} />
              </div>
              <div>
                <h2 className="page-title">Patient Reports</h2>
                <p className="page-subtitle">Uploaded screening &amp; cycle reports awaiting or completed review</p>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {reports.map((rep) => (
              <div
                key={rep.id}
                className="card"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 14,
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <strong style={{ fontSize: '1.05rem', color: 'var(--purple-deep)' }}>
                      {rep.patientName}
                    </strong>
                    <span className={`status-badge ${rep.status === 'Reviewed' ? 'good' : 'moderate'}`}>
                      {rep.status}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                    File: <strong>{rep.fileName}</strong> • Updated {rep.lastUpdated}
                  </p>
                  <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 2 }}>
                    {rep.notes}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  {rep.status !== 'Reviewed' && (
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => onMarkReviewed(rep.id)}
                    >
                      Mark Reviewed
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => setModalReport(rep)}
                  >
                    View Full Report
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {activeTab === 'appointments' && (
        <>
          <div className="page-header">
            <div className="page-title-wrap">
              <div className="page-icon-circle">
                <CalendarClock size={20} />
              </div>
              <div>
                <h2 className="page-title">Appointments</h2>
                <p className="page-subtitle">Upcoming patient consultations &amp; follow-ups</p>
              </div>
            </div>
          </div>

          <div className="grid-2">
            {appointments.map((apt) => (
              <div key={apt.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <strong style={{ fontSize: '1.08rem', color: 'var(--purple-deep)' }}>{apt.patientName}</strong>
                  <span className="status-badge moderate">{apt.status}</span>
                </div>
                <p style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                  {apt.date} at {apt.time} • {apt.type}
                </p>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: 6 }}>
                  {apt.reason}
                </p>
              </div>
            ))}
          </div>
        </>
      )}

      {activeTab === 'messages' && (
        <>
          <div className="page-header">
            <div className="page-title-wrap">
              <div className="page-icon-circle">
                <MessageSquare size={20} />
              </div>
              <div>
                <h2 className="page-title">Patient Messages</h2>
                <p className="page-subtitle">Direct follow-up communication with patients</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 16 }}>
              {messages.map((m) => (
                <div
                  key={m.id}
                  style={{
                    padding: '12px 15px',
                    borderRadius: 14,
                    background:
                      m.sender === doctorName || m.sender.startsWith('Dr.') ? '#f4ebfd' : '#fdf2f8',
                    border: '1px solid var(--border-soft)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: 4 }}>
                    <strong style={{ color: 'var(--purple-deep)' }}>
                      {m.sender} → {m.recipient}
                    </strong>
                    <span style={{ color: 'var(--text-muted)' }}>{m.time}</span>
                  </div>
                  <p style={{ fontSize: '0.92rem' }}>{m.text}</p>
                </div>
              ))}
            </div>

            <form onSubmit={handleSendReply} style={{ display: 'flex', gap: 10 }}>
              <input
                type="text"
                className="form-input"
                placeholder="Send guidance to patient..."
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
              />
              <button type="submit" className="btn-primary" style={{ flexShrink: 0 }}>
                <Send size={15} /> Reply
              </button>
            </form>
          </div>
        </>
      )}

      {modalReport && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div>
                <h3 style={{ fontSize: '1.22rem', fontWeight: 700, color: 'var(--purple-deep)' }}>
                  Full Health Report — {modalReport.patientName}
                </h3>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                  File: {modalReport.fileName} • Updated {modalReport.lastUpdated}
                </p>
              </div>
              <button
                type="button"
                className="btn-ghost"
                aria-label="Close modal"
                onClick={() => setModalReport(null)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="detail-table" style={{ marginBottom: 18 }}>
              <div className="detail-row">
                <span className="detail-key">Age</span>
                <span className="detail-val">{modalReport.age}</span>
              </div>
              <div className="detail-row">
                <span className="detail-key">Cycle Length</span>
                <span className="detail-val">{modalReport.cycleLength} days</span>
              </div>
              <div className="detail-row">
                <span className="detail-key">Endometriosis Screening</span>
                <span className="detail-val">{modalReport.riskProbability}%</span>
              </div>
              <div className="detail-row">
                <span className="detail-key">PCOS Risk</span>
                <span className="status-badge moderate">{modalReport.pcosRisk}</span>
              </div>
              <div className="detail-row">
                <span className="detail-key">Cyst Risk</span>
                <span className="status-badge low">{modalReport.cystRisk}</span>
              </div>
              <div className="detail-row">
                <span className="detail-key">Health Status</span>
                <span className="status-badge attention">{modalReport.healthStatus}</span>
              </div>
            </div>

            <div style={{ background: '#faf6fe', padding: 14, borderRadius: 14, marginBottom: 18 }}>
              <strong style={{ fontSize: '0.88rem', color: 'var(--purple-deep)' }}>Patient Notes:</strong>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                {modalReport.notes}
              </p>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              {modalReport.status !== 'Reviewed' && (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    onMarkReviewed(modalReport.id);
                    setModalReport({ ...modalReport, status: 'Reviewed' });
                  }}
                >
                  Mark as Reviewed
                </button>
              )}
              <button type="button" className="btn-primary" onClick={() => setModalReport(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
