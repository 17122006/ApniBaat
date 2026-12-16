import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ScanSearch,
  Upload,
  Image as ImageIcon,
  Download,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Stethoscope,
  ArrowRight,
  Activity,
} from 'lucide-react';
import './CystDetectionView.css';

const API_BASE = import.meta.env.VITE_CYST_API_URL || 'https://apnibaat-cyst-api.onrender.com';
const ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp'];
const MAX_FILE_BYTES = 10 * 1024 * 1024;

const SCAN_TYPE_OPTIONS = [
  'Pelvic Ultrasound',
  'Transvaginal Ultrasound',
  'Laparoscopic Frame',
  'Other Clinical Scan',
];

const CLASS_LABEL_MAP = {
  '6-1-1-1_Endo-Peritoneum': {
    title: 'Peritoneal Cyst / Lesion',
    tag: 'Endo-Peritoneum',
  },
  '6-1-1-2_Endo-Ovar': {
    title: 'Ovarian Cyst / Endometrioma',
    tag: 'Endo-Ovar',
  },
  '6-1-1-3_Endo-TIE': {
    title: 'Deep Infiltrating Lesion',
    tag: 'Endo-TIE',
  },
  '6-1-1-4_Endo-Uterus': {
    title: 'Uterine Region Indicator',
    tag: 'Endo-Uterus',
  },
};

function formatDetectionClass(rawClass) {
  if (CLASS_LABEL_MAP[rawClass]) {
    return CLASS_LABEL_MAP[rawClass];
  }
  const cleaned = String(rawClass || 'Detected Region')
    .replace(/^\d+(?:-\d+)*_/, '')
    .replace(/[-_]+/g, ' ')
    .trim();
  return {
    title: cleaned || 'Detected Region',
    tag: rawClass || 'YOLO',
  };
}

