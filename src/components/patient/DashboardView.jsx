import React from 'react';
import { Calendar, Heart, TrendingUp, Star, ArrowRight } from 'lucide-react';
import { WomanFloralIllustration } from '../Illustrations';
import { HealthJourneyWaveChart } from '../Charts';
import { HEALTH_JOURNEY_POINTS } from '../../data/mockData';
import './DashboardView.css';

export default function DashboardView({ patient, assessment, onNavigate }) {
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
            <button
              type="button"
              className="btn-secondary"
              onClick={() => onNavigate('cyst-detection')}
            >
              Cyst Detection
            </button>
          </div>
        </div>
        <div className="welcome-illustration-wrap">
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
        <div className="page-header journey-header">
          <div>
            <h3 className="card-title" style={{ marginBottom: 2 }}>Your Health Journey</h3>
            <p className="journey-subtitle">Track. Improve. Thrive.</p>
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
