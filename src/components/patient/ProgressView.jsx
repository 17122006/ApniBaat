import React, { useState } from 'react';
import { Heart, CheckCircle2, Sparkles, Trophy } from 'lucide-react';
import { ProgressLineChart } from '../Charts';
import { MONTHLY_PROGRESS_DATA, WEEKLY_PROGRESS_DATA } from '../../data/mockData';
import './ProgressView.css';

export default function ProgressView() {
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

        <div className="card progress-improvements-card">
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

          <div className="progress-milestone-pill">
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
