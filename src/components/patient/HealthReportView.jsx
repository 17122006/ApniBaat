import React from 'react';
import { FileText, Download } from 'lucide-react';
import { ProgressLineChart } from '../Charts';
import { MONTHLY_PROGRESS_DATA } from '../../data/mockData';
import './HealthReportView.css';

export default function HealthReportView({ patient, assessment, onDownloadPdf }) {
  const handlePrintPdf = () => {
    onDownloadPdf();
    setTimeout(() => {
      window.print();
    }, 150);
  };

  return (
    <>
      <div className="page-header">
        <div className="page-title-wrap">
          <div className="page-icon-circle">
            <FileText size={20} />
          </div>
          <div>
            <h2 className="page-title">Your Health Report</h2>
            <p className="page-subtitle">Comprehensive personal wellness &amp; risk overview</p>
          </div>
        </div>
        <button type="button" className="btn-primary no-print" onClick={handlePrintPdf}>
          <Download size={16} /> Download PDF
        </button>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3 className="card-title">Personal Details</h3>
          <div className="detail-table">
            <div className="detail-row">
              <span className="detail-key">Name</span>
              <span className="detail-val">{patient.name}</span>
            </div>
            <div className="detail-row">
              <span className="detail-key">Age</span>
              <span className="detail-val">{patient.age}</span>
            </div>
            <div className="detail-row">
              <span className="detail-key">Cycle Length</span>
              <span className="detail-val">{patient.cycleLength} days</span>
            </div>
            <div className="detail-row">
              <span className="detail-key">Last Period</span>
              <span className="detail-val">{patient.lastPeriodDate}</span>
            </div>
          </div>
        </div>

        <div className="card report-summary-card">
          <h3 className="card-title">Summary</h3>
          <div className="detail-table">
            <div className="detail-row">
              <span className="detail-key">PCOS Risk</span>
              <span className={`status-badge ${assessment.pcosRisk === 'Low' ? 'low' : 'moderate'}`}>
                {assessment.pcosRisk}
              </span>
            </div>
            <div className="detail-row">
              <span className="detail-key">Cyst Risk</span>
              <span className={`status-badge ${assessment.cystRisk === 'Low' ? 'low' : 'moderate'}`}>
                {assessment.cystRisk}
              </span>
            </div>
            <div className="detail-row">
              <span className="detail-key">Health Status</span>
              <span className={`status-badge ${assessment.healthStatus === 'Good' ? 'good' : 'attention'}`}>
                {assessment.healthStatus}
              </span>
            </div>
            <div className="detail-row">
              <span className="detail-key">Endometriosis Screening</span>
              <span className="detail-val">{assessment.probability}%</span>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="card-title">Progress Overview</h3>
        <ProgressLineChart data={MONTHLY_PROGRESS_DATA} />
      </div>
    </>
  );
}
