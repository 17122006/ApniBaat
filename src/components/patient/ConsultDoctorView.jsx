import React, { useState } from 'react';
import { Stethoscope, Upload, Send, MessageSquare } from 'lucide-react';
import { DoctorConsultIllustration } from '../Illustrations';
import './ConsultDoctorView.css';

export default function ConsultDoctorView({ patient, messages, onSendReport, onSendMessage }) {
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
            <div className="consult-auto-attach-row">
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

        <div className="card consult-doctor-card">
          <DoctorConsultIllustration />
          <p className="consult-doctor-caption">
            <strong>Dr. Mehta</strong> • Obstetrics &amp; Gynecology • Typical response under 2 hours
          </p>
        </div>
      </div>

      <div className="card">
        <div className="page-title-wrap" style={{ marginBottom: 14 }}>
          <MessageSquare size={18} style={{ color: 'var(--purple-main)' }} />
          <h3 className="card-title" style={{ marginBottom: 0 }}>Recent Messages with Dr. Mehta</h3>
        </div>
        <div className="consult-thread-list">
          {messages.map((m) => {
            const isDoctor = m.sender === 'Dr. Mehta';
            return (
              <div
                key={m.id}
                className={`consult-message-bubble ${isDoctor ? 'doctor' : 'patient'}`}
              >
                <div className="consult-message-meta">
                  <strong style={{ color: 'var(--purple-deep)' }}>{m.sender}</strong>
                  <span style={{ color: 'var(--text-muted)' }}>{m.time}</span>
                </div>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{m.text}</p>
              </div>
            );
          })}
        </div>
        <form onSubmit={handleSendChat} className="consult-message-form">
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
