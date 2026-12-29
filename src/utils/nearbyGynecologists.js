// Live exact-location detection + real nearby gynecologist lookup.
// Primary source: Google Maps Places API (requires VITE_GOOGLE_MAPS_API_KEY).
// Automatic zero-key fallback: OpenStreetMap Overpass API + direct Google Maps links.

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
  if (km < 1) return `${Math.max(50, Math.round(km * 1000))} m away`;
  if (km < 100) return `${km.toFixed(1)} km away`;
  return `${Math.round(km)} km away`;
}

export function buildGoogleMapsSearchUrl(lat, lng, query = 'gynecologist') {
  if (Number.isFinite(lat) && Number.isFinite(lng)) {
    return `https://www.google.com/maps/search/${encodeURIComponent(query)}/@${lat},${lng},14z`;
  }
  return `https://www.google.com/maps/search/${encodeURIComponent(query + ' near me')}`;
}

export function buildGoogleMapsDirectionsUrl(userLat, userLng, destLat, destLng, name = '') {
  if (
    Number.isFinite(userLat) &&
    Number.isFinite(userLng) &&
    Number.isFinite(destLat) &&
    Number.isFinite(destLng)
  ) {
    return `https://www.google.com/maps/dir/?api=1&origin=${userLat},${userLng}&destination=${destLat},${destLng}&travelmode=driving`;
  }
  return `https://www.google.com/maps/search/${encodeURIComponent(name || 'gynecologist')}`;
}

// High-accuracy browser GPS detection
export function detectExactLocation() {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject(new Error('Geolocation is not supported by your browser.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: Math.round(position.coords.accuracy || 0),
        });
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          reject(
            new Error(
              'Location access was denied. Please allow location permission in your browser settings and try again.'
            )
          );
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          reject(new Error('Unable to determine your exact location right now. Please try again.'));
        } else if (error.code === error.TIMEOUT) {
          reject(new Error('Location request timed out. Make sure GPS/location is turned on and retry.'));
        } else {
          reject(new Error('Could not detect your location. Please try again.'));
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 0,
      }
    );
  });
}

// Reverse-geocode exact coordinates to a human-readable street/area/city label
export async function reverseGeocodeExact(lat, lng) {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=16&addressdetails=1`
    );
    if (!res.ok) throw new Error('Reverse geocode failed');
    const data = await res.json();
    const addr = data?.address || {};
    const parts = [
      addr.neighbourhood || addr.suburb || addr.road,
      addr.city_district || addr.town || addr.village || addr.city,
      addr.state,
      addr.postcode,
    ].filter(Boolean);

    const unique = parts.filter((val, idx, arr) => arr.indexOf(val) === idx);
    return unique.length > 0
      ? unique.join(', ')
      : `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  } catch {
    return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  }
}

// Dynamic Google Maps JS SDK loader (places library)
let googleMapsPromise = null;

