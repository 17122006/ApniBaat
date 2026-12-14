import React from 'react';
import { Search, FileText, CheckCircle2, ArrowRight, Info, ScanSearch } from 'lucide-react';
import { DonutRiskGauge } from '../Charts';
import './HealthAnalysisView.css';

export default function HealthAnalysisView({ assessment, patient, onNavigate }) {
  return (
    <>
      <div className="page-header">
        <div className="page-title-wrap">
          <div className="page-icon-circle">
            <Search size={20} />
          </div>
          <div>
            <h2 className="page-title">Health Analysis Result</h2>
            <p className="page-subtitle">
              Preliminary symptom screening for {patient.name} ({patient.cycleLength}-day cycle)
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => onNavigate('cyst-detection')}
          >
            <ScanSearch size={16} /> Cyst Detection
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => onNavigate('health-report')}
          >
            <FileText size={16} /> Open Full Report
          </button>
        </div>
      </div>

      <div className="grid-2">
        <div className="card analysis-gauge-card">
          <DonutRiskGauge percentage={assessment.probability} />
        </div>

        <div className="card analysis-insights-card">
          <h3 className="card-title" style={{ fontSize: '1.15rem' }}>Insights:</h3>
          <ul className="check-list" style={{ marginBottom: 20 }}>
            {assessment.insights.map((insight) => (
              <li key={insight} className="check-list-item">
                <CheckCircle2 size={20} className="check-icon-pink" />
                <span>{insight}</span>
              </li>
            ))}
          </ul>

          <div className="analysis-insights-footer">
            <p className="analysis-symptoms-note">
              Active tracked symptoms:{' '}
              <strong>{patient.symptoms.length > 0 ? patient.symptoms.join(', ') : 'None logged'}</strong>
            </p>
            <button
              type="button"
              className="btn-primary"
              onClick={() => onNavigate('diet-plans')}
            >
              Explore Recommended Diet Plan <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </div>

      <div className="info-banner">
        <div className="analysis-disclaimer-row">
          <Info size={20} />
          <span>This is a preliminary result. Please consult a doctor for proper diagnosis.</span>
        </div>
        <button
          type="button"
          className="btn-primary"
          style={{ padding: '8px 16px', fontSize: '0.86rem' }}
          onClick={() => onNavigate('consult-doctor')}
        >
          Consult a Doctor
        </button>
      </div>
    </>
  );
}
