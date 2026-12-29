// Demo directory of gynecologists offering online Video, Audio & Chat consults.
// Replace this array with an API response when connecting a live backend.

export const CITY_OPTIONS = [
  { id: 'all', label: 'All Cities', lat: null, lng: null },
  { id: 'bengaluru', label: 'Bengaluru', lat: 12.9716, lng: 77.5946 },
  { id: 'mangaluru', label: 'Mangaluru', lat: 12.9141, lng: 74.856 },
  { id: 'mumbai', label: 'Mumbai', lat: 19.076, lng: 72.8777 },
  { id: 'delhi', label: 'Delhi NCR', lat: 28.6139, lng: 77.209 },
  { id: 'hyderabad', label: 'Hyderabad', lat: 17.385, lng: 78.4867 },
  { id: 'chennai', label: 'Chennai', lat: 13.0827, lng: 80.2707 },
  { id: 'pune', label: 'Pune', lat: 18.5204, lng: 73.8567 },
];

export const RADIUS_OPTIONS = [
  { value: 10, label: 'Within 10 km' },
  { value: 25, label: 'Within 25 km' },
  { value: 50, label: 'Within 50 km' },
  { value: 100, label: 'Within 100 km' },
  { value: 0, label: 'Any distance' },
];

// Built-in quick area presets so manual location search works instantaneously even offline
export const AREA_PRESETS = [
  { label: 'Indiranagar, Bengaluru', cityId: 'bengaluru', lat: 12.9784, lng: 77.6408 },
  { label: 'Koramangala, Bengaluru', cityId: 'bengaluru', lat: 12.9352, lng: 77.6245 },
  { label: 'Jayanagar, Bengaluru', cityId: 'bengaluru', lat: 12.925, lng: 77.5938 },
  { label: 'Whitefield, Bengaluru', cityId: 'bengaluru', lat: 12.9698, lng: 77.7499 },
  { label: 'Kadri, Mangaluru', cityId: 'mangaluru', lat: 12.8886, lng: 74.8557 },
  { label: 'Hampankatta, Mangaluru', cityId: 'mangaluru', lat: 12.8703, lng: 74.8434 },
  { label: 'Bejai, Mangaluru', cityId: 'mangaluru', lat: 12.8913, lng: 74.8422 },
  { label: 'Surathkal, Mangaluru', cityId: 'mangaluru', lat: 13.0068, lng: 74.7943 },
  { label: 'Andheri West, Mumbai', cityId: 'mumbai', lat: 19.1197, lng: 72.8464 },
  { label: 'Bandra West, Mumbai', cityId: 'mumbai', lat: 19.0596, lng: 72.8295 },
  { label: 'South Extension, Delhi NCR', cityId: 'delhi', lat: 28.5678, lng: 77.221 },
  { label: 'Connaught Place, Delhi NCR', cityId: 'delhi', lat: 28.6315, lng: 77.2167 },
  { label: 'Banjara Hills, Hyderabad', cityId: 'hyderabad', lat: 17.4156, lng: 78.4347 },
  { label: 'Adyar, Chennai', cityId: 'chennai', lat: 13.0012, lng: 80.2565 },
  { label: 'Koregaon Park, Pune', cityId: 'pune', lat: 18.5362, lng: 73.8939 },
];

export const CONCERN_CHIPS = [
  'Heavy or prolonged bleeding',
  'Severe period cramps',
  'Irregular periods',
  'PCOS / hormone questions',
  'Ultrasound report review',
  'General women’s wellness',
];

