
import { loadGoogleMaps } from "./googleMapsLoader";

function distanceKm(origin, destination) {
  const rad = (value) => (value * Math.PI) / 180;

  const dLat = rad(destination.lat - origin.lat);
  const dLng = rad(destination.lng - origin.lng);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(origin.lat)) *
      Math.cos(rad(destination.lat)) *
      Math.sin(dLng / 2) ** 2;

  return (
    6371 *
    2 *
    Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  );
}

export async function fetchNearbyDoctors(location, radius = 10000) {
  const lat = Number(location?.lat);
  const lng = Number(location?.lng);

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return [];
  }

  const maps = await loadGoogleMaps();

  const { Place, SearchNearbyRankPreference } =
    await maps.importLibrary("places");

  const safeRadius = Math.min(
    Math.max(Number(radius) || 10000, 1000),
    50000
  );

  const request = {
    fields: [
      "id",
      "displayName",
      "formattedAddress",
      "location",
      "googleMapsURI",
      "nationalPhoneNumber",
      "websiteURI",
      "rating",
      "userRatingCount",
      "primaryTypeDisplayName"
    ],

    locationRestriction: {
      center: { lat, lng },
      radius: safeRadius
    },

    includedPrimaryTypes: ["doctor"],
    maxResultCount: 20,
    rankPreference: SearchNearbyRankPreference.DISTANCE
  };

  const response = await Place.searchNearby(request);
  const places = response.places || [];

  function getPlaceName(place) {
  return typeof place.displayName === "string"
    ? place.displayName
    : place.displayName?.text || "";
}

function isIndividualDoctor(place) {
  const name = getPlaceName(place).trim();

  // Individual doctor names generally include Dr. / Doctor
  return /^(dr\.?|doctor)\s+/i.test(name);
}

function getAddressPart(place, types) {
  const component = place.addressComponents?.find((item) =>
    types.some((type) => item.types.includes(type))
  );

  return component?.longText || "";
}

 return places
  .filter((place) => place.location && isIndividualDoctor(place))
  .map((place) => {
      const point = {
        lat: place.location.lat(),
        lng: place.location.lng()
      };

      
const name =
  typeof place.displayName === "string"
    ? place.displayName
    : place.displayName?.text || "Doctor";

const speciality =
  typeof place.primaryTypeDisplayName === "string"
    ? place.primaryTypeDisplayName
    : place.primaryTypeDisplayName?.text || "Doctor";

return {
  id: place.id,
  name,
  clinic: name,
  speciality,
  category: "Doctor",

  address: place.formattedAddress || "Address unavailable",

city:
  getAddressPart(place, ["locality", "postal_town"]) ||
  getAddressPart(place, ["administrative_area_level_2"]) ||
  getAddressPart(place, ["administrative_area_level_1"]),

area:
  getAddressPart(place, [
    "sublocality_level_1",
    "sublocality",
    "neighborhood"
  ]),

  lat: point.lat,
  lng: point.lng,

  phone: place.nationalPhoneNumber || "",
  website: place.websiteURI || "",
  rating: place.rating ?? null,
  reviews: place.userRatingCount ?? null,

  distance: distanceKm({ lat, lng }, point),

  source: "google",
  mapUrl: place.googleMapsURI || "",
  directionsUrl:
    `https://www.google.com/maps/dir/?api=1&destination=${point.lat},${point.lng}`
};

    })
    .sort((a, b) => a.distance - b.distance);
}
