import React, { useState } from 'react';
import { Settings as SettingsIcon } from 'lucide-react';
import './SettingsView.css';

export default function SettingsView({ patient, onUpdateProfile }) {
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

      <form className="card settings-card" onSubmit={handleSave}>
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
