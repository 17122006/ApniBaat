import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileText,
  Printer,
  X,
} from 'lucide-react';
import {
  buildMenstrualCSV,
  buildMenstrualSummaryText,
  getTodayISO,
} from '../../../utils/cycleTracker';

export default function PeriodSummaryModal({
  isOpen,
  onClose,
  patientName,
  analysis,
  dailyLogs,
}) {
  const [copied, setCopied] = useState(false);

  const summaryText = useMemo(
    () => buildMenstrualSummaryText(analysis, patientName || 'Patient'),
    [analysis, patientName]
  );

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback for non-HTTPS contexts
      const textarea = document.createElement('textarea');
      textarea.value = summaryText;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  const handleDownloadCSV = () => {
    const csv = buildMenstrualCSV(analysis, dailyLogs);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `menstrual_log_${getTodayISO()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    const printWin = window.open('', '_blank', 'width=720,height=640');
    if (!printWin) return;
    printWin.document.write(`
      <html>
        <head>
          <title>Menstrual Log Summary</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; padding: 32px; color: #2d1f3d; }
            pre { white-space: pre-wrap; font-family: inherit; font-size: 14px; line-height: 1.65; background: #faf6fe; border: 1px solid #eadff6; padding: 20px; border-radius: 12px; }
          </style>
        </head>
        <body>
          <pre>${summaryText.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>
        </body>
      </html>
    `);
    printWin.document.close();
    printWin.focus();
    printWin.print();
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Export Menstrual Summary">
      <div className="modal-card mp-export-modal">
        <div className="mp-export-header">
          <div className="mp-export-title-wrap">
            <div className="mp-insight-icon rose">
              <FileText size={18} />
            </div>
            <div>
              <h3>Doctor-Ready Menstrual Summary</h3>
              <p>Copy, print, or download your period & symptom history</p>
            </div>
          </div>

          <button
            type="button"
            className="mp-toast-close"
            aria-label="Close modal"
            onClick={onClose}
          >
            <X size={16} />
          </button>
        </div>

        <pre className="mp-export-preview">{summaryText}</pre>

        <div className="mp-export-actions">
          <button type="button" className="btn-secondary" onClick={handleCopy}>
            {copied ? <Check size={15} /> : <Copy size={15} />}
            {copied ? 'Copied!' : 'Copy Text'}
          </button>

          <button type="button" className="btn-secondary" onClick={handlePrint}>
            <Printer size={15} /> Print Summary
          </button>

          <button type="button" className="btn-primary" onClick={handleDownloadCSV}>
            <Download size={15} /> Download CSV
          </button>
        </div>
      </div>
    </div>
  );
}
