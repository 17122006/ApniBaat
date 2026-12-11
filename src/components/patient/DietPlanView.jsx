import React from 'react';
import { Utensils } from 'lucide-react';
import { HealthyBowlIllustration } from '../Illustrations';
import { WEEKLY_DIET_PLANS } from '../../data/mockData';
import './DietPlanView.css';

export default function DietPlanView({ currentWeek, onSelectWeek, onUpdateNextWeek }) {
  const plan = WEEKLY_DIET_PLANS[currentWeek] || WEEKLY_DIET_PLANS[1];

  return (
    <>
      <div className="page-header">
        <div className="page-title-wrap">
          <div className="page-icon-circle">
            <Utensils size={20} />
          </div>
          <div>
            <h2 className="page-title">Your Weekly Diet Plan</h2>
            <p className="page-subtitle">{plan.title}</p>
          </div>
        </div>
      </div>

      <div className="grid-2-media">
        <div className="diet-visual-card">
          <HealthyBowlIllustration />
          <p className="diet-focus-tip">{plan.focusTip}</p>
          <div className="diet-caption-pill">Eat Healthy, Feel Healthy ♡</div>
        </div>

        <div className="card diet-plan-card">
          <div>
            <div className="pill-tabs diet-week-tabs">
              {[1, 2, 3, 4].map((wk) => (
                <button
                  key={wk}
                  type="button"
                  className={`pill-tab ${currentWeek === wk ? 'active' : ''}`}
                  style={{ flex: 1 }}
                  onClick={() => onSelectWeek(wk)}
                >
                  Week {wk}
                </button>
              ))}
            </div>

            <div className="diet-rows-list">
              <div className="diet-row">
                <span className="diet-row-icon">🌞</span>
                <div>
                  <strong>Breakfast:</strong> {plan.breakfast}
                </div>
              </div>
              <div className="diet-row">
                <span className="diet-row-icon">🥗</span>
                <div>
                  <strong>Lunch:</strong> {plan.lunch}
                </div>
              </div>
              <div className="diet-row">
                <span className="diet-row-icon">🌙</span>
                <div>
                  <strong>Dinner:</strong> {plan.dinner}
                </div>
              </div>
              <div className="diet-row avoid">
                <span className="diet-row-icon">🚫</span>
                <div>
                  <strong>Avoid:</strong> {plan.avoid}
                </div>
              </div>
              <div className="diet-row exercise">
                <span className="diet-row-icon">🏃‍♀️</span>
                <div>
                  <strong>Exercise:</strong> {plan.exercise}
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            className="btn-primary"
            style={{ width: '100%' }}
            onClick={onUpdateNextWeek}
          >
            Update Next Week
          </button>
        </div>
      </div>
    </>
  );
}