function formatBytes(bytes) {
  if (!bytes) return '0 KB';
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function CystDetectionView({
  patient,
  onNavigate,
  onShareScanWithDoctor,
  onScanComplete,
}) {
  const fileInputRef = useRef(null);
  const createdUrlsRef = useRef([]);

  const [apiStatus, setApiStatus] = useState('checking'); // 'checking' | 'online' | 'offline'
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [scanType, setScanType] = useState(SCAN_TYPE_OPTIONS[0]);
  const [isDragging, setIsDragging] = useState(false);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [result, setResult] = useState(null);
  const [viewMode, setViewMode] = useState('annotated'); // 'annotated' | 'original' | 'split'
  const [scanHistory, setScanHistory] = useState([]);

 const checkApiHealth = useCallback(async (signal) => {
  setApiStatus('checking');

  try {
    const res = await fetch(`${API_BASE}/health`, {
      method: 'GET',
      signal
    });

    if (!res.ok) {
      throw new Error('AI server is unavailable');
    }

    const data = await res.json();

    setApiStatus(data.status === 'online' ? 'online' : 'offline');

  } catch (err) {
    if (err.name !== 'AbortError') {
      setApiStatus('offline');
    }
  }
}, []);

  useEffect(() => {
    const controller = new AbortController();
    checkApiHealth(controller.signal);
    return () => controller.abort();
  }, [checkApiHealth]);

  useEffect(() => {
    return () => {
      createdUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      createdUrlsRef.current = [];
    };
  }, []);

  const validateAndSelectFile = (file) => {
    if (!file) return;
    setErrorMsg('');

    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      setErrorMsg('Please upload a JPG, JPEG, PNG, or WEBP scan image.');
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      setErrorMsg('Image exceeds the 10 MB limit. Please choose a smaller file.');
      return;
    }

    const nextUrl = URL.createObjectURL(file);
    createdUrlsRef.current.push(nextUrl);
    setSelectedFile(file);
    setPreviewUrl(nextUrl);
    setResult(null);
    setViewMode('annotated');
  };

  const handleFileInputChange = (e) => {
    const file = e.target.files?.[0];
    validateAndSelectFile(file);
    e.target.value = '';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    validateAndSelectFile(file);
  };

  const handleClear = () => {
    setSelectedFile(null);
    setPreviewUrl('');
    setResult(null);
    setErrorMsg('');
  };

  const handleRunDetection = async () => {
    if (!selectedFile) {
      setErrorMsg('Please select or drop an ultrasound/scan image first.');
      return;
    }

    setIsAnalyzing(true);
    setErrorMsg('');

    const formData = new FormData();
    formData.append('image', selectedFile);

    try {
      const response = await fetch(`${API_BASE}/predict`, {
        method: 'POST',
        body: formData,
      });

      const payload = await response.json().catch(() => ({}));

      if (!response.ok || !payload.success) {
        throw new Error(payload.error || 'Could not analyze scan. Please verify the image and retry.');
      }

      const topConfidence = payload.detections?.length
        ? Math.max(...payload.detections.map((d) => Number(d.confidence) || 0))
        : 0;

      const scanEntry = {
        id: `scan-${Date.now()}`,
        fileName: selectedFile.name,
        scanType,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        originalUrl: previewUrl,
        annotatedDataUrl: `data:image/jpeg;base64,${payload.annotated_image}`,
        detections: payload.detections || [],
        count: payload.count ?? (payload.detections?.length || 0),
        topConfidence,
      };

      setApiStatus('online');
      setResult(scanEntry);
      setViewMode('annotated');
      setScanHistory((prev) => [scanEntry, ...prev].slice(0, 6));

      if (typeof onScanComplete === 'function') {
        onScanComplete(scanEntry);
      }
    } catch (err) {
      const isNetworkError =
        err instanceof TypeError || /failed to fetch|network/i.test(err.message || '');
      if (isNetworkError) {
        setApiStatus('offline');
        setErrorMsg(
          'Unable to reach the Cyst Detection AI server at http://127.0.0.1:5000. Start it with "python backend/app.py" and try again.'
        );
      } else {
        setErrorMsg(err.message || 'Analysis failed. Please try another scan image.');
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDownloadAnnotated = () => {
    if (!result?.annotatedDataUrl) return;
    const link = document.createElement('a');
    link.href = result.annotatedDataUrl;
    const baseName = result.fileName.replace(/\.[^.]+$/, '');
    link.download = `${baseName}_cyst_detection.jpg`;
    link.click();
  };

  const handleShareWithDoctor = () => {
    if (!result) return;
    const summaryClasses =
      result.detections.length > 0
        ? result.detections
            .map((d) => `${formatDetectionClass(d.class).title} (${d.confidence}%)`)
            .join(', ')
        : 'No cyst or lesion regions detected';

    if (typeof onShareScanWithDoctor === 'function') {
      onShareScanWithDoctor({
        fileName: result.fileName,
        notes: `${result.scanType} AI Cyst Detection summary: ${result.count} region(s) flagged — ${summaryClasses}.`,
        count: result.count,
      });
    }
    onNavigate('consult-doctor');
  };

  const statusLabel =
    apiStatus === 'online'
      ? 'AI Model Ready'
      : apiStatus === 'offline'
        ? 'AI Server Offline'
        : 'Checking AI Server...';

  return (
    <>
      <div className="page-header">
        <div className="page-title-wrap">
          <div className="page-icon-circle">
            <ScanSearch size={20} />
          </div>
          <div>
            <h2 className="page-title">Cyst Detection</h2>
            <p className="page-subtitle">
              AI-assisted ovarian &amp; pelvic scan screening for {patient.name}
            </p>
          </div>
        </div>

        <div className="cyst-header-actions">
          <div className={`cyst-status-pill ${apiStatus}`}>
            <span className="cyst-status-dot" />
            <span>{statusLabel}</span>
            <button
              type="button"
              className="cyst-status-refresh"
              aria-label="Recheck AI server status"
              title="Recheck AI server status"
              onClick={() => checkApiHealth()}
            >
              <RefreshCw size={13} />
            </button>
          </div>

          <button
            type="button"
            className="btn-secondary"
            onClick={() => onNavigate('health-analysis')}
          >
            Health Analysis
          </button>
        </div>
      </div>

      <div className="cyst-workspace-grid">
        {/* Left Card: Upload & Controls */}
        <section className="card cyst-upload-card" aria-label="Upload medical scan">
          <h3 className="card-title" style={{ marginBottom: 0 }}>
            Upload Scan Image
          </h3>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="cyst-scan-type">
              Scan Type
            </label>
            <select
              id="cyst-scan-type"
              className="form-select"
              value={scanType}
              onChange={(e) => setScanType(e.target.value)}
            >
              {SCAN_TYPE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div
            role="button"
            tabIndex={0}
            className={`cyst-dropzone ${isDragging ? 'dragging' : ''}`}
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
          >
            <div className="cyst-dropzone-icon">
              <Upload size={24} />
            </div>
            <p className="cyst-dropzone-title">
              {selectedFile ? 'Replace Scan Image' : 'Drop scan image here or click to browse'}
            </p>
            <p className="cyst-dropzone-hint">
              Supports JPG, JPEG, PNG, or WEBP up to 10 MB
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.webp"
              style={{ display: 'none' }}
              onChange={handleFileInputChange}
            />
          </div>

          {previewUrl && selectedFile && (
            <>
              <div className="cyst-preview-frame">
                <img
                  src={previewUrl}
                  alt={`Preview of ${selectedFile.name}`}
                  className="cyst-preview-img"
                />
              </div>

              <div className="cyst-file-meta">
                <div className="cyst-file-info">
                  <div className="cyst-file-name">{selectedFile.name}</div>
                  <div className="cyst-file-size">
                    {formatBytes(selectedFile.size)} • {scanType}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={handleClear}
                  disabled={isAnalyzing}
                >
                  <Trash2 size={15} /> Remove
                </button>
              </div>
            </>
          )}

          {errorMsg && (
            <div className="cyst-error-box" role="alert">
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="cyst-upload-actions">
            <button
              type="button"
              className="btn-primary"
              onClick={handleRunDetection}
              disabled={!selectedFile || isAnalyzing}
              style={!selectedFile || isAnalyzing ? { opacity: 0.7, cursor: 'not-allowed' } : undefined}
            >
              <ScanSearch size={17} />
              {isAnalyzing ? 'Analyzing Scan...' : 'Run Cyst Detection'}
            </button>

            {selectedFile && (
              <button
                type="button"
                className="btn-secondary"
                onClick={handleClear}
                disabled={isAnalyzing}
              >
                Reset
              </button>
            )}
          </div>

          <div className="cyst-privacy-note">
            <ShieldCheck size={16} style={{ color: 'var(--purple-main)', flexShrink: 0 }} />
            <span>
              Uploaded images are analyzed by your local detection API and removed immediately after prediction.
            </span>
          </div>
        </section>

        {/* Right Card: Analysis & Annotated Result */}
        <section className="card cyst-result-card" aria-label="Detection results">
          <div className="cyst-result-header">
            <h3 className="card-title" style={{ marginBottom: 0 }}>
              Detection Results
            </h3>

            {result && (
              <span className={`status-badge ${result.count > 0 ? 'attention' : 'low'}`}>
                {result.count > 0 ? (
                  <>
                    <AlertCircle size={14} />
                    {result.count} Region{result.count > 1 ? 's' : ''} Flagged
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={14} />
                    No Regions Flagged
                  </>
                )}
              </span>
            )}
          </div>

          {isAnalyzing && (
            <div className="cyst-loading-box">
              <div className="cyst-spinner" />
              <p className="cyst-empty-title">Running AI Cyst Detection...</p>
              <p className="cyst-empty-desc">
                Evaluating pelvic structures and generating annotated confidence overlays.
              </p>
            </div>
          )}

          {!isAnalyzing && !result && (
            <div className="cyst-empty-state">
              <div className="cyst-empty-badge">
                <ImageIcon size={28} />
              </div>
              <div>
                <p className="cyst-empty-title">Ready for Scan Analysis</p>
                <p className="cyst-empty-desc" style={{ marginTop: 6 }}>
                  Upload an ultrasound or clinical image on the left and click{' '}
                  <strong>Run Cyst Detection</strong> to view highlighted regions and confidence scores.
                </p>
              </div>

              <div className="cyst-steps-row">
                <div className="cyst-step-chip">
                  <span className="cyst-step-num">1</span>
                  <div className="cyst-step-label">Upload Scan</div>
                  <div className="cyst-step-sub">JPG, PNG, or WEBP image</div>
                </div>
                <div className="cyst-step-chip">
                  <span className="cyst-step-num">2</span>
                  <div className="cyst-step-label">YOLO Screening</div>
                  <div className="cyst-step-sub">Detects &amp; boxes lesion zones</div>
                </div>
                <div className="cyst-step-chip">
                  <span className="cyst-step-num">3</span>
                  <div className="cyst-step-label">Doctor Review</div>
                  <div className="cyst-step-sub">Share summary with Dr. Mehta</div>
                </div>
              </div>
            </div>
          )}

          {!isAnalyzing && result && (
            <>
              <div className="cyst-result-header">
                <div className="pill-tabs" role="tablist" aria-label="Scan view mode">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={viewMode === 'annotated'}
                    className={`pill-tab ${viewMode === 'annotated' ? 'active' : ''}`}
                    onClick={() => setViewMode('annotated')}
                  >
                    Annotated
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={viewMode === 'original'}
                    className={`pill-tab ${viewMode === 'original' ? 'active' : ''}`}
                    onClick={() => setViewMode('original')}
                  >
                    Original
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={viewMode === 'split'}
                    className={`pill-tab ${viewMode === 'split' ? 'active' : ''}`}
                    onClick={() => setViewMode('split')}
                  >
                    Side-by-Side
                  </button>
                </div>

                <button
                  type="button"
                  className="btn-secondary"
                  style={{ padding: '7px 13px', fontSize: '0.84rem' }}
                  onClick={handleDownloadAnnotated}
                >
                  <Download size={14} /> Download Annotated
                </button>
              </div>

              <div className={`cyst-viewer-grid ${viewMode === 'split' ? 'split' : ''}`}>
                {(viewMode === 'original' || viewMode === 'split') && (
                  <div className="cyst-image-panel">
                    <div className="cyst-image-panel-label">Original Scan</div>
                    <img src={result.originalUrl} alt="Original uploaded scan" />
                  </div>
                )}

                {(viewMode === 'annotated' || viewMode === 'split') && (
                  <div className="cyst-image-panel">
                    <div className="cyst-image-panel-label">AI Annotated Output</div>
                    <img src={result.annotatedDataUrl} alt="AI cyst detection annotated output" />
                  </div>
                )}
              </div>

              <div className="cyst-metrics-row">
                <div className="cyst-metric-box">
                  <div className="cyst-metric-label">Detected Regions</div>
                  <div className="cyst-metric-value">{result.count}</div>
                </div>
                <div className="cyst-metric-box">
                  <div className="cyst-metric-label">Highest Confidence</div>
                  <div className="cyst-metric-value">
                    {result.count > 0 ? `${result.topConfidence}%` : '—'}
                  </div>
                </div>
                <div className="cyst-metric-box">
                  <div className="cyst-metric-label">Screening Status</div>
                  <div className="cyst-metric-value" style={{ fontSize: '0.98rem' }}>
                    {result.count > 0 ? 'Doctor Review Advised' : 'No Findings'}
                  </div>
                </div>
              </div>

              {result.detections.length > 0 ? (
                <div className="cyst-findings-list">
                  {result.detections.map((det, idx) => {
                    const formatted = formatDetectionClass(det.class);
                    const pct = Math.max(0, Math.min(100, Number(det.confidence) || 0));
                    return (
                      <div key={`${det.class}-${idx}`} className="cyst-finding-item">
                        <div className="cyst-finding-top">
                          <div>
                            <span className="cyst-finding-name">{formatted.title}</span>
                            <span className="cyst-finding-tag">{formatted.tag}</span>
                          </div>
                          <span className="cyst-confidence-val">{pct}% confidence</span>
                        </div>
                        <div className="cyst-confidence-track">
                          <div
                            className="cyst-confidence-fill"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="cyst-privacy-note" style={{ background: 'var(--bg-mint-soft)' }}>
                  <CheckCircle2 size={17} style={{ color: 'var(--success)', flexShrink: 0 }} />
                  <span>
                    No suspicious cyst or endometriotic regions exceeded the detection threshold in this scan.
                  </span>
                </div>
              )}

              <div className="cyst-result-actions">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={handleShareWithDoctor}
                >
                  <Stethoscope size={16} /> Share Scan Summary with Dr. Mehta
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => onNavigate('health-report')}
                >
                  Open Health Report <ArrowRight size={15} />
                </button>
              </div>
            </>
          )}
        </section>
      </div>

      {scanHistory.length > 0 && (
        <section className="card" aria-label="Session scan history">
          <div className="page-title-wrap" style={{ marginBottom: 14 }}>
            <Activity size={18} style={{ color: 'var(--purple-main)' }} />
            <h3 className="card-title" style={{ marginBottom: 0 }}>
              Recent Scans This Session
            </h3>
          </div>
          <div className="cyst-history-list">
            {scanHistory.map((item) => (
              <button
                key={item.id}
                type="button"
                className="cyst-history-card"
                onClick={() => setResult(item)}
              >
                <img
                  src={item.annotatedDataUrl}
                  alt={item.fileName}
                  className="cyst-history-thumb"
                />
                <div className="cyst-history-meta">
                  <div className="cyst-history-file">{item.fileName}</div>
                  <div className="cyst-history-sub">
                    {item.count} finding{item.count === 1 ? '' : 's'} • {item.timestamp}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      <div className="info-banner">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <AlertCircle size={19} />
          <span>
            AI cyst detection is a preliminary screening aid and does not replace a certified radiologist or gynecologist evaluation.
          </span>
        </div>
        <button
          type="button"
          className="btn-primary"
          style={{ padding: '8px 16px', fontSize: '0.86rem' }}
          onClick={() => onNavigate('consult-doctor')}
        >
          Consult Dr. Mehta
        </button>
      </div>
    </>
  );
}