export const SAMPLE_GYNECOLOGISTS = [
  {
    id: 'dr-mehta',
    name: 'Dr. Mehta',
    title: 'MBBS, MS (OBG)',
    specialty: 'Obstetrics & Gynecology',
    experienceYears: 12,
    cityId: 'bengaluru',
    city: 'Bengaluru',
    area: 'Indiranagar',
    lat: 12.9784,
    lng: 77.6408,
    rating: 4.9,
    reviewCount: 184,
    fee: 500,
    responseTime: 'Under 2 hrs',
    availableNow: true,
    nextSlot: 'Today, 4:30 PM',
    slots: ['Today, 4:30 PM', 'Today, 6:00 PM', 'Tomorrow, 10:30 AM', 'Tomorrow, 3:00 PM'],
    languages: ['English', 'Hindi', 'Kannada'],
    modes: ['video', 'audio', 'chat'],
    focusTags: ['PCOS & Hormones', 'Period & Flow', 'Scan Review'],
    bio: 'ApniBaat’s primary specialist focused on menstrual comfort, hormonal balance, and clear report reviews without rushing patients.',
    isPrimary: true,
    accent: '#7b48a3',
    tint: '#f3ebfd',
  },
  {
    id: 'dr-iyer',
    name: 'Dr. Divya Iyer',
    title: 'MBBS, DNB (OBG)',
    specialty: 'Adolescent & Menstrual Care',
    experienceYears: 9,
    cityId: 'bengaluru',
    city: 'Bengaluru',
    area: 'Koramangala',
    lat: 12.9345,
    lng: 77.6211,
    rating: 4.8,
    reviewCount: 128,
    fee: 450,
    responseTime: 'Under 1 hr',
    availableNow: true,
    nextSlot: 'Today, 3:00 PM',
    slots: ['Today, 3:00 PM', 'Today, 5:45 PM', 'Tomorrow, 9:30 AM'],
    languages: ['English', 'Kannada', 'Tamil'],
    modes: ['video', 'chat'],
    focusTags: ['Period & Flow', 'Adolescent Care', 'PCOS & Hormones'],
    bio: 'Supportive online consultations for painful cramps, irregular periods, and practical day-to-day lifestyle guidance.',
    isPrimary: false,
    accent: '#c93d76',
    tint: '#fdebf3',
  },
  {
    id: 'dr-rao',
    name: 'Dr. Kavitha Rao',
    title: 'MBBS, DGO, FMAS',
    specialty: 'Gynecology & Hormonal Health',
    experienceYears: 14,
    cityId: 'mangaluru',
    city: 'Mangaluru',
    area: 'Kadri',
    lat: 12.8886,
    lng: 74.8557,
    rating: 4.9,
    reviewCount: 142,
    fee: 450,
    responseTime: 'Under 1 hr',
    availableNow: true,
    nextSlot: 'Today, 3:15 PM',
    slots: ['Today, 3:15 PM', 'Today, 5:30 PM', 'Tomorrow, 11:00 AM', 'Tomorrow, 4:00 PM'],
    languages: ['English', 'Kannada', 'Tulu', 'Hindi'],
    modes: ['video', 'audio', 'chat'],
    focusTags: ['Period & Flow', 'PCOS & Hormones', 'Adolescent Care'],
    bio: 'Warm, approachable online consults for cramps, heavy bleeding, PCOS guidance, and first-time gynecology questions.',
    isPrimary: false,
    accent: '#c93d76',
    tint: '#fdebf3',
  },
  {
    id: 'dr-shetty',
    name: 'Dr. Ashwini Shetty',
    title: 'MBBS, MS (OBG)',
    specialty: 'Women’s Health & Scan Review',
    experienceYears: 11,
    cityId: 'mangaluru',
    city: 'Mangaluru',
    area: 'Bejai',
    lat: 12.8938,
    lng: 74.8415,
    rating: 4.8,
    reviewCount: 117,
    fee: 400,
    responseTime: 'Under 2 hrs',
    availableNow: false,
    nextSlot: 'Today, 6:30 PM',
    slots: ['Today, 6:30 PM', 'Tomorrow, 10:00 AM', 'Tomorrow, 2:30 PM'],
    languages: ['English', 'Kannada', 'Tulu', 'Konkani'],
    modes: ['video', 'audio', 'chat'],
    focusTags: ['Scan Review', 'Period & Flow', 'PCOS & Hormones'],
    bio: 'Convenient home consults for Mangaluru patients wanting second opinions on ultrasounds and heavy menstrual flow.',
    isPrimary: false,
    accent: '#7b48a3',
    tint: '#f3ebfd',
  },
  {
    id: 'dr-desai',
    name: 'Dr. Anjali Desai',
    title: 'MBBS, MD (OBG)',
    specialty: 'Reproductive & Menstrual Care',
    experienceYears: 10,
    cityId: 'mumbai',
    city: 'Mumbai',
    area: 'Andheri West',
    lat: 19.1197,
    lng: 72.8464,
    rating: 4.8,
    reviewCount: 210,
    fee: 600,
    responseTime: 'Under 2 hrs',
    availableNow: false,
    nextSlot: 'Today, 7:00 PM',
    slots: ['Today, 7:00 PM', 'Tomorrow, 9:30 AM', 'Tomorrow, 12:00 PM', 'Tomorrow, 6:30 PM'],
    languages: ['English', 'Hindi', 'Marathi'],
    modes: ['video', 'chat'],
    focusTags: ['Period & Flow', 'Endometriosis Care', 'Scan Review'],
    bio: 'Specializes in managing painful periods, endometriosis concerns, and practical home-first care plans via private video calls.',
    isPrimary: false,
    accent: '#4f6fd8',
    tint: '#eef3ff',
  },
  {
    id: 'dr-patel',
    name: 'Dr. Ritu Patel',
    title: 'MBBS, DGO',
    specialty: 'Preventive Gynecology',
    experienceYears: 8,
    cityId: 'mumbai',
    city: 'Mumbai',
    area: 'Bandra West',
    lat: 19.0604,
    lng: 72.8312,
    rating: 4.7,
    reviewCount: 94,
    fee: 500,
    responseTime: 'Under 1 hr',
    availableNow: true,
    nextSlot: 'Today, 4:00 PM',
    slots: ['Today, 4:00 PM', 'Today, 6:15 PM', 'Tomorrow, 11:00 AM'],
    languages: ['English', 'Hindi', 'Gujarati'],
    modes: ['audio', 'chat', 'video'],
    focusTags: ['PCOS & Hormones', 'Period & Flow', 'Adolescent Care'],
    bio: 'Fast chat and video advice tailored for busy students and professionals who want answers without traveling across Mumbai.',
    isPrimary: false,
    accent: '#d97742',
    tint: '#fff2e8',
  },
  {
    id: 'dr-sharma',
    name: 'Dr. Priya Sharma',
    title: 'MBBS, MS (OBG)',
    specialty: 'PCOS & Lifestyle Gynecology',
    experienceYears: 9,
    cityId: 'delhi',
    city: 'Delhi NCR',
    area: 'South Extension',
    lat: 28.5678,
    lng: 77.221,
    rating: 4.8,
    reviewCount: 165,
    fee: 550,
    responseTime: 'Under 45 mins',
    availableNow: true,
    nextSlot: 'Today, 2:45 PM',
    slots: ['Today, 2:45 PM', 'Today, 5:00 PM', 'Tomorrow, 10:00 AM', 'Tomorrow, 2:00 PM'],
    languages: ['English', 'Hindi'],
    modes: ['video', 'audio', 'chat'],
    focusTags: ['PCOS & Hormones', 'Lifestyle Care', 'Period & Flow'],
    bio: 'Helps patients understand irregular or heavy periods with practical nutrition, sleep, and follow-up guidance over chat and video.',
    isPrimary: false,
    accent: '#1e8e5a',
    tint: '#e9f9f1',
  },
  {
    id: 'dr-reddy',
    name: 'Dr. Sneha Reddy',
    title: 'MBBS, DNB (OBG)',
    specialty: 'Women’s Health Specialist',
    experienceYears: 11,
    cityId: 'hyderabad',
    city: 'Hyderabad',
    area: 'Banjara Hills',
    lat: 17.4156,
    lng: 78.4347,
    rating: 4.9,
    reviewCount: 198,
    fee: 500,
    responseTime: 'Under 3 hrs',
    availableNow: false,
    nextSlot: 'Tomorrow, 10:00 AM',
    slots: ['Tomorrow, 10:00 AM', 'Tomorrow, 12:30 PM', 'Tomorrow, 4:30 PM'],
    languages: ['English', 'Telugu', 'Hindi'],
    modes: ['video', 'audio'],
    focusTags: ['Scan Review', 'PCOS & Hormones', 'Endometriosis Care'],
    bio: 'Experienced in interpreting ovarian ultrasound reports and offering reassuring second opinions online before you visit a clinic.',
    isPrimary: false,
    accent: '#9b479e',
    tint: '#f6ecfa',
  },
  {
    id: 'dr-nair',
    name: 'Dr. Meera Nair',
    title: 'MBBS, MD (OBG)',
    specialty: 'Preventive Gynecology',
    experienceYears: 15,
    cityId: 'chennai',
    city: 'Chennai',
    area: 'Adyar',
    lat: 13.0012,
    lng: 80.2565,
    rating: 4.9,
    reviewCount: 230,
    fee: 650,
    responseTime: 'Under 2 hrs',
    availableNow: true,
    nextSlot: 'Today, 4:00 PM',
    slots: ['Today, 4:00 PM', 'Today, 6:15 PM', 'Tomorrow, 11:30 AM'],
    languages: ['English', 'Tamil', 'Malayalam'],
    modes: ['video', 'chat'],
    focusTags: ['Period & Flow', 'Adolescent Care', 'Lifestyle Care'],
    bio: 'Decades of experience helping students and working women resolve period concerns quickly from home.',
    isPrimary: false,
    accent: '#d97742',
    tint: '#fff2e8',
  },
  {
    id: 'dr-kulkarni',
    name: 'Dr. Neha Kulkarni',
    title: 'MBBS, DGO',
    specialty: 'Obstetrics & Gynecology',
    experienceYears: 8,
    cityId: 'pune',
    city: 'Pune',
    area: 'Koregaon Park',
    lat: 18.5362,
    lng: 73.8939,
    rating: 4.7,
    reviewCount: 96,
    fee: 400,
    responseTime: 'Under 1 hr',
    availableNow: true,
    nextSlot: 'Today, 3:45 PM',
    slots: ['Today, 3:45 PM', 'Today, 5:15 PM', 'Tomorrow, 10:15 AM'],
    languages: ['English', 'Marathi', 'Hindi'],
    modes: ['audio', 'chat', 'video'],
    focusTags: ['Period & Flow', 'Adolescent Care', 'PCOS & Hormones'],
    bio: 'Friendly, judgment-free private chat and call consultations ideal for quick questions without taking time off for clinic visits.',
    isPrimary: false,
    accent: '#7b48a3',
    tint: '#f3ebfd',
  },
];

