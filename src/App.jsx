
import React, { useMemo, useState } from 'react';
import {
  LayoutDashboard,
  CalendarHeart,
  Utensils,
  FileText,
  Stethoscope,
  Settings,
  LogOut,
  Search,
  ScanSearch,
  TrendingUp,
  ChevronDown,
  Menu,
  UserCheck,
  CalendarClock,
  MessageSquare,
  ArrowLeftRight,
  CheckCircle2,
} from 'lucide-react';

import AuthScreen from './components/AuthScreen';
import { LotusLogo, AvatarSinchana, AvatarDoctor } from './components/Illustrations';
import DashboardView from './components/patient/DashboardView';
import TrackCycleView from './components/patient/TrackCycleView';
import HealthAnalysisView from './components/patient/HealthAnalysisView';
import CystDetectionView from './components/patient/CystDetectionView';
import DietPlanView from './components/patient/DietPlanView';
import HealthReportView from './components/patient/HealthReportView';
import ConsultDoctorView from './components/patient/ConsultDoctorView';
import ProgressView from './components/patient/ProgressView';
import SettingsView from './components/patient/SettingsView';
import { DoctorPortalView } from './components/DoctorViews';

import {
  INITIAL_PATIENT,
  INITIAL_DOCTOR,
  INITIAL_PATIENT_REPORTS,
  INITIAL_APPOINTMENTS,
  INITIAL_MESSAGES,
  computeHealthAssessment,
} from './data/mockData';

import { loadSession, saveSession, clearSession } from './utils/authSecurity';

const PATIENT_NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'track-cycle', label: 'Menstrual Tracker', icon: CalendarHeart },
  { id: 'health-analysis', label: 'Health Analysis', icon: Search },
  { id: 'cyst-detection', label: 'Cyst Detection', icon: ScanSearch },
  { id: 'diet-plans', label: 'Diet Plans', icon: Utensils },
  { id: 'health-report', label: 'Health Report', icon: FileText },
  { id: 'progress', label: 'Progress', icon: TrendingUp },
  { id: 'consult-doctor', label: 'Consult Doctor', icon: Stethoscope },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const DOCTOR_NAV = [
  { id: 'doctor-panel', label: 'Doctor Panel', icon: UserCheck },
  { id: 'patient-reports', label: 'Patient Reports', icon: FileText },
  { id: 'appointments', label: 'Appointments', icon: CalendarClock },
  { id: 'messages', label: 'Messages', icon: MessageSquare },
];

