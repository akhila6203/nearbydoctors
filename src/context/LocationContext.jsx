import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState
} from "react";

import {
  geocodePlace,
  getBrowserLocation,
  isPincode,
  loadDoctors,
  reverseGeocode,
  withDistance
} from "../services/locationService";

import { sampleDoctors } from "../data/doctors";

const LocationContext = createContext(null);

const INITIAL_LOCATION = {
  label: "Detecting your location...",
  pincode: ""
};

export function LocationProvider({ children }) {
  const autoLocationRequested = useRef(false);

  const [location, setLocation] = useState(INITIAL_LOCATION);
  const [popupOpen, setPopupOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [allDoctors, setAllDoctors] = useState([]);
  const [doctorsLoading, setDoctorsLoading] = useState(true);

  useEffect(() => {
    loadDoctors()
      .then(setAllDoctors)
      .catch(() => setAllDoctors(sampleDoctors))
      .finally(() => setDoctorsLoading(false));
  }, []);

  // Calculate distance only when actual coordinates are available.
  const doctors = useMemo(() => {
    const hasCoordinates =
      Number.isFinite(location.lat) &&
      Number.isFinite(location.lng);

    if (!hasCoordinates) {
      return allDoctors.map((doctor) => ({
        ...doctor,
        distance: undefined
      }));
    }

    return withDistance(allDoctors, location);
  }, [allDoctors, location]);

  const applyLocation = useCallback((next) => {
    setLocation(next);
    setError("");
    setPopupOpen(false);
  }, []);

  // Manual location search
  const searchLocation = useCallback(async (query) => {
    const q = query.trim();

    if (!q) {
      setError("Please enter your area or pincode.");
      return false;
    }

    if (/^\d+$/.test(q) && !isPincode(q)) {
      setError("Pincode must be 6 digits.");
      return false;
    }

    setBusy(true);
    setError("");

    try {
      const result = await geocodePlace(q);
      applyLocation(result);
      return true;
    } catch (e) {
      setError(e.message || "Unable to search this location.");
      return false;
    } finally {
      setBusy(false);
    }
  }, [applyLocation]);

  // Get fresh GPS location
  const detectLocation = useCallback(async () => {
    setBusy(true);
    setError("");

    try {
      const point = await getBrowserLocation();
      const place = await reverseGeocode(point);

      applyLocation({
        ...place,
        ...point
      });

      return true;
    } catch (e) {
      setError(e.message || "Unable to detect your location.");

      // Do not show a fake Hyderabad location when GPS fails.
      setLocation((current) => {
        const hasCoordinates =
          Number.isFinite(current.lat) &&
          Number.isFinite(current.lng);

        return hasCoordinates
          ? current
          : {
              label: "Location unavailable — select your location",
              pincode: ""
            };
      });

      return false;
    } finally {
      setBusy(false);
    }
  }, [applyLocation]);

  // Automatically request GPS when the website opens.
  useEffect(() => {
    if (autoLocationRequested.current) return;

    autoLocationRequested.current = true;
    detectLocation();
  }, [detectLocation]);

  const openPopup = useCallback(() => {
    setPopupOpen(true);
  }, []);

  const closePopup = useCallback(() => {
    setPopupOpen(false);
    setError("");
  }, []);

  const value = {
    location,
    doctors,
    doctorsLoading,
    busy,
    error,
    setError,
    popupOpen,
    openPopup,
    closePopup,
    applyLocation,
    searchLocation,
    detectLocation
  };

  return (
    <LocationContext.Provider value={value}>
      {children}
    </LocationContext.Provider>
  );
}

export const useLocationContext = () => {
  const ctx = useContext(LocationContext);

  if (!ctx) {
    throw new Error(
      "useLocationContext must be used inside LocationProvider"
    );
  }

  return ctx;
};











// import {
//   createContext,
//   useCallback,
//   useContext,
//   useEffect,
//   useMemo,
//   useRef,
//   useState
// } from "react";
// import {
//   DEFAULT_LOCATION, geocodePlace, getBrowserLocation, isPincode,
//   loadDoctors, reverseGeocode, withDistance
// } from "../services/locationService";
// import { sampleDoctors } from "../data/doctors";

// // const STORAGE_KEY = "nd_location";
// const LocationContext = createContext(null);

// // const readSaved = () => {
// //   try {
// //     const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
// //     return saved && typeof saved.lat === "number" ? saved : DEFAULT_LOCATION;
// //   } catch {
// //     return DEFAULT_LOCATION;
// //   }
// // };

// export function LocationProvider({ children }) {
//   const autoLocationRequested = useRef(false);
//   // const [location, setLocation] = useState(readSaved);
//   const [location, setLocation] = useState(DEFAULT_LOCATION);
//   const [popupOpen, setPopupOpen] = useState(false);
//   const [busy, setBusy] = useState(false);
//   const [error, setError] = useState("");
//   const [allDoctors, setAllDoctors] = useState([]);
//   const [doctorsLoading, setDoctorsLoading] = useState(true);

//   useEffect(() => {
//     loadDoctors()
//       .then(setAllDoctors)
//       .catch(() => setAllDoctors(sampleDoctors))
//       .finally(() => setDoctorsLoading(false));
//   }, []);

//   // useEffect(() => {
//   //   try { localStorage.setItem(STORAGE_KEY, JSON.stringify(location)); } catch { /* ignore */ }
//   // }, [location]);

//   // Doctors with distance from the selected location, nearest first
//   const doctors = useMemo(() => withDistance(allDoctors, location), [allDoctors, location]);

//   const applyLocation = useCallback((next) => {
//     setLocation(next);
//     setError("");
//     setPopupOpen(false);
//   }, []);

//   const searchLocation = useCallback(async (query) => {
//     const q = query.trim();
//     if (!q) { setError("Please enter your area or pincode."); return false; }
//     if (/^\d+$/.test(q) && !isPincode(q)) { setError("Pincode must be 6 digits."); return false; }
//     setBusy(true);
//     setError("");
//     try {
//       applyLocation(await geocodePlace(q));
//       return true;
//     } catch (e) {
//       setError(e.message);
//       return false;
//     } finally {
//       setBusy(false);
//     }
//   }, [applyLocation]);

//   const detectLocation = useCallback(async () => {
//     setBusy(true);
//     setError("");
//     try {
//       const point = await getBrowserLocation();
//       const place = await reverseGeocode(point);
//       applyLocation({ ...place, ...point });
//       return true;
//     } catch (e) {
//       setError(e.message);
//       return false;
//     } finally {
//       setBusy(false);
//     }
//   }, [applyLocation]);

//   // Request browser location when the website opens
// useEffect(() => {
//   if (autoLocationRequested.current) return;

//   autoLocationRequested.current = true;

//   detectLocation();
// }, [detectLocation]);


//   const value = {
//     location, doctors, doctorsLoading, busy, error, setError,
//     popupOpen, openPopup: () => setPopupOpen(true), closePopup: () => { setPopupOpen(false); setError(""); },
//     applyLocation, searchLocation, detectLocation
//   };

//   return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
// }

// export const useLocationContext = () => {
//   const ctx = useContext(LocationContext);
//   if (!ctx) throw new Error("useLocationContext must be used inside LocationProvider");
//   return ctx;
// };





