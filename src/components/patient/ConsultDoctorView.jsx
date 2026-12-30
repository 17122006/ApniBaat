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
  Search,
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
  searchLocationByName,
} from '../../utils/nearbyGynecologists';

import './ConsultDoctorView.css';

const MODE_BADGES = {
  video: { label: 'Video', icon: Video },
  audio: { label: 'Voice', icon: Phone },
  chat: { label: 'Chat', icon: MessageSquare },
};

export default function ConsultDoctorView({
  patient,
  messages = [],
  onSendReport,
  onSendMessage,
}) {
  const userKey = patient?.email || patient?.name || 'guest';
  const primaryDoctor = SAMPLE_GYNECOLOGISTS[0];

  const [locState, setLocState] = useState('idle');
  const [exactLocation, setExactLocation] = useState(null);
  const [locError, setLocError] = useState('');
  const [nearbyDoctors, setNearbyDoctors] = useState([]);
  const [dataSource, setDataSource] = useState('');
  const [sourceWarning, setSourceWarning] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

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

  const showBanner = (message) => {
    setBanner(message);
    setTimeout(() => {
      setBanner((previous) => (previous === message ? '' : previous));
    }, 4500);
  };

  // Search nearby gynecologists using a selected location.
  const loadDoctorsForLocation = useCallback(async (lat, lng, label) => {
    setLocState('loading-places');
    setLocError('');
    setSourceWarning('');

    setExactLocation({
      lat,
      lng,
      accuracy: null,
      label,
    });

    try {
      const result = await fetchRealNearbyGynecologists(lat, lng);

      setNearbyDoctors(result.doctors || []);
      setDataSource(result.source || 'osm');
      setSourceWarning(result.warning || '');
      setLocState('ready');
    } catch (error) {
      setNearbyDoctors([]);
      setLocError(error.message || 'Could not find doctors for this location.');
      setLocState('error');
    }
  }, []);

  // Search by typed city, town, area or locality.
  const handleSearchLocation = async (event) => {
    event.preventDefault();

    const query = searchQuery.trim();

    if (!query) {
      setLocError('Please enter a location, for example Kundapura.');
      setLocState('error');
      return;
    }

    setLocState('detecting');
    setLocError('');
    setNearbyDoctors([]);

    try {
      const place = await searchLocationByName(query);

      if (!place) {
        throw new Error(
          `Location "${query}" was not found. Try entering the town or district name.`
        );
      }

      await loadDoctorsForLocation(
        Number(place.lat),
        Number(place.lng),
        place.label
      );
    } catch (error) {
      setLocError(error.message || 'Location search failed. Please try again.');
      setLocState('error');
    }
  };

  // Use the patient's current GPS location.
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

      const result = await fetchRealNearbyGynecologists(
        coords.lat,
        coords.lng
      );

      setNearbyDoctors(result.doctors || []);
      setDataSource(result.source || 'osm');
      setSourceWarning(result.warning || '');
      setLocState('ready');
    } catch (error) {
      setLocError(error.message || 'Could not detect your location.');
      setLocState('error');
    }
  }, []);

  const googleMapsSearchUrl = useMemo(() => {
    if (exactLocation) {
      return buildGoogleMapsSearchUrl(
        exactLocation.lat,
        exactLocation.lng,
        'gynecologist'
      );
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
      `Online ${newBooking.mode} consultation requested with ${newBooking.doctorName}.`
    );
  };

  const handleCancelBooking = (bookingId) => {
    const next = bookings.filter((booking) => booking.id !== bookingId);

    setBookings(next);
    saveBookings(userKey, next);
    showBanner('Online consultation removed.');
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (file) setSelectedFileName(file.name);
  };

  const handleAttachCurrentReport = () => {
    setSelectedFileName(
      `${patient?.name || 'Patient'}_ApniBaat_Report.pdf`
    );
  };

  const handleSubmitReport = (event) => {
    event.preventDefault();

    const finalFile =
      selectedFileName ||
      `${patient?.name || 'Patient'}_ApniBaat_Report.pdf`;

    onSendReport?.({
      fileName: finalFile,
      doctorName: primaryDoctor.name,
      notes:
        note.trim() ||
        'Requesting online review of my menstrual and symptom screening report.',
    });

    setNote('');
  };

  const handleSendChat = (event) => {
    event.preventDefault();

    if (!chatReply.trim()) return;

    onSendMessage?.({
      sender: patient?.name || 'Patient',
      recipient: primaryDoctor.name,
      text: chatReply.trim(),
    });

    setChatReply('');
  };

  const isBusy =
    locState === 'detecting' || locState === 'loading-places';

  return (
    <div className="cd-page">
      <div className="page-header">
        <div className="page-title-wrap">
          <div className="page-icon-circle">
            <Stethoscope size={20} />
          </div>

          <div>
            <h2 className="page-title">Consult a Gynecologist</h2>
            <p className="page-subtitle">
              Find women's-health doctors by searching any town or area.
            </p>
          </div>
        </div>

        <a
          href={googleMapsSearchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-secondary cd-maps-link"
        >
          <MapPin size={15} />
          Open in Google Maps
          <ExternalLink size={13} />
        </a>
      </div>

      {banner && (
        <div className="cd-status-banner" role="status">
          <CheckCircle2 size={16} />
          <span>{banner}</span>
        </div>
      )}

      {/* Search by town or area */}
      <section className="card cd-directory-card">
        <div>
          <h3 className="card-title">Find Doctors by Location</h3>
          <p className="cd-section-sub">
            Enter a town or area to find nearby gynecologists and women's-health clinics.
          </p>
        </div>

        <form
          onSubmit={handleSearchLocation}
          className="cd-location-search-form"
        >
          <div className="cd-location-search-input">
            <MapPin size={18} />
            <input
              type="text"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Enter location, e.g. Kundapura"
              aria-label="Search doctor location"
            />
          </div>

          <button
            type="submit"
            className="btn-primary"
            disabled={isBusy}
          >
            {isBusy ? (
              <Loader2 size={16} className="cd-spin" />
            ) : (
              <Search size={16} />
            )}
            Search Doctors
          </button>
        </form>

        <div className="cd-location-search-examples">
          Try: Kundapura, Udupi, Manipal, Mangalore
        </div>

        <div className="cd-current-location-row">
          <span>Or use your current location</span>
          <button
            type="button"
            className="btn-secondary"
            onClick={runExactLocationSearch}
            disabled={isBusy}
          >
            {isBusy ? (
              <Loader2 size={15} className="cd-spin" />
            ) : (
              <LocateFixed size={15} />
            )}
            Detect My Location
          </button>
        </div>
      </section>

      {/* Selected location */}
      <section className="card cd-live-loc-hero">
        <div className="cd-live-loc-main">
          <div
            className={`cd-gps-pulse ${
              locState === 'ready'
                ? 'active'
                : locState === 'error'
                ? 'error'
                : ''
            }`}
          >
            {isBusy ? (
              <Loader2 size={20} className="cd-spin" />
            ) : (
              <LocateFixed size={20} />
            )}
          </div>

          <div className="cd-live-loc-info">
            <span className="cd-hero-kicker">
              {locState === 'detecting'
                ? 'Searching for location…'
                : locState === 'loading-places'
                ? 'Finding gynecologists…'
                : locState === 'ready'
                ? 'Search location selected'
                : locState === 'error'
                ? 'Location search message'
                : 'Search for a location'}
            </span>

            <h3>
              {exactLocation?.label ||
                'Enter a town or area above'}
            </h3>

            <p className="cd-live-loc-meta">
              {locError ||
                (exactLocation
                  ? 'Showing matching nearby clinics and doctors.'
                  : 'You can search by town name without enabling GPS.')}
            </p>
          </div>
        </div>

        {dataSource === 'osm' && (
          <span className="status-badge moderate">
            <Info size={13} />
            OpenStreetMap
          </span>
        )}
      </section>

      {/* Doctor results */}
      <section className="card cd-directory-card">
        <div className="cd-section-head">
          <div>
            <h3 className="card-title">
              Gynecologists and Women's-Health Clinics
            </h3>

            <p className="cd-section-sub">
              {exactLocation
                ? `Results around ${exactLocation.label}`
                : 'Search a location to display nearby doctors.'}
            </p>
          </div>

          {dataSource === 'osm' && (
            <span className="status-badge moderate">
              <Info size={13} />
              Live OSM Results
            </span>
          )}
        </div>

        {sourceWarning && (
          <div className="cd-warn-note">
            <AlertCircle size={15} />
            <span>{sourceWarning}</span>
          </div>
        )}

        {isBusy ? (
          <div className="cd-loading-grid">
            {[1, 2, 3].map((item) => (
              <div key={item} className="cd-skeleton-card" />
            ))}
          </div>
        ) : nearbyDoctors.length === 0 ? (
          <div className="cd-empty-results">
            <MapPin size={26} color="#9664bd" />

            <p>
              {locState === 'error'
                ? locError
                : 'No matching clinics were found for this search. Try another nearby town or area.'}
            </p>

            <a
              href={
                searchQuery.trim()
                  ? `https://www.google.com/maps/search/${encodeURIComponent(
                      'gynecologist ' + searchQuery.trim()
                    )}`
                  : googleMapsSearchUrl
              }
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary cd-maps-link"
            >
              Search on Google Maps
              <ExternalLink size={14} />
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
                   <p className="cd-doc-qual">
  {doc.gynecologyListed
    ? '✓ Gynecology indicated in map listing'
    : doc.facilityType || 'Healthcare facility'}
</p>
<p className="cd-doc-qual">{doc.specialty}</p>
                  </div>

                  {doc.distanceKm !== null &&
                    doc.distanceKm !== undefined && (
                      <span className="cd-dist-pill">
                        {formatDistance(doc.distanceKm)}
                      </span>
                    )}
                </div>

                <div className="cd-doc-meta-list">
                  <span>
                    <MapPin size={13} />
                    {doc.address}
                  </span>

                  {doc.rating !== null &&
                    doc.rating !== undefined && (
                      <span className="cd-rating-pill">
                        <Star
                          size={12}
                          fill="#d97706"
                          color="#d97706"
                        />
                        {doc.rating}
                        {doc.reviewCount > 0 &&
                          ` (${doc.reviewCount} reviews)`}
                      </span>
                    )}

                  {doc.openingHours && (
                    <span>
                      <Clock size={13} />
                      {doc.openingHours}
                    </span>
                  )}

                  {doc.phone && (
                    <span>
                      <Phone size={13} />
                      {doc.phone}
                    </span>
                  )}
                </div>

                <div className="cd-real-actions">
                  {doc.phone && (
                    <a
                      href={`tel:${doc.phone}`}
                      className="btn-secondary cd-doc-btn cd-link-btn"
                    >
                      <Phone size={14} />
                      Call
                    </a>
                  )}

                  {doc.website && (
                    <a
                      href={doc.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-secondary cd-doc-btn cd-link-btn"
                    >
                      <Globe size={14} />
                      Website
                    </a>
                  )}

                  <a
                    href={doc.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary cd-doc-btn cd-link-btn"
                  >
                    <Navigation size={14} />
                    Directions
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Upcoming bookings */}
      {bookings.length > 0 && (
        <section className="card cd-upcoming-card">
          <div className="cd-section-head">
            <div>
              <h3 className="card-title">Your Online Consultations</h3>
              <p className="cd-section-sub">
                Your saved online consultation requests.
              </p>
            </div>

            <span className="status-badge good">
              {bookings.length} scheduled
            </span>
          </div>

          <div className="cd-bookings-grid">
            {bookings.map((item) => {
              const modeCfg =
                MODE_BADGES[item.mode] || MODE_BADGES.video;
              const ModeIcon = modeCfg.icon;

              return (
                <div key={item.id} className="cd-booking-tile">
                  <div className="cd-booking-top">
                    <div>
                      <strong>{item.doctorName}</strong>

                      <span className="cd-booking-meta">
                        <CalendarClock size={12} />
                        {item.slot}
                        <ModeIcon size={12} />
                        {modeCfg.label}
                      </span>
                    </div>

                    <button
                      type="button"
                      className="cd-icon-del"
                      onClick={() => handleCancelBooking(item.id)}
                      aria-label="Cancel consultation"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  <p className="cd-booking-concern">
                    {item.concern}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Report upload and online consultation */}
      <div className="grid-2-weighted" ref={chatSectionRef}>
        <form className="card" onSubmit={handleSubmitReport}>
          <div className="cd-active-doc-bar">
            <ShieldCheck size={13} />
            <span>Share your report with</span>
            <strong>{primaryDoctor.name}</strong>
          </div>

          <h3 className="card-title">Upload Your Health Report</h3>

          <div className="form-group">
            <label
              className="file-upload-box"
              htmlFor="report-upload-input"
            >
              <span className="file-upload-btn">
                <Upload size={14} />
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
                onClick={handleAttachCurrentReport}
              >
                + Auto-attach my generated Health Report
              </button>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="consult-note">
              Message for {primaryDoctor.name}
            </label>

            <textarea
              id="consult-note"
              rows={3}
              className="form-textarea"
              placeholder="Write your questions or symptoms..."
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
          </div>

          <button
            type="submit"
            className="btn-primary"
            style={{ width: '100%' }}
          >
            <Send size={16} />
            Send Report Online
          </button>
        </form>

        <div className="card consult-doctor-card">
          <DoctorConsultIllustration />

          <p className="consult-doctor-caption">
            <strong>{primaryDoctor.name}</strong>
            {' • '}
            {primaryDoctor.specialty}
            {' • Replies '}
            {primaryDoctor.responseTime.toLowerCase()}
          </p>

          <span className="cd-no-visit-chip">
            <Video size={13} />
            Online consultation
          </span>

          <button
            type="button"
            className="btn-primary"
            style={{ marginTop: 6 }}
            onClick={() => handleOpenBooking('video')}
          >
            <Video size={15} />
            Schedule Video / Voice Call
          </button>
        </div>
      </div>

      {/* Private messages */}
      <div className="card">
        <div className="cd-chat-header">
          <div className="page-title-wrap">
            <MessageSquare
              size={18}
              style={{ color: 'var(--purple-main)' }}
            />

            <h3 className="card-title" style={{ marginBottom: 0 }}>
              Private Messages with {primaryDoctor.name}
            </h3>
          </div>

          <button
            type="button"
            className="btn-secondary"
            onClick={() => handleOpenBooking('chat')}
          >
            <CalendarClock size={14} />
            Book a Slot
          </button>
        </div>

        <div className="consult-thread-list">
          {messages.map((message) => {
            const isDoctor = message.sender === 'Dr. Mehta';

            return (
              <div
                key={message.id}
                className={`consult-message-bubble ${
                  isDoctor ? 'doctor' : 'patient'
                }`}
              >
                <div className="consult-message-meta">
                  <strong>{message.sender}</strong>
                  <span>{message.time}</span>
                </div>

                <p>{message.text}</p>
              </div>
            );
          })}
        </div>

        <form
          onSubmit={handleSendChat}
          className="consult-message-form"
        >
          <input
            type="text"
            className="form-input"
            placeholder="Write a private message..."
            value={chatReply}
            onChange={(event) => setChatReply(event.target.value)}
          />

          <button
            type="submit"
            className="btn-primary"
            style={{ flexShrink: 0 }}
          >
            <Send size={15} />
            Send
          </button>
        </form>
      </div>

      <ConnectConsultModal
        doctor={bookingDoctor}
        initialMode={bookingMode}
        onClose={() => setBookingDoctor(null)}
        onConfirm={handleConfirmBooking}
      />
    </div>
  );
}