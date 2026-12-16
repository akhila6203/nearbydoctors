

import { useEffect, useState } from "react";
import {
  LocateFixed,
  MapPin,
  Search,
  X,
  Info,
} from "lucide-react";

import { useLocationContext } from "../context/LocationContext";
import {
  POPULAR_AREAS,
  STATE_CAPITALS,
  searchPlaceSuggestions
} from "../services/locationService";

export default function LocationPopup() {
  const {
    popupOpen,
    closePopup,
    location,
    searchLocation,
    detectLocation,
    applyLocation,
    busy,
    error,
    setError,
  } = useLocationContext();

  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
const [suggestionsLoading, setSuggestionsLoading] = useState(false);

  useEffect(() => {
    if (!popupOpen) return;

    setQuery("");
    setError("");

    const onKey = (e) => {
      if (e.key === "Escape") closePopup();
    };

    window.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener("keydown", onKey);
    };
  }, [popupOpen, closePopup, setError]);


  // Live location suggestions
useEffect(() => {
  const q = query.trim();

  if (!popupOpen || q.length < 3) {
    setSuggestions([]);
    setSuggestionsLoading(false);
    return;
  }

  const controller = new AbortController();

  const timer = setTimeout(async () => {
    setSuggestionsLoading(true);

    try {
      const results = await searchPlaceSuggestions(
        q,
        controller.signal
      );

      setSuggestions(results);
    } catch (error) {
      if (error.name !== "AbortError") {
        setSuggestions([]);
      }
    } finally {
      if (!controller.signal.aborted) {
        setSuggestionsLoading(false);
      }
    }
  }, 400);

  return () => {
    clearTimeout(timer);
    controller.abort();
  };
}, [query, popupOpen]);


  if (!popupOpen) return null;

  const submit = (e) => {
    e.preventDefault();

    if (!query.trim()) {
      setError("Please enter your area name or pincode.");
      return;
    }

    searchLocation(query.trim());
  };

  const selectSuggestion = (place) => {
  applyLocation({
    label: place.label,
    pincode: place.pincode,
    lat: place.lat,
    lng: place.lng
  });

  setSuggestions([]);
  setQuery("");
  closePopup();
};

  const handlePopularArea = (area) => {
    applyLocation({
      label: area.label,
      pincode: area.pincode,
      lat: area.lat,
      lng: area.lng,
    });

    closePopup();
  };

  return (
    <div
      className="fixed inset-0 z-[100]"
      role="dialog"
      aria-modal="true"
      aria-label="Choose your location"
    >
      {/* Background overlay */}
      <button
        type="button"
        aria-label="Close location popup"
        onClick={closePopup}
        className="absolute inset-0 h-full w-full cursor-default bg-navy/40 backdrop-blur-[2px]"
      />

      {/* LEFT EDGE LOCATION POPUP */}
      <div
        className="
          absolute left-0 top-0 z-10
          flex h-[100dvh]
          w-full flex-col
          overflow-hidden
          bg-white shadow-2xl

          sm:w-[420px]
          md:w-[440px]
          lg:w-[460px]
          xl:w-[500px]

          rounded-none
          sm:rounded-r-1xl
        "
      >
        {/* TOP HEADER */}
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-100 bg-white px-5 py-5 sm:px-6 sm:py-6">

          <div>
            <div className="mb-2 flex items-center gap-2">
              <MapPin size={21} className="text-brand-700" />

              <span className="text-xs font-bold uppercase tracking-wider text-brand-700">
                NearBy Doctors
              </span>
            </div>

            <h2 className="text-xl font-extrabold text-navy sm:text-2xl">
              Enter your location
            </h2>

            <p className="mt-1 text-sm leading-6 text-slate-600">
              Find doctors and clinics near your location.
            </p>
          </div>

          <button
            type="button"
            onClick={closePopup}
            aria-label="Close popup"
            className="shrink-0 rounded-full p-2 text-slate-500 transition hover:bg-slate-100 hover:text-navy"
          >
            <X size={23} />
          </button>
        </div>

        {/* SCROLLABLE CONTENT */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6">

          {/* LOCATION SEARCH */}
          <form onSubmit={submit} className="relative">
            <label
              htmlFor="location-search"
              className="mb-2 block text-sm font-bold text-navy"
            >
              Search your area or pincode
            </label>

            <div className="flex flex-row items-stretch gap-2">

              <div className="relative w-full">
                <Search
                  size={20}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="location-search"
                  type="text"
                  autoFocus
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setError("");
                  }}
                  placeholder="Enter area name / pincode"
                  className="field pl-12"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="btn-primary flex shrink-0 items-center justify-center gap-2 px-3 disabled:opacity-60"
              >
                <Search size={18} />
                {busy ? "..." : "Search"}
              </button>
            </div>
                        {query.trim().length >= 3 && (
              <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">

                {suggestionsLoading && (
                  <p className="px-4 py-3 text-sm text-slate-500">
                    Searching locations...
                  </p>
                )}

                {!suggestionsLoading && suggestions.length > 0 && (
                  <div className="max-h-64 overflow-y-auto">
                    {suggestions.map((place, index) => (
                      <button
                        key={`${place.label}-${index}`}
                        type="button"
                        onClick={() => selectSuggestion(place)}
                        className="flex w-full items-start gap-3 border-b border-slate-100 px-4 py-3 text-left transition last:border-0 hover:bg-brand-50"
                      >
                        <MapPin
                          size={19}
                          className="mt-1 shrink-0 text-brand-700"
                        />

                        <span className="min-w-0">
                          <span className="block font-semibold text-navy">
                            {place.label}
                          </span>

                          {place.pincode && (
                            <span className="mt-0.5 block text-xs text-slate-500">
                              Pincode: {place.pincode}
                            </span>
                          )}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {!suggestionsLoading && suggestions.length === 0 && (
                  <p className="px-4 py-3 text-sm text-slate-500">
                    No matching locations found.
                  </p>
                )}
              </div>
            )}
          </form>


          {/* POPULAR CITIES */}
          <div className="mt-5">

            <div className="mb-3">
              <h3 className="text-sm font-bold text-navy">
                Popular Cities
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Explore doctors in popular cities
              </p>
            </div>

            <div className="flex flex-wrap gap-2">

              {STATE_CAPITALS.map((city) => (
                <button
                  key={city.label}
                  type="button"
                  disabled={busy}
                  onClick={() => handlePopularArea(city)}
                  className="
                    inline-flex items-center
                    rounded-full
                    border border-[#cbdcf0]
                    bg-[#edf4fc]
                    px-3.5 py-2
                    text-sm font-semibold
                    text-[#12345b]
                    transition-all duration-200
                    hover:border-[#8bcbb0]
                    hover:bg-[#e8f7ef]
                    hover:text-[#087b62]
                    disabled:opacity-50
                  "
                >
                  {city.label}
                </button>
              ))}

            </div>
          </div>


          {/* GPS LOCATION */}
          <button
            type="button"
            onClick={detectLocation}
            disabled={busy}
            className="
              mt-4 flex w-full items-center justify-center gap-2
              rounded-xl border border-brand-200
              bg-brand-50 px-4 py-3.5
              font-bold text-brand-800
              transition hover:border-brand-500
              hover:bg-brand-100
              disabled:opacity-60
            "
          >
            <LocateFixed size={21} />

            {busy
              ? "Detecting location..."
              : "Use my current location"}
          </button>

          {/* ERROR MESSAGE */}
          {error && (
            <p
              className="mt-3 rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
              role="alert"
            >
              {error}
            </p>
          )}

          {/* CURRENT LOCATION */}
          <div className="mt-5 rounded-xl border border-brand-100 bg-brand-50/60 p-4">

            <div className="flex items-start gap-3">

              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-brand-700 shadow-sm">
                <MapPin size={21} />
              </div>

              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Your selected location
                </p>

                <p className="mt-1 break-words font-bold text-navy">
                  {location.label}
                </p>

                {location.pincode && (
                  <p className="mt-1 text-sm text-slate-600">
                    Pincode: {location.pincode}
                  </p>
                )}
              </div>

            </div>
          </div>

          {/* POPULAR AREAS */}
          <div className="mt-6">

            <div className="flex items-center justify-between gap-2">
              <h3 className="font-bold text-navy">
                Popular areas
              </h3>

              <span className="text-xs font-medium text-slate-400">
                Select an area
              </span>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">

              {POPULAR_AREAS.map((area) => (
                <button
                  key={area.label}
                  type="button"
                  disabled={busy}
                  onClick={() => handlePopularArea(area)}
                  className="
                    inline-flex items-center gap-1.5
                    rounded-full border border-slate-200
                    bg-white px-3 py-2
                    text-sm font-medium text-slate-700
                    transition
                    hover:border-brand-500
                    hover:bg-brand-50
                    hover:text-brand-800
                    disabled:opacity-50
                  "
                >
                  <MapPin
                    size={15}
                    className="shrink-0 text-brand-700"
                  />

                  {area.label}
                </button>
              ))}

            </div>
          </div>

        </div>

        {/* BOTTOM STICKY INFORMATION */}
        <div
          className="
            flex shrink-0 items-start gap-3
            border-t border-slate-200
            bg-slate-50 px-5 py-4
            sm:px-6 sm:py-5
          "
        >
          <Info
            size={20}
            className="mt-0.5 shrink-0 text-brand-700"
          />

          <p className="text-xs leading-6 text-slate-600 sm:text-sm">
            Select your area or pincode to find nearby doctors.
            You can change your location anytime to explore
            doctors in another city.
          </p>
        </div>

      </div>
    </div>
  );
}






