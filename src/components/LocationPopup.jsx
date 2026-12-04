

import { useEffect, useState } from "react";
import {
  LocateFixed,
  MapPin,
  Search,
  X,
  Info,
} from "lucide-react";

import { useLocationContext } from "../context/LocationContext";
import { POPULAR_AREAS } from "../services/locationService";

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

  if (!popupOpen) return null;

  const submit = (e) => {
    e.preventDefault();

    if (!query.trim()) {
      setError("Please enter your area name or pincode.");
      return;
    }

    searchLocation(query.trim());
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
          <form onSubmit={submit}>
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
          </form>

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










// import { useEffect, useState } from "react";
// import { LocateFixed, MapPin, Search, X } from "lucide-react";
// import { useLocationContext } from "../context/LocationContext";
// import { POPULAR_AREAS } from "../services/locationService";

// /** Popup opened from the top-header location. Only asks for location (area / pincode / GPS). */
// export default function LocationPopup() {
//   const { popupOpen, closePopup, location, searchLocation, detectLocation, applyLocation, busy, error, setError } = useLocationContext();
//   const [query, setQuery] = useState("");

//   useEffect(() => {
//     if (!popupOpen) return undefined;
//     setQuery("");
//     const onKey = (e) => e.key === "Escape" && closePopup();
//     window.addEventListener("keydown", onKey);
//     return () => window.removeEventListener("keydown", onKey);
//   }, [popupOpen]); // eslint-disable-line react-hooks/exhaustive-deps

//   if (!popupOpen) return null;

//   const submit = (e) => {
//     e.preventDefault();
//     searchLocation(query);
//   };

//   return (
//     <div className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-label="Choose your location">
//       <button aria-label="Close" onClick={closePopup} className="absolute inset-0 h-full w-full cursor-default bg-navy/40" />
//       <div className="popup-panel absolute left-0 right-0 top-0 max-h-[100dvh] overflow-y-auto rounded-b-2xl bg-white p-5 shadow-soft sm:left-6 sm:right-auto sm:top-[72px] sm:w-[500px] sm:rounded-2xl lg:left-8">
//         <div className="flex items-start justify-between gap-4">
//           <div>
//             <h2 className="text-xl font-extrabold text-navy">Enter your location</h2>
//             <p className="mt-1 text-slate-600">Type your area name or pincode to see doctors near you.</p>
//           </div>
//           <button onClick={closePopup} aria-label="Close popup" className="rounded-full p-2 text-slate-500 hover:bg-slate-100"><X size={22} /></button>
//         </div>

//         <form onSubmit={submit} className="mt-5 flex flex-col gap-3 sm:flex-row">
//           <div className="relative flex-1">
//             <Search size={20} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
//             <input
//               autoFocus
//               value={query}
//               onChange={(e) => { setQuery(e.target.value); setError(""); }}
//               placeholder="Type your area name / pincode"
//               className="field pl-12"
//               aria-label="Area name or pincode"
//             />
//           </div>
//           <button type="submit" disabled={busy} className="btn-primary disabled:opacity-60">{busy ? "Searching..." : "Search"}</button>
//         </form>

//         <button onClick={detectLocation} disabled={busy} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 font-semibold text-brand-800 transition hover:bg-brand-100 disabled:opacity-60">
//           <LocateFixed size={20} /> Use my current location
//         </button>

//         {error && <p className="mt-3 rounded-lg bg-red-50 px-4 py-3 font-medium text-red-700" role="alert">{error}</p>}

//         <p className="mt-4 text-slate-600">
//           <span className="font-semibold text-navy">Current location: </span>
//           {location.label}{location.pincode ? ` - ${location.pincode}` : ""}
//         </p>

//         <div className="mt-4 border-t border-slate-100 pt-4">
//           <p className="font-semibold text-navy">Popular areas</p>
//           <div className="mt-3 flex flex-wrap gap-2">
//             {POPULAR_AREAS.map((area) => (
//               <button key={area.label} onClick={() => applyLocation({ label: area.label, pincode: area.pincode, lat: area.lat, lng: area.lng })} className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-slate-700 transition hover:border-brand-500 hover:bg-brand-50">
//                 <MapPin size={16} className="text-brand-700" />{area.label}
//               </button>
//             ))}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }
