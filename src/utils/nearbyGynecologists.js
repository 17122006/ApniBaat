// ApniBaat - Free hospital and gynecologist finder
// Uses OpenStreetMap and Nominatim. No paid API or API key.

export function distanceKm(lat1, lng1, lat2, lng2) {
  const values = [lat1, lng1, lat2, lng2];
  if (!values.every(Number.isFinite)) return null;

  const rad = (v) => (v * Math.PI) / 180;
  const dLat = rad(lat2 - lat1);
  const dLng = rad(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(lat1)) *
      Math.cos(rad(lat2)) *
      Math.sin(dLng / 2) ** 2;

  return Math.round(
    6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10
  ) / 10;
}

export function formatDistance(km) {
  if (!Number.isFinite(km)) return '';
  return km < 1
    ? `${Math.max(50, Math.round(km * 1000))} m away`
    : `${km.toFixed(1)} km away`;
}

export function buildGoogleMapsSearchUrl(lat, lng, query = 'gynecologist') {
  if (Number.isFinite(lat) && Number.isFinite(lng)) {
    return `https://www.google.com/maps/search/${encodeURIComponent(query)}/@${lat},${lng},14z`;
  }

  return `https://www.google.com/maps/search/${encodeURIComponent(query)}`;
}

export function buildGoogleMapsDirectionsUrl(
  userLat,
  userLng,
  destLat,
  destLng,
  name = ''
) {
  if (
    [userLat, userLng, destLat, destLng].every(Number.isFinite)
  ) {
    return `https://www.google.com/maps/dir/?api=1&origin=${userLat},${userLng}&destination=${destLat},${destLng}&travelmode=driving`;
  }

  return `https://www.google.com/maps/search/${encodeURIComponent(name || 'hospital')}`;
}

// Find the town entered by the user.
export async function searchLocationByName(query) {
  const cleaned = query.trim();
  if (!cleaned) throw new Error('Please enter a town or area.');

  const params = new URLSearchParams({
    q: cleaned,
    format: 'jsonv2',
    addressdetails: '1',
    limit: '8',
    countrycodes: 'in',
  });

  const response = await fetch(
    `https://nominatim.openstreetmap.org/search?${params}`
  );

  if (!response.ok) {
    throw new Error('Location search is temporarily unavailable. Please try again.');
  }

  const results = await response.json();
  if (!Array.isArray(results) || !results.length) return null;

  const selected =
    results.find((item) =>
      ['city', 'town', 'village', 'municipality'].includes(item.type)
    ) || results[0];

  const a = selected.address || {};
  const town =
    a.town || a.city || a.village || a.municipality || '';
  const label = [town, a.county, a.state].filter(Boolean).join(', ');

  return {
    lat: Number(selected.lat),
    lng: Number(selected.lon),
    label: label || selected.display_name,
  };
}

export function detectExactLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Location is not supported by this browser.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) =>
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: Math.round(position.coords.accuracy || 0),
        }),
      (error) => {
        const messages = {
          1: 'Location permission was denied. You can still search by town name.',
          2: 'Your current location is unavailable.',
          3: 'Location request timed out. Please try again.',
        };
        reject(new Error(messages[error.code] || 'Could not detect your location.'));
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
    );
  });
}

export async function reverseGeocodeExact(lat, lng) {
  try {
    const params = new URLSearchParams({
      format: 'jsonv2',
      lat: String(lat),
      lon: String(lng),
      zoom: '16',
      addressdetails: '1',
    });

    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?${params}`
    );
    if (!response.ok) throw new Error('Reverse lookup failed');

    const data = await response.json();
    const a = data.address || {};

    return [
      a.suburb || a.neighbourhood || a.town || a.village || a.city,
      a.state,
    ].filter(Boolean).join(', ') || `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  } catch {
    return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  }
}

// Search hospitals, clinics, doctors and explicitly tagged
// gynecology/women's-health facilities in the selected area.
async function queryOverpass(lat, lng, radius) {
  const query = `
    [out:json][timeout:35];
    (
      nwr["amenity"~"hospital|clinic|doctors|health_centre"]
        (around:${radius},${lat},${lng});

      nwr["healthcare"~"hospital|clinic|doctor|centre"]
        (around:${radius},${lat},${lng});

      nwr["healthcare:speciality"~"gynaecolog|gynecolog|obstetric|matern",i]
        (around:${radius},${lat},${lng});

      nwr["healthcare:specialty"~"gynaecolog|gynecolog|obstetric|matern",i]
        (around:${radius},${lat},${lng});
    );
    out center tags;
  `;

  const endpoints = [
    'https://overpass-api.de/api/interpreter',
    'https://overpass.kumi.systems/api/interpreter',
  ];

  let lastError;

  for (const endpoint of endpoints) {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
        },
        body: `data=${encodeURIComponent(query)}`,
      });

      if (!response.ok) {
        throw new Error('Hospital directory is temporarily busy.');
      }

      const data = await response.json();
      return Array.isArray(data.elements) ? data.elements : [];
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError || new Error('Could not connect to the free hospital directory.');
}

