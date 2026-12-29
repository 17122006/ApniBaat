import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  Clock,
  ExternalLink,
  Globe,
  Info,
  Loader2,
  LocateFixed,
  MapPin,
  MessageSquare,
  Navigation,
  Phone,
  RefreshCw,
  Send,
  ShieldCheck,
  Star,
  Stethoscope,
  Trash2,
  Upload,
  Video,
} from 'lucide-react';
import { DoctorConsultIllustration } from '../Illustrations';
import ConnectConsultModal from './consultDoctor/ConnectConsultModal';
import {
  SAMPLE_GYNECOLOGISTS,
  loadBookings,
  saveBookings,
} from '../../data/gynecologistsData';
import {
  buildGoogleMapsSearchUrl,
  detectExactLocation,
  fetchRealNearbyGynecologists,
  formatDistance,
  reverseGeocodeExact,
} from '../../utils/nearbyGynecologists';
import './ConsultDoctorView.css';

const MODE_BADGES = {
  video: { label: 'Video', icon: Video },
  audio: { label: 'Voice', icon: Phone },
  chat: { label: 'Chat', icon: MessageSquare },
};

export default function ConsultDoctorView({ patient, messages, onSendReport, onSendMessage }) {
  const userKey = patient?.email || patient?.name || 'guest';
  const primaryDoctor = SAMPLE_GYNECOLOGISTS[0]; // Dr. Mehta (ApniBaat primary online specialist)

  // Live exact location & real nearby gynecologists state
  const [locState, setLocState] = useState('detecting'); // 'detecting' | 'loading-places' | 'ready' | 'error'
  const [exactLocation, setExactLocation] = useState(null); // { lat, lng, accuracy, label }
  const [locError, setLocError] = useState('');
  const [nearbyDoctors, setNearbyDoctors] = useState([]);
  const [dataSource, setDataSource] = useState(''); // 'google' | 'osm' | 'none'
  const [sourceWarning, setSourceWarning] = useState('');
  const [needsGoogleKey, setNeedsGoogleKey] = useState(false);

  // Online ApniBaat consult state
  const [bookingDoctor, setBookingDoctor] = useState(null);
  const [bookingMode, setBookingMode] = useState('video');
  const [bookings, setBookings] = useState(() => loadBookings(userKey));
  const [banner, setBanner] = useState('');

  const [selectedFileName, setSelectedFileName] = useState('');
  const [note, setNote] = useState('');
  const [chatReply, setChatReply] = useState('');

  const chatSectionRef = useRef(null);

  useEffect(() => {
    setBookings(loadBookings(userKey));
  }, [userKey]);

  const showBanner = (text) => {
    setBanner(text);
    setTimeout(() => {
      setBanner((prev) => (prev === text ? '' : prev));
    }, 4500);
  };

  // Detect exact GPS location automatically and fetch real nearby gynecologists
  const runExactLocationSearch = useCallback(async () => {
    setLocState('detecting');
    setLocError('');
    setSourceWarning('');

    try {
      const coords = await detectExactLocation();
      const label = await reverseGeocodeExact(coords.lat, coords.lng);

      setExactLocation({
        lat: coords.lat,
        lng: coords.lng,
        accuracy: coords.accuracy,
        label,
      });

      setLocState('loading-places');
      const result = await fetchRealNearbyGynecologists(coords.lat, coords.lng);

      setNearbyDoctors(result.doctors);
      setDataSource(result.source);
      setSourceWarning(result.warning || '');
      setNeedsGoogleKey(Boolean(result.needsGoogleKey));
      setLocState('ready');
    } catch (error) {
      setLocError(error.message || 'Could not detect your exact location.');
      setLocState('error');
    }
  }, []);

  useEffect(() => {
    runExactLocationSearch();
  }, [runExactLocationSearch]);

  const googleMapsSearchUrl = useMemo(() => {
    if (exactLocation) {
      return buildGoogleMapsSearchUrl(exactLocation.lat, exactLocation.lng, 'gynecologist');
    }
    return buildGoogleMapsSearchUrl(null, null, 'gynecologist');
  }, [exactLocation]);

  const handleOpenBooking = (mode = 'video') => {
    setBookingMode(mode);
    setBookingDoctor(primaryDoctor);
  };

  const handleConfirmBooking = (newBooking) => {
    const next = [newBooking, ...bookings];
    setBookings(next);
    saveBookings(userKey, next);
    setBookingDoctor(null);
    showBanner(
      `Online ${newBooking.mode} consult requested with ${newBooking.doctorName} (${newBooking.slot}).`
    );
  };

  const handleCancelBooking = (bookingId) => {
    const next = bookings.filter((b) => b.id !== bookingId);
    setBookings(next);
    saveBookings(userKey, next);
    showBanner('Online consultation removed.');
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) setSelectedFileName(file.name);
  };

  const handleAttachCurrentReport = () => {
    setSelectedFileName(`${patient.name}_ApniBaat_Report_Oct2026.pdf`);
  };

  const handleSubmitReport = (e) => {
    e.preventDefault();
    const finalFile = selectedFileName || `${patient.name}_ApniBaat_Report_Oct2026.pdf`;
    onSendReport({
      fileName: finalFile,
      doctorName: primaryDoctor.name,
      notes:
        note.trim() ||
        'Requesting online review of my menstrual and symptom screening report.',
    });
    setNote('');
  };

  const handleSendChat = (e) => {
    e.preventDefault();
    if (!chatReply.trim()) return;
    onSendMessage({
      sender: patient.name,
      recipient: primaryDoctor.name,
      text: chatReply.trim(),
    });
    setChatReply('');
  };

  const isBusy = locState === 'detecting' || locState === 'loading-places';

  return (
    <div className="cd-page">
      {/* Page Header */}
      <div className="page-header">
        <div className="page-title-wrap">
          <div className="page-icon-circle">
            <Stethoscope size={20} />
          </div>
          <div>
            <h2 className="page-title">Consult a Gynecologist</h2>
            <p className="page-subtitle">
              Real gynecologists detected near your exact location, plus instant online consultation
            </p>
          </div>
        </div>

        <a
          href={googleMapsSearchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-secondary cd-maps-link"
        >
          <MapPin size={15} /> Open in Google Maps <ExternalLink size={13} />
        </a>
      </div>

      {banner && (
        <div className="cd-status-banner" role="status">
          <CheckCircle2 size={16} />
          <span>{banner}</span>
        </div>
      )}

      {/* Exact Location Live Bar */}
      <section className="card cd-live-loc-hero" aria-label="Exact location detection">
        <div className="cd-live-loc-main">
          <div className={`cd-gps-pulse ${locState === 'ready' ? 'active' : locState === 'error' ? 'error' : ''}`}>
            {isBusy ? <Loader2 size={20} className="cd-spin" /> : <LocateFixed size={20} />}
          </div>

          <div className="cd-live-loc-info">
            <span className="cd-hero-kicker">
              {locState === 'detecting'
                ? 'Detecting exact GPS location…'
                : locState === 'loading-places'
                ? 'Finding real gynecologists nearby…'
                : locState === 'ready'
                ? 'Exact Location Tracked'
                : 'Location Required'}
            </span>

            <h3>
              {exactLocation
                ? exactLocation.label
                : locState === 'error'
                ? 'Please allow location access to find nearby gynecologists'
                : 'Tracking your exact location…'}
            </h3>

            <p className="cd-live-loc-meta">
              {exactLocation ? (
                <>
                  Coordinates: {exactLocation.lat.toFixed(5)}, {exactLocation.lng.toFixed(5)}
                  {exactLocation.accuracy ? ` • Accurate to ~${exactLocation.accuracy} m` : ''}
                  {dataSource === 'google' && ' • Source: Google Maps Places'}
                  {dataSource === 'osm' && ' • Source: OpenStreetMap Live'}
                </>
              ) : locState === 'error' ? (
                locError
              ) : (
                'Automatically finding the closest gynecologists and women’s clinics — no map or radius selection needed.'
              )}
            </p>
          </div>
        </div>

        <div className="cd-live-loc-actions">
          <button
            type="button"
            className="btn-primary"
            onClick={runExactLocationSearch}
            disabled={isBusy}
          >
            {isBusy ? <Loader2 size={15} className="cd-spin" /> : <RefreshCw size={15} />}
            {locState === 'error' ? 'Allow & Retry Location' : 'Refresh Location'}
          </button>

          <button
            type="button"
            className="btn-secondary"
            onClick={() => chatSectionRef.current?.scrollIntoView({ behavior: 'smooth' })}
          >
            <MessageSquare size={15} /> Talk Online Now
          </button>
        </div>
      </section>

      {/* Real Nearby Gynecologists List */}
      <section className="card cd-directory-card" aria-label="Real nearby gynecologists">
        <div className="cd-section-head">
          <div>
            <h3 className="card-title" style={{ marginBottom: 2 }}>
              Real Gynecologists Near Your Location
            </h3>
            <p className="cd-section-sub">
              {exactLocation
                ? `Automatically sorted closest to ${exactLocation.label}`
                : 'Allow location access above to load gynecologists near you'}
            </p>
          </div>

          {dataSource === 'google' && (
            <span className="status-badge good">
              <CheckCircle2 size={13} /> Google Maps Live
            </span>
          )}
          {dataSource === 'osm' && (
            <span className="status-badge moderate">
              <Info size={13} /> OpenStreetMap Live
            </span>
          )}
        </div>

        {needsGoogleKey && (
          <div className="cd-key-note">
            <Info size={15} />
            <span>
              To fetch directly from <strong>Google Maps Places</strong> (with ratings, reviews,
              open status &amp; phone numbers), add <code>VITE_GOOGLE_MAPS_API_KEY</code> to your{' '}
              <code>.env</code> file (enable <em>Maps JavaScript API</em> &amp;{' '}
              <em>Places API</em>).
              {dataSource === 'osm' &&
                ' Currently showing real nearby clinics from OpenStreetMap as an automatic fallback.'}
            </span>
          </div>
        )}

        {sourceWarning && (
          <div className="cd-warn-note">
            <AlertCircle size={15} />
            <span>{sourceWarning}</span>
          </div>
        )}

        {isBusy ? (
          <div className="cd-loading-grid">
            {[1, 2, 3].map((i) => (
              <div key={i} className="cd-skeleton-card" />
            ))}
          </div>
        ) : locState === 'error' ? (
          <div className="cd-empty-results">
            <LocateFixed size={26} color="#9664bd" />
            <p>{locError}</p>
            <div className="cd-empty-btns">
              <button type="button" className="btn-primary" onClick={runExactLocationSearch}>
                <RefreshCw size={15} /> Try Detecting Again
              </button>
              <a
                href={googleMapsSearchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary cd-maps-link"
              >
                Search on Google Maps <ExternalLink size={13} />
              </a>
            </div>
          </div>
        ) : nearbyDoctors.length === 0 ? (
          <div className="cd-empty-results">
            <MapPin size={26} color="#9664bd" />
            <p>
              No matching gynecologists were returned directly from the live feed for this exact
              spot. Open Google Maps below to view every real clinic around you immediately.
            </p>
            <a
              href={googleMapsSearchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary cd-maps-link"
            >
              View Real Gynecologists on Google Maps <ExternalLink size={14} />
            </a>
          </div>
        ) : (
          <div className="cd-doc-grid">
            {nearbyDoctors.map((doc) => (
              <article key={doc.id} className="cd-real-card">
                <div className="cd-real-card-top">
                  <div className="cd-real-badge-icon">
                    <Stethoscope size={18} />
                  </div>
                  <div className="cd-doc-head-info">
                    <h4>{doc.name}</h4>
                    <p className="cd-doc-qual">{doc.specialty}</p>
                  </div>
                  {doc.distanceKm !== null && (
                    <span className="cd-dist-pill">{formatDistance(doc.distanceKm)}</span>
                  )}
                </div>

                <div className="cd-doc-meta-list">
                  <span>
                    <MapPin size={13} /> {doc.address}
                  </span>

                  {(doc.rating !== null || doc.isOpen !== null) && (
                    <div className="cd-real-rating-row">
                      {doc.rating !== null && (
                        <span className="cd-rating-pill">
                          <Star size={12} fill="#d97706" color="#d97706" /> {doc.rating}
                          {doc.reviewCount > 0 && ` (${doc.reviewCount})`}
                        </span>
                      )}
                      {doc.isOpen !== null && (
                        <span className={`cd-open-pill ${doc.isOpen ? 'open' : 'closed'}`}>
                          {doc.isOpen ? 'Open now' : 'Closed now'}
                        </span>
                      )}
                    </div>
                  )}

                  {doc.openingHours && (
                    <span>
                      <Clock size={13} /> {doc.openingHours}
                    </span>
                  )}

                  {doc.phone && (
                    <span>
                      <Phone size={13} /> {doc.phone}
                    </span>
                  )}
                </div>

                <div className="cd-real-actions">
                  {doc.phone && (
                    <a href={`tel:${doc.phone}`} className="btn-secondary cd-doc-btn cd-link-btn">
                      <Phone size={14} /> Call
                    </a>
                  )}
                  {doc.website && (
                    <a
                      href={doc.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-secondary cd-doc-btn cd-link-btn"
                    >
                      <Globe size={14} /> Website
                    </a>
                  )}
                  <a
                    href={doc.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary cd-doc-btn cd-link-btn"
                  >
                    <Navigation size={14} /> Google Maps
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Upcoming Online Consultations */}
      {bookings.length > 0 && (
        <section className="card cd-upcoming-card" aria-label="Upcoming online consultations">
          <div className="cd-section-head">
            <div>
              <h3 className="card-title" style={{ marginBottom: 2 }}>
                Your Online Consultations
              </h3>
              <p className="cd-section-sub">Talk from home — no clinic visit needed</p>
            </div>
            <span className="status-badge good">{bookings.length} scheduled</span>
          </div>

          <div className="cd-bookings-grid">
            {bookings.map((item) => {
              const modeCfg = MODE_BADGES[item.mode] || MODE_BADGES.video;
              const ModeIcon = modeCfg.icon;
              return (
                <div key={item.id} className="cd-booking-tile">
                  <div className="cd-booking-top">
                    <div>
                      <strong>{item.doctorName}</strong>
                      <span className="cd-booking-meta">
                        <CalendarClock size={12} /> {item.slot} • <ModeIcon size={12} />{' '}
                        {modeCfg.label}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="cd-icon-del"
                      aria-label={`Cancel consultation with ${item.doctorName}`}
                      onClick={() => handleCancelBooking(item.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <p className="cd-booking-concern">{item.concern}</p>
                  {item.shareSummary && (
                    <div className="cd-booking-foot">
                      <span>Online consult</span>
                      <span className="cd-summary-tag">Summary attached</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ApniBaat Online Consultation (No Clinic Visit Needed) */}
      <div className="grid-2-weighted" ref={chatSectionRef}>
        <form className="card" onSubmit={handleSubmitReport}>
          <div className="cd-active-doc-bar">
            <ShieldCheck size={13} />
            <span>Skip the clinic wait • Share directly with</span>
            <strong>{primaryDoctor.name}</strong>
          </div>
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
            <label className="form-label" htmlFor="consult-note">
              Message for {primaryDoctor.name} (Optional)
            </label>
            <textarea
              id="consult-note"
              rows={3}
              className="form-textarea"
              placeholder="Share your questions or symptoms to review online..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          <button type="submit" className="btn-primary" style={{ width: '100%' }}>
            <Send size={16} /> Send Report Online
          </button>
        </form>

        <div className="card consult-doctor-card">
          <DoctorConsultIllustration />
          <p className="consult-doctor-caption">
            <strong>{primaryDoctor.name}</strong> • {primaryDoctor.specialty} • Replies{' '}
            {primaryDoctor.responseTime.toLowerCase()}
          </p>
          <span className="cd-no-visit-chip">
            <Video size={13} /> Online consult • Save travel &amp; time
          </span>
          <button
            type="button"
            className="btn-primary"
            style={{ marginTop: 6 }}
            onClick={() => handleOpenBooking('video')}
          >
            <Video size={15} /> Schedule Video / Voice Call
          </button>
        </div>
      </div>

      {/* Private Chat Panel */}
      <div className="card">
        <div className="cd-chat-header">
          <div className="page-title-wrap">
            <MessageSquare size={18} style={{ color: 'var(--purple-main)' }} />
            <h3 className="card-title" style={{ marginBottom: 0 }}>
              Private Messages with {primaryDoctor.name}
            </h3>
          </div>
          <button
            type="button"
            className="btn-secondary"
            style={{ padding: '7px 14px', fontSize: '0.82rem' }}
            onClick={() => handleOpenBooking('chat')}
          >
            <CalendarClock size={14} /> Book a Slot
          </button>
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
            placeholder="Write a private message to Dr. Mehta..."
            value={chatReply}
            onChange={(e) => setChatReply(e.target.value)}
          />
          <button type="submit" className="btn-primary" style={{ flexShrink: 0 }}>
            <Send size={15} /> Send
          </button>
        </form>
      </div>

      {/* Online Consultation Booking Modal */}
      <ConnectConsultModal
        doctor={bookingDoctor}
        initialMode={bookingMode}
        onClose={() => setBookingDoctor(null)}
        onConfirm={handleConfirmBooking}
      />
    </div>
  );
}
