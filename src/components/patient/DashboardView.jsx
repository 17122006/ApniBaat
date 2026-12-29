
import React from 'react';
import {
  Calendar,
  Heart,
  TrendingUp,
  Star,
  ArrowRight,
  Sparkles,
  Activity,
  Droplets,
} from 'lucide-react';

import { WomanFloralIllustration } from '../Illustrations';
import { HealthJourneyWaveChart } from '../Charts';
import { HEALTH_JOURNEY_POINTS } from '../../data/mockData';

import './DashboardView.css';

export default function DashboardView({ patient, assessment, onNavigate }) {
  const stats = [
    {
      title: 'Next Period',
      value: assessment?.daysUntilNextPeriod != null
        ? `In ${assessment.daysUntilNextPeriod} Days`
        : 'Not available',
      icon: Calendar,
      color: 'blue',
      action: 'track-cycle',
      subtitle: 'Your cycle estimate',
    },
    {
      title: 'Health Status',
      value: assessment?.dashboardStatus || 'Not available',
      icon: Heart,
      color: 'pink',
      action: 'health-analysis',
      subtitle: 'Your health overview',
    },
    {
      title: 'This Week',
      value: 'On Track',
      icon: TrendingUp,
      color: 'mint',
      action: 'progress',
      subtitle: 'Keep building healthy habits',
    },
    {
      title: 'Daily Wellness',
      value: 'Stay Hydrated!',
      icon: Droplets,
      color: 'amber',
      action: 'diet-plans',
      subtitle: 'Small steps matter',
    },
  ];

  return (
    <div className="dashboard-page">

      {/* Welcome Section */}
      <section className="welcome-banner">
        <div className="welcome-content">
          <span className="welcome-tag">
            <Sparkles size={14} />
            YOUR PERSONAL HEALTH SPACE
          </span>

          <h2>
            Welcome Back, {patient?.name || 'there'}!
          </h2>

          <p>
            Every little step towards understanding your health
            makes a difference. Let's take care of you today.
          </p>

          <div className="welcome-actions">
            <button
              type="button"
              className="btn-primary"
              onClick={() => onNavigate('track-cycle')}
            >
              <Calendar size={16} />
              Track My Cycle
              <ArrowRight size={15} />
            </button>

            <button
              type="button"
              className="btn-secondary"
              onClick={() => onNavigate('health-analysis')}
            >
              View Health Analysis
            </button>
          </div>
        </div>

        <div className="welcome-illustration-wrap">
          <WomanFloralIllustration compact />
        </div>

        <div className="welcome-decoration decoration-one" />
        <div className="welcome-decoration decoration-two" />
      </section>

      {/* Dashboard Heading */}
      <div className="dashboard-section-heading">
        <div>
          <span className="dashboard-eyebrow">YOUR OVERVIEW</span>
          <h3>Your Health at a Glance</h3>
          <p>A quick look at your wellness journey.</p>
        </div>

        <div className="dashboard-heading-icon">
          <Activity size={22} />
        </div>
      </div>

      {/* Statistics */}
      <section className="stat-grid-4">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <button
              type="button"
              key={item.title}
              className={`stat-card stat-${item.color}`}
              onClick={() => onNavigate(item.action)}
            >
              <div className="stat-card-top">
                <div className={`stat-icon ${item.color}`}>
                  <Icon size={21} />
                </div>

                <ArrowRight
                  size={17}
                  className="stat-arrow"
                />
              </div>

              <span className="stat-label">
                {item.title}
              </span>

              <strong className="stat-value">
                {item.value}
              </strong>

              <span className="stat-description">
                {item.subtitle}
              </span>
            </button>
          );
        })}
      </section>

      {/* Health Journey */}
      <section className="card dashboard-journey-card">
        <div className="journey-top">
          <div>
            <span className="dashboard-eyebrow">
              YOUR PROGRESS
            </span>

            <h3 className="card-title">
              Your Health Journey
            </h3>

            <p className="journey-subtitle">
              Track. Understand. Thrive.
            </p>
          </div>

          <div className="journey-icon">
            <TrendingUp size={21} />
          </div>
        </div>

        <div className="journey-chart-wrap">
          <HealthJourneyWaveChart
            points={HEALTH_JOURNEY_POINTS}
          />
        </div>

        <div className="journey-bottom">
          <div className="journey-note">
            <Sparkles size={16} />
            <span>
              Consistent tracking helps you understand your health patterns.
            </span>
          </div>

          <button
            type="button"
            className="btn-ghost"
            onClick={() => onNavigate('progress')}
          >
            Detailed Progress
            <ArrowRight size={15} />
          </button>
        </div>
      </section>

    </div>
  );
}