function formatAddress(tags = {}) {
  const parts = [
    tags['addr:housenumber'],
    tags['addr:street'],
    tags['addr:suburb'] || tags['addr:neighbourhood'],
    tags['addr:city'] || tags['addr:town'] || tags['addr:village'],
    tags['addr:postcode'],
  ].filter(Boolean);

  return parts.join(', ') ||
    tags['addr:full'] ||
    'Address not listed. Open map for location.';
}

function hasGynecologyEvidence(tags) {
  const text = [
    tags['healthcare:speciality'],
    tags['healthcare:specialty'],
    tags.name,
    tags['name:en'],
    tags.description,
  ].filter(Boolean).join(' ');

  return /gyn|women.?s health|obstet|matern|obgyn/i.test(text);
}

function facilityType(tags) {
  const type = tags.amenity || tags.healthcare || '';

  if (/hospital/i.test(type)) return 'Hospital';
  if (/clinic/i.test(type)) return 'Clinic';
  if (/doctor/i.test(type) || tags.amenity === 'doctors') return 'Doctor facility';
  if (/health_centre|centre/i.test(type)) return 'Health centre';

  return 'Healthcare facility';
}

export async function fetchNearbyFromOpenStreetMap(lat, lng) {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    throw new Error('Invalid location coordinates.');
  }

  // Expand the search area if the town has few mapped facilities.
  let elements = [];

  for (const radius of [7000, 15000, 25000]) {
    elements = await queryOverpass(lat, lng, radius);
    if (elements.length >= 5) break;
  }

  const seen = new Set();
  const doctors = [];

  for (const element of elements) {
    const tags = element.tags || {};
    const name = tags.name || tags['name:en'] || '';

    if (!name.trim()) continue;

    const placeLat = element.lat ?? element.center?.lat;
    const placeLng = element.lon ?? element.center?.lon;

    if (!Number.isFinite(placeLat) || !Number.isFinite(placeLng)) {
      continue;
    }

    const key = `${name.toLowerCase()}-${placeLat.toFixed(5)}-${placeLng.toFixed(5)}`;
    if (seen.has(key)) continue;
    seen.add(key);

    const specialty = [
      tags['healthcare:speciality'],
      tags['healthcare:specialty'],
    ].filter(Boolean).join(', ');

    const confirmed = hasGynecologyEvidence(tags);
    const type = facilityType(tags);

    doctors.push({
      id: `osm-${element.type}-${element.id}`,
      source: 'osm',
      name,
      facilityType: type,
      specialty: confirmed
        ? (specialty || 'Gynecology / Women’s Healthcare indicated in map data')
        : `${type} — gynecology specialty not confirmed in map data`,
      gynecologyListed: confirmed,
      address: formatAddress(tags),
      lat: placeLat,
      lng: placeLng,
      distanceKm: distanceKm(lat, lng, placeLat, placeLng),
      rating: null,
      reviewCount: 0,
      isOpen: null,
      phone: tags.phone || tags['contact:phone'] || '',
      website: tags.website || tags['contact:website'] || '',
      openingHours: tags.opening_hours || '',
      mapsUrl: buildGoogleMapsDirectionsUrl(
        lat, lng, placeLat, placeLng, name
      ),
    });
  }

  // Put facilities explicitly mentioning gynecology first.
  return doctors
    .sort((a, b) => {
      if (a.gynecologyListed !== b.gynecologyListed) {
        return a.gynecologyListed ? -1 : 1;
      }
      return (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999);
    })
    .slice(0, 30);
}

export async function fetchRealNearbyGynecologists(lat, lng) {
  try {
    const doctors = await fetchNearbyFromOpenStreetMap(lat, lng);

    return {
      source: 'osm',
      doctors,
      warning: doctors.length
        ? 'Listings come from OpenStreetMap. A hospital is not confirmed to have a gynecologist unless its map record identifies that specialty. Please call to verify services and availability.'
        : 'No hospitals or clinics were listed in OpenStreetMap around this location. The free directory may be incomplete. Try a nearby town or check the map.',
      needsGoogleKey: false,
    };
  } catch (error) {
    return {
      source: 'none',
      doctors: [],
      warning: error.message || 'Could not load hospitals. Please try again.',
      needsGoogleKey: false,
    };
  }
}