function loadGoogleMapsSDK(apiKey) {
  if (window.google?.maps?.places) {
    return Promise.resolve(window.google.maps);
  }
  if (googleMapsPromise) return googleMapsPromise;

  googleMapsPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(
      apiKey
    )}&libraries=places`;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (window.google?.maps?.places) {
        resolve(window.google.maps);
      } else {
        googleMapsPromise = null;
        reject(new Error('Google Maps Places library failed to initialize.'));
      }
    };
    script.onerror = () => {
      googleMapsPromise = null;
      reject(new Error('Could not load Google Maps API. Check your API key and network.'));
    };
    document.head.appendChild(script);
  });

  return googleMapsPromise;
}

// Fetch real nearby gynecologists using Google Maps Places API ranked strictly by distance
export async function fetchNearbyFromGooglePlaces(lat, lng, apiKey) {
  const maps = await loadGoogleMapsSDK(apiKey);
  const service = new maps.places.PlacesService(document.createElement('div'));
  const origin = new maps.LatLng(lat, lng);

  const rawResults = await new Promise((resolve, reject) => {
    service.nearbySearch(
      {
        location: origin,
        rankBy: maps.places.RankBy.DISTANCE,
        keyword: 'gynecologist',
      },
      (results, status) => {
        if (status === maps.places.PlacesServiceStatus.OK && Array.isArray(results)) {
          resolve(results);
        } else if (status === maps.places.PlacesServiceStatus.ZERO_RESULTS) {
          resolve([]);
        } else {
          reject(new Error(`Google Places status: ${status}`));
        }
      }
    );
  });

  const top = rawResults.slice(0, 12);

  // Enrich top 8 results with phone number & official Google Maps URL
  const enriched = await Promise.all(
    top.map(
      (place, idx) =>
        new Promise((resolve) => {
          const pLat = place.geometry?.location?.lat?.();
          const pLng = place.geometry?.location?.lng?.();
          const dist = distanceKm(lat, lng, pLat, pLng);

          const base = {
            id: place.place_id || `gm-${idx}`,
            source: 'google',
            name: place.name || 'Gynecology Clinic',
            address: place.vicinity || 'Address available on Google Maps',
            lat: pLat,
            lng: pLng,
            distanceKm: dist,
            rating: typeof place.rating === 'number' ? place.rating : null,
            reviewCount:
              typeof place.user_ratings_total === 'number' ? place.user_ratings_total : 0,
            isOpen:
              typeof place.opening_hours?.isOpen === 'function'
                ? place.opening_hours.isOpen()
                : typeof place.opening_hours?.open_now === 'boolean'
                ? place.opening_hours.open_now
                : null,
            phone: '',
            website: '',
            mapsUrl: buildGoogleMapsDirectionsUrl(lat, lng, pLat, pLng, place.name),
            specialty: 'Gynecology & Women’s Care',
          };

          if (!place.place_id || idx >= 8) {
            resolve(base);
            return;
          }

          service.getDetails(
            {
              placeId: place.place_id,
              fields: ['formatted_phone_number', 'formatted_address', 'url', 'website'],
            },
            (detail, dStatus) => {
              if (dStatus === maps.places.PlacesServiceStatus.OK && detail) {
                resolve({
                  ...base,
                  address: detail.formatted_address || base.address,
                  phone: detail.formatted_phone_number || '',
                  website: detail.website || '',
                  mapsUrl: detail.url || base.mapsUrl,
                });
              } else {
                resolve(base);
              }
            }
          );
        })
    )
  );

  return enriched.sort((a, b) => (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999));
}

// Automatic zero-key fallback using live OpenStreetMap Overpass API
async function queryOverpass(lat, lng, radiusMeters) {
  const query = `
    [out:json][timeout:15];
    (
      node["healthcare:speciality"~"gynaecolog|gynecolog|obstetric|matern",i](around:${radiusMeters},${lat},${lng});
      way["healthcare:speciality"~"gynaecolog|gynecolog|obstetric|matern",i](around:${radiusMeters},${lat},${lng});
      node["amenity"~"clinic|doctors|hospital"]["name"~"gyn|women|matern|obg|ladies|mother",i](around:${radiusMeters},${lat},${lng});
      way["amenity"~"clinic|doctors|hospital"]["name"~"gyn|women|matern|obg|ladies|mother",i](around:${radiusMeters},${lat},${lng});
    );
    out center 25;
  `;

  const res = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
    body: `data=${encodeURIComponent(query)}`,
  });
  if (!res.ok) throw new Error('Overpass API request failed');
  const data = await res.json();
  return Array.isArray(data?.elements) ? data.elements : [];
}

function formatOsmAddress(tags = {}) {
  const parts = [
    tags['addr:housenumber'],
    tags['addr:street'],
    tags['addr:suburb'] || tags['addr:neighbourhood'],
    tags['addr:city'] || tags['addr:town'],
    tags['addr:postcode'],
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(', ') : '';
}

export async function fetchNearbyFromOpenStreetMap(lat, lng) {
  // Automatically expand internally (no manual radius buttons needed for the user)
  const radii = [5000, 15000, 25000];
  let elements = [];

  for (const r of radii) {
    elements = await queryOverpass(lat, lng, r);
    if (elements.length >= 3) break;
  }

  const seen = new Set();
  const mapped = [];

  for (const el of elements) {
    const tags = el.tags || {};
    const name = tags.name || tags['name:en'] || '';
    if (!name) continue;

    const eLat = el.lat ?? el.center?.lat;
    const eLng = el.lon ?? el.center?.lon;
    if (!Number.isFinite(eLat) || !Number.isFinite(eLng)) continue;

    const dedupeKey = name.trim().toLowerCase();
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    const dist = distanceKm(lat, lng, eLat, eLng);
    mapped.push({
      id: `osm-${el.type}-${el.id}`,
      source: 'osm',
      name,
      address: formatOsmAddress(tags) || 'View full address in Google Maps',
      lat: eLat,
      lng: eLng,
      distanceKm: dist,
      rating: null,
      reviewCount: 0,
      isOpen: null,
      phone: tags.phone || tags['contact:phone'] || '',
      website: tags.website || tags['contact:website'] || '',
      openingHours: tags.opening_hours || '',
      mapsUrl: buildGoogleMapsDirectionsUrl(lat, lng, eLat, eLng, name),
      specialty: tags['healthcare:speciality']
        ? tags['healthcare:speciality'].replace(/;/g, ', ')
        : tags.amenity === 'hospital'
        ? 'Hospital / Women’s Care'
        : 'Gynecology & Women’s Clinic',
    });
  }

  return mapped
    .sort((a, b) => (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999))
    .slice(0, 12);
}

// Unified loader: tries Google Maps Places API when configured, then falls back to live OSM data
export async function fetchRealNearbyGynecologists(lat, lng) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim();

  if (apiKey) {
    try {
      const places = await fetchNearbyFromGooglePlaces(lat, lng, apiKey);
      return { source: 'google', doctors: places, warning: '' };
    } catch (error) {
      try {
        const osmPlaces = await fetchNearbyFromOpenStreetMap(lat, lng);
        return {
          source: 'osm',
          doctors: osmPlaces,
          warning: `Google Maps lookup failed (${error.message}). Showing live OpenStreetMap results instead.`,
        };
      } catch {
        return {
          source: 'none',
          doctors: [],
          warning: error.message,
        };
      }
    }
  }

  try {
    const osmPlaces = await fetchNearbyFromOpenStreetMap(lat, lng);
    return {
      source: 'osm',
      doctors: osmPlaces,
      warning: '',
      needsGoogleKey: true,
    };
  } catch {
    return {
      source: 'none',
      doctors: [],
      warning: 'Live clinic directory could not be reached. Use Google Maps directly below.',
      needsGoogleKey: true,
    };
  }
}
