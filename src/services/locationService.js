import { sampleDoctors } from "../data/doctors";

const NOMINATIM = "https://nominatim.openstreetmap.org";

export const DEFAULT_LOCATION = {
  label: "Hyderabad, Telangana",
  pincode: "",
  lat: 17.385,
  lng: 78.4867
};

// Quick-pick areas shown inside the location popup (no network needed)
export const POPULAR_AREAS = [
  { label: "Badangpet, Hyderabad", pincode: "500058", lat: 17.2987, lng: 78.5008 },
  { label: "Banjara Hills, Hyderabad", pincode: "500034", lat: 17.4156, lng: 78.4347 },
  { label: "Madhapur, Hyderabad", pincode: "500081", lat: 17.4483, lng: 78.3915 },
  { label: "Gachibowli, Hyderabad", pincode: "500032", lat: 17.4401, lng: 78.3489 },
  { label: "Kukatpally, Hyderabad", pincode: "500072", lat: 17.4948, lng: 78.3996 },
  { label: "Secunderabad", pincode: "500003", lat: 17.4399, lng: 78.4983 },
  { label: "Jayanagar, Bengaluru", pincode: "560041", lat: 12.925, lng: 77.5938 },
  { label: "Benz Circle, Vijayawada", pincode: "520010", lat: 16.5062, lng: 80.648 }
];


// Popular state capitals / major cities shown below location search
export const STATE_CAPITALS = [
  { label: "Hyderabad", pincode: "", lat: 17.3850, lng: 78.4867 },
  { label: "Bengaluru", pincode: "", lat: 12.9716, lng: 77.5946 },
  { label: "Chennai", pincode: "", lat: 13.0827, lng: 80.2707 },
  { label: "Mumbai", pincode: "", lat: 19.0760, lng: 72.8777 },
  { label: "Kolkata", pincode: "", lat: 22.5726, lng: 88.3639 },
  { label: "New Delhi", pincode: "", lat: 28.6139, lng: 77.2090 },
];


export const isPincode = (value) => /^\d{6}$/.test(value.trim());

/** Browser GPS (real-time). The permission bubble is controlled by the browser. */
export function getBrowserLocation() {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) {
      reject(new Error("Geolocation is not supported by this browser."));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ lat: coords.latitude, lng: coords.longitude }),
      (error) => {
        const messages = {
          1: "Location permission was denied. Please enter your area or pincode.",
          2: "Your location is currently unavailable. Please enter your area or pincode.",
          3: "Location request timed out. Please try again."
        };
        reject(new Error(messages[error.code] || "Unable to detect your location."));
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 }
    );
  });
}

const shortLabel = (address = {}) => {
  const street = [
    address.house_number,
    address.road || address.pedestrian || address.residential
  ]
    .filter(Boolean)
    .join(" ");

  const locality =
    address.neighbourhood ||
    address.suburb ||
    address.quarter ||
    address.city_district ||
    address.village ||
    address.town ||
    "";

  const city =
    address.city ||
    address.municipality ||
    address.state_district ||
    address.county ||
    "";

  return [
    street,
    locality,
    city,
    address.state,
    address.postcode
  ]
    .filter(Boolean)
    .filter((value, index, array) => array.indexOf(value) === index)
    .join(", ");
};

/** Converts an entered area, city or 6-digit pincode into coordinates (OpenStreetMap Nominatim). */
/** Search any city, area, state, country or pincode */
export async function geocodePlace(query) {
  const q = query.trim();

  const param = isPincode(q)
    ? `postalcode=${encodeURIComponent(q)}`
    : `q=${encodeURIComponent(q)}`;

  const response = await fetch(
    `${NOMINATIM}/search?format=jsonv2&limit=1&addressdetails=1&${param}`
  );

  if (!response.ok) {
    throw new Error("Could not search that location. Please try again.");
  }

  const results = await response.json();

  if (!results.length) {
    throw new Error("No matching location found. Check the area or pincode.");
  }

  const r = results[0];

  return {
    label: shortLabel(r.address) || r.display_name || q,
    pincode: isPincode(q) ? q : r.address?.postcode || "",
    lat: Number(r.lat),
    lng: Number(r.lon)
  };
}

const PHOTON_API = "https://photon.komoot.io/api/";

/** Live location suggestions while typing */
export async function searchPlaceSuggestions(query, signal) {
  const q = query.trim();

  if (q.length < 3) return [];

  const response = await fetch(
    `${PHOTON_API}?q=${encodeURIComponent(q)}&limit=8&lang=en`,
    { signal }
  );

  if (!response.ok) {
    throw new Error("Unable to load location suggestions.");
  }

  const data = await response.json();

  return (data.features || [])
    .map((feature) => {
      const p = feature.properties || {};
      const coordinates = feature.geometry?.coordinates;

      if (!coordinates || coordinates.length < 2) return null;

      const parts = [
        p.name,
        p.city || p.district,
        p.state,
        p.country
      ].filter(Boolean);

      return {
        label: [...new Set(parts)].join(", "),
        pincode: p.postcode || "",
        lng: Number(coordinates[0]),
        lat: Number(coordinates[1])
      };
    })
    .filter(
      (item) =>
        item &&
        item.label &&
        Number.isFinite(item.lat) &&
        Number.isFinite(item.lng)
    )
    .filter(
      (item, index, list) =>
        list.findIndex((other) => other.label === item.label) === index
    );
}


/** Converts GPS coordinates into a readable place name. */
export async function reverseGeocode({ lat, lng }) {
  try {
    const response = await fetch(
      `${NOMINATIM}/reverse?format=jsonv2&addressdetails=1&zoom=18&lat=${lat}&lon=${lng}`,
      {
        headers: {
          Accept: "application/json"
        }
      }
    );

    if (!response.ok) {
      return {
        label: "Current location",
        pincode: ""
      };
    }

    const data = await response.json();

    return {
      label: shortLabel(data.address) || "Current location",
      pincode: data.address?.postcode || ""
    };
  } catch {
    return {
      label: "Current location",
      pincode: ""
    };
  }
}

export function distanceKm(a, b) {
  const rad = (n) => (n * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

/** Adds `distance` (km) from the chosen location and sorts nearest first. */
export function withDistance(doctors, location) {
  return doctors
    .map((d) => ({ ...d, distance: distanceKm(location, d) }))
    .sort((a, b) => a.distance - b.distance);
}

/**
 * Production integration: set VITE_API_BASE_URL and expose GET /api/doctors
 * returning the same fields as src/data/doctors.js. Distance is calculated in the browser.
 * Without an API, sample doctors are used.
 */
export async function loadDoctors() {
  const base = import.meta.env.VITE_API_BASE_URL;
  if (!base) return sampleDoctors;
  const response = await fetch(`${base}/api/doctors`);
  if (!response.ok) throw new Error("Unable to load doctors from the server.");
  return response.json();
}