// Haversine distance in kilometers
export function distanceKm(lat1, lng1, lat2, lng2) {
  if (
    !Number.isFinite(lat1) ||
    !Number.isFinite(lng1) ||
    !Number.isFinite(lat2) ||
    !Number.isFinite(lng2)
  ) {
    return null;
  }
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export function formatDistance(km) {
  if (!Number.isFinite(km)) return '';
  if (km < 1) return `${Math.max(100, Math.round(km * 1000))} m away`;
  if (km < 100) return `${km.toFixed(1)} km away`;
  return `${Math.round(km)} km away`;
}

export function findNearestCity(lat, lng) {
  let best = null;
  CITY_OPTIONS.filter((c) => c.id !== 'all' && Number.isFinite(c.lat)).forEach((city) => {
    const dist = distanceKm(lat, lng, city.lat, city.lng);
    if (dist !== null && (!best || dist < best.distanceKm)) {
      best = { ...city, distanceKm: dist };
    }
  });
  return best;
}

export function getAreaSuggestions(query = '') {
  const q = String(query).trim().toLowerCase();
  if (!q) return AREA_PRESETS.slice(0, 6);
  return AREA_PRESETS.filter((item) => item.label.toLowerCase().includes(q)).slice(0, 6);
}

export function getDoctorInitials(name = '') {
  return name
    .replace(/^Dr\.\s*/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

export function loadBookings(email) {
  const key = `apnibaat_online_consults_v1:${String(email || 'guest').toLowerCase()}`;
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveBookings(email, bookings) {
  const key = `apnibaat_online_consults_v1:${String(email || 'guest').toLowerCase()}`;
  try {
    localStorage.setItem(key, JSON.stringify(bookings));
    return true;
  } catch {
    return false;
  }
}

export function loadSavedLocation(email) {
  const key = `apnibaat_user_location_v1:${String(email || 'guest').toLowerCase()}`;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && Number.isFinite(parsed.lat) && Number.isFinite(parsed.lng)) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveUserLocation(email, loc) {
  const key = `apnibaat_user_location_v1:${String(email || 'guest').toLowerCase()}`;
  try {
    if (!loc) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(loc));
    return true;
  } catch {
    return false;
  }
}