export default function App() {
  const savedUser = useMemo(() => loadSession(), []);

  const [isAuthenticated, setIsAuthenticated] = useState(Boolean(savedUser));

  const [authPortal, setAuthPortal] = useState(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);

      if (
        params.get('portal') === 'doctor' ||
        window.location.pathname.toLowerCase().includes('doctor') ||
        window.location.hash.toLowerCase().includes('doctor')
      ) {
        return 'doctor';
      }
    }

    return savedUser?.role === 'doctor' ? 'doctor' : 'patient';
  });

  const [role, setRole] = useState(savedUser?.role || 'patient');
  const [authPicture, setAuthPicture] = useState(savedUser?.picture || '');

  const [patientView, setPatientView] = useState('dashboard');
  const [doctorView, setDoctorView] = useState('doctor-panel');

  const [patient, setPatient] = useState(() =>
    savedUser?.role === 'patient'
      ? {
          ...INITIAL_PATIENT,
          name: savedUser.name || INITIAL_PATIENT.name,
          email: savedUser.email || INITIAL_PATIENT.email,
          age: savedUser.age || INITIAL_PATIENT.age,
        }
      : INITIAL_PATIENT
  );

  const [doctor, setDoctor] = useState(() =>
    savedUser?.role === 'doctor'
      ? {
          ...INITIAL_DOCTOR,
          name: savedUser.name || INITIAL_DOCTOR.name,
          email: savedUser.email || INITIAL_DOCTOR.email,
          specialty: savedUser.specialty || INITIAL_DOCTOR.specialty,
          licenseId: savedUser.licenseId || '',
        }
      : INITIAL_DOCTOR
  );

  const [reports, setReports] = useState(INITIAL_PATIENT_REPORTS);
  const [appointments] = useState(INITIAL_APPOINTMENTS);
  const [messages, setMessages] = useState(INITIAL_MESSAGES);

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [toast, setToast] = useState('');

  const assessment = useMemo(
    () => computeHealthAssessment(patient),
    [patient]
  );

  const showToast = (msg) => {
    setToast(msg);

    setTimeout(() => {
      setToast((prev) => (prev === msg ? '' : prev));
    }, 3200);
  };

  const handleLogin = ({
    role: nextRole,
    name,
    email,
    age,
    specialty = '',
    licenseId = '',
    picture = '',
    provider = 'password',
  }) => {
    setRole(nextRole);
    setAuthPortal(nextRole);
    setAuthPicture(picture);

    const resolvedName =
      nextRole === 'doctor' ? name || doctor.name : name || patient.name;

    const resolvedEmail =
      nextRole === 'doctor' ? email || doctor.email : email || patient.email;

    const resolvedAge = age || patient.age;

    const resolvedSpecialty =
      nextRole === 'doctor' ? specialty || doctor.specialty : '';

    if (nextRole === 'patient') {
      setPatient((prev) => ({
        ...prev,
        name: resolvedName,
        email: resolvedEmail,
        age: resolvedAge,
      }));

      setPatientView('dashboard');
    } else {
      setDoctor({
        ...INITIAL_DOCTOR,
        name: resolvedName,
        email: resolvedEmail,
        specialty: resolvedSpecialty,
        licenseId,
      });

      setDoctorView('doctor-panel');
    }

    saveSession({
      role: nextRole,
      name: resolvedName,
      email: resolvedEmail,
      age: resolvedAge,
      specialty: resolvedSpecialty,
      licenseId,
      picture,
      provider,
    });

    setIsAuthenticated(true);
    setUserMenuOpen(false);

    showToast(
      provider === 'google'
        ? `Signed in securely via Gmail as ${resolvedName}!`
        : `Welcome back, ${resolvedName}!`
    );
  };

  const handleLogout = () => {
    clearSession();
    setAuthPicture('');
    setAuthPortal(role);
    setIsAuthenticated(false);
    setUserMenuOpen(false);
    setMobileNavOpen(false);
  };

  const handleOpenPortalLogin = (targetPortal) => {
    clearSession();
    setAuthPicture('');
    setAuthPortal(targetPortal);
    setIsAuthenticated(false);
    setUserMenuOpen(false);
    setMobileNavOpen(false);

    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);

      if (targetPortal === 'doctor') {
        url.searchParams.set('portal', 'doctor');
      } else {
        url.searchParams.delete('portal');
      }

      window.history.replaceState({}, '', url.toString());
    }
  };

  const handleSaveCycle = (cycleData) => {
    setPatient((prev) => ({
      ...prev,
      ...cycleData,
    }));

    showToast('Period details saved! Health Analysis updated.');
  };

  const handleUpdateNextWeek = () => {
    const nextWk = patient.currentWeek >= 4 ? 1 : patient.currentWeek + 1;

    setPatient((prev) => ({
      ...prev,
      currentWeek: nextWk,
    }));

    showToast(`Updated routine to Week ${nextWk}!`);
  };

  const handleSendReportToDoctor = ({
    fileName,
    notes,
    doctorName = 'Dr. Mehta',
  }) => {
    const newReport = {
      id: `rep-${Date.now()}`,
      patientName: patient.name,
      age: patient.age,
      cycleLength: patient.cycleLength,
      lastUpdated: 'Today',
      fileName,
      notes,
      riskProbability: assessment.probability,
      pcosRisk: assessment.pcosRisk,
      cystRisk: assessment.cystRisk,
      healthStatus: assessment.healthStatus,
      findings: assessment.insights,
      recommendations: ['Pending specialist review'],
      status: 'Pending Review',
    };

    setReports((prev) => [newReport, ...prev]);

    showToast(`Health report sent to ${doctorName}!`);
  };

  const handleSendMessage = ({ sender, recipient, text }) => {
    const newMsg = {
      id: `msg-${Date.now()}`,
      sender,
      recipient,
      time: 'Just now',
      text,
    };

    setMessages((prev) => [...prev, newMsg]);

    showToast('Message sent!');
  };

  const handleAddRecommendation = (reportId, recText) => {
    setReports((prev) =>
      prev.map((r) =>
        r.id === reportId
          ? {
              ...r,
              status: 'Reviewed',
              recommendations: [
                ...r.recommendations.filter(
                  (x) => x !== 'Pending specialist review'
                ),
                recText,
              ],
            }
          : r
      )
    );

    showToast('Clinical recommendation added!');
  };

  const handleMarkReviewed = (reportId) => {
    setReports((prev) =>
      prev.map((r) =>
        r.id === reportId ? { ...r, status: 'Reviewed' } : r
      )
    );

    showToast('Report marked as Reviewed.');
  };

  const handleUpdateProfile = (profileUpdates) => {
    setPatient((prev) => ({
      ...prev,
      ...profileUpdates,
    }));

    showToast('Profile settings saved!');
  };

  if (!isAuthenticated) {
    return (
      <AuthScreen
        onLogin={handleLogin}
        initialPortal={authPortal}
      />
    );
  }

  const navItems = role === 'patient' ? PATIENT_NAV : DOCTOR_NAV;
  const activeNavId = role === 'patient' ? patientView : doctorView;

  const pendingCount = reports.filter(
    (r) => r.status !== 'Reviewed'
  ).length;

  return (
    <div className="app-shell">
      <div className="app-frame">

        {/* Topbar */}
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              aria-label="Toggle navigation"
              onClick={() => setMobileNavOpen((prev) => !prev)}
            >
              <Menu size={20} />
            </button>

            <div
              className="brand-lockup"
              role="button"
              tabIndex={0}
              onClick={() =>
                role === 'patient'
                  ? setPatientView('dashboard')
                  : setDoctorView('doctor-panel')
              }
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  if (role === 'patient') {
                    setPatientView('dashboard');
                  } else {
                    setDoctorView('doctor-panel');
                  }
                }
              }}
            >
              <LotusLogo size={32} />
              <span className="brand-wordmark">ApniBaat</span>
            </div>
          </div>

          <div className="topbar-right">

            {/* Patient dashboard: Doctor Login button removed */}
            {/* Doctor dashboard: Patient Login button remains */}
            {role === 'doctor' && (
              <button
                type="button"
                className="role-switch-pill"
                onClick={() => handleOpenPortalLogin('patient')}
                title="Sign out and open Patient Login"
              >
                <ArrowLeftRight size={14} />
                Patient Login
              </button>
            )}

            <button
              type="button"
              className="user-pill"
              onClick={() => setUserMenuOpen((prev) => !prev)}
            >
              {authPicture ? (
                <img
                  src={authPicture}
                  alt={role === 'patient' ? patient.name : doctor.name}
                  referrerPolicy="no-referrer"
                  className="user-pill-avatar"
                />
              ) : role === 'patient' ? (
                <AvatarSinchana size={30} />
              ) : (
                <AvatarDoctor size={30} />
              )}

              <span className="user-pill-name">
                {role === 'patient'
                  ? `Hi, ${patient.name}`
                  : doctor.name}
              </span>

              <ChevronDown size={15} color="#7B48A3" />
            </button>

            {userMenuOpen && (
              <div className="user-dropdown">

                {/* Patient dashboard: Sign in as Doctor removed */}
                {/* Doctor dashboard: Sign in as Patient remains */}
                {role === 'doctor' && (
                  <button
                    type="button"
                    className="user-dropdown-item"
                    onClick={() => handleOpenPortalLogin('patient')}
                  >
                    <ArrowLeftRight size={15} />
                    Sign in as Patient
                  </button>
                )}

                {role === 'patient' && (
                  <button
                    type="button"
                    className="user-dropdown-item"
                    onClick={() => {
                      setPatientView('settings');
                      setUserMenuOpen(false);
                    }}
                  >
                    <Settings size={15} />
                    Profile Settings
                  </button>
                )}

                <button
                  type="button"
                  className="user-dropdown-item danger"
                  onClick={handleLogout}
                >
                  <LogOut size={15} />
                  Logout
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Body */}
        <div className="workspace-body">
          <aside className={`sidebar ${mobileNavOpen ? 'open' : ''}`}>
            <nav className="sidebar-nav" aria-label="Main navigation">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeNavId === item.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`nav-item ${isActive ? 'active' : ''}`}
                    onClick={() => {
                      if (role === 'patient') {
                        setPatientView(item.id);
                      } else {
                        setDoctorView(item.id);
                      }

                      setMobileNavOpen(false);
                    }}
                  >
                    <Icon size={18} />
                    <span>{item.label}</span>

                    {role === 'doctor' &&
                      item.id === 'patient-reports' &&
                      pendingCount > 0 && (
                        <span className="sidebar-badge">
                          {pendingCount}
                        </span>
                      )}
                  </button>
                );
              })}
            </nav>

            <div>
              <button
                type="button"
                className="nav-item logout-item"
                onClick={handleLogout}
              >
                <LogOut size={18} />
                <span>Logout</span>
              </button>
            </div>
          </aside>

          <main className="main-content">
            {role === 'patient' ? (
              <>
                {patientView === 'dashboard' && (
                  <DashboardView
                    patient={patient}
                    assessment={assessment}
                    onNavigate={setPatientView}
                  />
                )}

                {patientView === 'track-cycle' && (
                  <TrackCycleView
                    patient={patient}
                    assessment={assessment}
                    onSaveCycle={handleSaveCycle}
                    onNavigate={setPatientView}
                  />
                )}

                {patientView === 'health-analysis' && (
                  <HealthAnalysisView
                    patient={patient}
                    assessment={assessment}
                    onNavigate={setPatientView}
                  />
                )}

                {patientView === 'cyst-detection' && (
                  <CystDetectionView
                    patient={patient}
                    onNavigate={setPatientView}
                    onShareScanWithDoctor={handleSendReportToDoctor}
                    onScanComplete={(scan) =>
                      showToast(
                        scan.count > 0
                          ? `Scan complete: ${scan.count} region${scan.count > 1 ? 's' : ''} detected.`
                          : 'Scan complete: No cyst regions flagged.'
                      )
                    }
                  />
                )}

                {patientView === 'diet-plans' && (
                  <DietPlanView
                    currentWeek={patient.currentWeek}
                    onSelectWeek={(wk) =>
                      setPatient((prev) => ({
                        ...prev,
                        currentWeek: wk,
                      }))
                    }
                    onUpdateNextWeek={handleUpdateNextWeek}
                  />
                )}

                {patientView === 'health-report' && (
                  <HealthReportView
                    patient={patient}
                    assessment={assessment}
                    onDownloadPdf={() =>
                      showToast('Preparing printable Health Report PDF...')
                    }
                  />
                )}

                {patientView === 'progress' && <ProgressView />}

                {patientView === 'consult-doctor' && (
                  <ConsultDoctorView
                    patient={patient}
                    messages={messages}
                    onSendReport={handleSendReportToDoctor}
                    onSendMessage={handleSendMessage}
                  />
                )}

                {patientView === 'settings' && (
                  <SettingsView
                    patient={patient}
                    onUpdateProfile={handleUpdateProfile}
                  />
                )}
              </>
            ) : (
              <DoctorPortalView
                activeTab={doctorView}
                doctor={doctor}
                reports={reports}
                appointments={appointments}
                messages={messages}
                onAddRecommendation={handleAddRecommendation}
                onMarkReviewed={handleMarkReviewed}
                onSendMessage={handleSendMessage}
              />
            )}
          </main>
        </div>
      </div>

      {toast && (
        <div className="toast-pill" role="status">
          <CheckCircle2 size={18} />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
