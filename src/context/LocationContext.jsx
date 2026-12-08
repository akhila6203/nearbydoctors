import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  distanceKm,
  geocodePlace,
  getBrowserLocation,
  isPincode,
  reverseGeocode,
} from "../services/locationService";

import { fetchNearbyDoctors } from "../services/googlePlacesService";
import { useAuth } from "./AuthContext";

const LocationContext = createContext(null);

const INITIAL_LOCATION = {
  label: "Detecting your location...",
  pincode: "",
};

// "Dr. A. Kumar" and "dr a kumar" are treated as the same doctor
const normName = (name = "") =>
  name
    .toLowerCase()
    .replace(/\bdr\b\.?/g, "")
    .replace(/[^a-z0-9]/g, "");

export function LocationProvider({ children }) {
  const autoLocationRequested = useRef(false);
  const { registeredDoctors } = useAuth();

  const [location, setLocation] = useState(INITIAL_LOCATION);
  const [popupOpen, setPopupOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [googleDoctors, setGoogleDoctors] = useState([]);
  const [doctorsLoading, setDoctorsLoading] = useState(true);

  // Load Google listings whenever the selected location changes
  useEffect(() => {
    const hasCoordinates = Number.isFinite(location.lat) && Number.isFinite(location.lng);

    if (!hasCoordinates) {
      setGoogleDoctors([]);
      setDoctorsLoading(false);
      return undefined;
    }

    let active = true;

    async function loadGoogleDoctors() {
      setDoctorsLoading(true);
      setError("");

      try {
        const results = await fetchNearbyDoctors(location, 50000);
        if (active) setGoogleDoctors(results);
      } catch (err) {
        if (active) {
          setGoogleDoctors([]);
          setError(err.message || "Unable to load nearby doctors from Google.");
        }
      } finally {
        if (active) setDoctorsLoading(false);
      }
    }

    loadGoogleDoctors();

    return () => {
      active = false;
    };
  }, [location.lat, location.lng]);

  /**
   * Final doctor list = registered doctors (own data) + Google listings.
   * If a registered doctor has the same name as a Google listing, the Google one is hidden,
   * so the doctor's own uploaded data replaces the generic Google card.
   */
  const doctors = useMemo(() => {
    const hasCoordinates = Number.isFinite(location.lat) && Number.isFinite(location.lng);

    const registered = registeredDoctors.map((doctor) => ({
      ...doctor,
      distance:
        hasCoordinates && Number.isFinite(doctor.lat) && Number.isFinite(doctor.lng)
          ? distanceKm(location, doctor)
          : undefined,
    }));

    const registeredNames = new Set(registered.map((doctor) => normName(doctor.name)));
    const google = googleDoctors.filter((doctor) => !registeredNames.has(normName(doctor.name)));

    return [...registered, ...google].sort(
      (a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity)
    );
  }, [registeredDoctors, googleDoctors, location]);

  const applyLocation = useCallback((next) => {
    setLocation(next);
    setError("");
    setPopupOpen(false);
  }, []);

  // Manual location search
  const searchLocation = useCallback(
    async (query) => {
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
    },
    [applyLocation]
  );

  // Get fresh GPS location
  const detectLocation = useCallback(async () => {
    setBusy(true);
    setError("");

    try {
      const point = await getBrowserLocation();
      const place = await reverseGeocode(point);

      applyLocation({ ...place, ...point });
      return true;
    } catch (e) {
      setError(e.message || "Unable to detect your location.");

      setLocation((current) => {
        const hasCoordinates = Number.isFinite(current.lat) && Number.isFinite(current.lng);

        return hasCoordinates
          ? current
          : { label: "Location unavailable — select your location", pincode: "" };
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

  const openPopup = useCallback(() => setPopupOpen(true), []);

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
    detectLocation,
  };

  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
}

export const useLocationContext = () => {
  const ctx = useContext(LocationContext);

  if (!ctx) {
    throw new Error("useLocationContext must be used inside LocationProvider");
  }

  return ctx;
};









// import {
//   createContext,
//   useCallback,
//   useContext,
//   useEffect,
//   // useMemo,
//   useRef,
//   useState
// } from "react";

// import {
//   geocodePlace,
//   getBrowserLocation,
//   isPincode,
//   reverseGeocode
// } from "../services/locationService";

// import { fetchNearbyDoctors } from "../services/googlePlacesService";

// const LocationContext = createContext(null);

// const INITIAL_LOCATION = {
//   label: "Detecting your location...",
//   pincode: ""
// };

// export function LocationProvider({ children }) {
//   const autoLocationRequested = useRef(false);

//   const [location, setLocation] = useState(INITIAL_LOCATION);
//   const [popupOpen, setPopupOpen] = useState(false);
//   const [busy, setBusy] = useState(false);
//   const [error, setError] = useState("");
//   const [allDoctors, setAllDoctors] = useState([]);
//   const [doctorsLoading, setDoctorsLoading] = useState(true);

//   useEffect(() => {
//   const hasCoordinates =
//     Number.isFinite(location.lat) &&
//     Number.isFinite(location.lng);

//   if (!hasCoordinates) {
//     setAllDoctors([]);
//     setDoctorsLoading(false);
//     return;
//   }

//   let active = true;

//   async function loadGoogleDoctors() {
//     setDoctorsLoading(true);
//     setError("");

//     try {
//       // const results = await fetchNearbyDoctors(location, 10000);
//       const results = await fetchNearbyDoctors(location, 50000);
//       if (active) {
//         setAllDoctors(results);
//       }
//     } catch (err) {
//       if (active) {
//         setAllDoctors([]);
//         setError(
//           err.message || "Unable to load nearby doctors from Google."
//         );
//       }
//     } finally {
//       if (active) {
//         setDoctorsLoading(false);
//       }
//     }
//   }

//   loadGoogleDoctors();

//   return () => {
//     active = false;
//   };
// }, [location.lat, location.lng]);


// const doctors = allDoctors;
//   // Calculate distance only when actual coordinates are available.
//   // const doctors = useMemo(() => {
//   //   const hasCoordinates =
//   //     Number.isFinite(location.lat) &&
//   //     Number.isFinite(location.lng);

//   //   if (!hasCoordinates) {
//   //     return allDoctors.map((doctor) => ({
//   //       ...doctor,
//   //       distance: undefined
//   //     }));
//   //   }

//   //   return withDistance(allDoctors, location);
//   // }, [allDoctors, location]);

//   const applyLocation = useCallback((next) => {
//     setLocation(next);
//     setError("");
//     setPopupOpen(false);
//   }, []);

//   // Manual location search
//   const searchLocation = useCallback(async (query) => {
//     const q = query.trim();

//     if (!q) {
//       setError("Please enter your area or pincode.");
//       return false;
//     }

//     if (/^\d+$/.test(q) && !isPincode(q)) {
//       setError("Pincode must be 6 digits.");
//       return false;
//     }

//     setBusy(true);
//     setError("");

//     try {
//       const result = await geocodePlace(q);
//       applyLocation(result);
//       return true;
//     } catch (e) {
//       setError(e.message || "Unable to search this location.");
//       return false;
//     } finally {
//       setBusy(false);
//     }
//   }, [applyLocation]);

//   // Get fresh GPS location
//   const detectLocation = useCallback(async () => {
//     setBusy(true);
//     setError("");

//     try {
//       const point = await getBrowserLocation();
//       const place = await reverseGeocode(point);

//       applyLocation({
//         ...place,
//         ...point
//       });

//       return true;
//     } catch (e) {
//       setError(e.message || "Unable to detect your location.");

//       // Do not show a fake Hyderabad location when GPS fails.
//       setLocation((current) => {
//         const hasCoordinates =
//           Number.isFinite(current.lat) &&
//           Number.isFinite(current.lng);

//         return hasCoordinates
//           ? current
//           : {
//               label: "Location unavailable — select your location",
//               pincode: ""
//             };
//       });

//       return false;
//     } finally {
//       setBusy(false);
//     }
//   }, [applyLocation]);

//   // Automatically request GPS when the website opens.
//   useEffect(() => {
//     if (autoLocationRequested.current) return;

//     autoLocationRequested.current = true;
//     detectLocation();
//   }, [detectLocation]);

//   const openPopup = useCallback(() => {
//     setPopupOpen(true);
//   }, []);

//   const closePopup = useCallback(() => {
//     setPopupOpen(false);
//     setError("");
//   }, []);

//   const value = {
//     location,
//     doctors,
//     doctorsLoading,
//     busy,
//     error,
//     setError,
//     popupOpen,
//     openPopup,
//     closePopup,
//     applyLocation,
//     searchLocation,
//     detectLocation
//   };

//   return (
//     <LocationContext.Provider value={value}>
//       {children}
//     </LocationContext.Provider>
//   );
// }

// export const useLocationContext = () => {
//   const ctx = useContext(LocationContext);

//   if (!ctx) {
//     throw new Error(
//       "useLocationContext must be used inside LocationProvider"
//     );
//   }

//   return ctx;
// };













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
//   geocodePlace,
//   getBrowserLocation,
//   isPincode,
//   loadDoctors,
//   reverseGeocode,
//   withDistance
// } from "../services/locationService";

// import { sampleDoctors } from "../data/doctors";

// const LocationContext = createContext(null);

// const INITIAL_LOCATION = {
//   label: "Detecting your location...",
//   pincode: ""
// };

// export function LocationProvider({ children }) {
//   const autoLocationRequested = useRef(false);

//   const [location, setLocation] = useState(INITIAL_LOCATION);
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

//   // Calculate distance only when actual coordinates are available.
//   const doctors = useMemo(() => {
//     const hasCoordinates =
//       Number.isFinite(location.lat) &&
//       Number.isFinite(location.lng);

//     if (!hasCoordinates) {
//       return allDoctors.map((doctor) => ({
//         ...doctor,
//         distance: undefined
//       }));
//     }

//     return withDistance(allDoctors, location);
//   }, [allDoctors, location]);

//   const applyLocation = useCallback((next) => {
//     setLocation(next);
//     setError("");
//     setPopupOpen(false);
//   }, []);

//   // Manual location search
//   const searchLocation = useCallback(async (query) => {
//     const q = query.trim();

//     if (!q) {
//       setError("Please enter your area or pincode.");
//       return false;
//     }

//     if (/^\d+$/.test(q) && !isPincode(q)) {
//       setError("Pincode must be 6 digits.");
//       return false;
//     }

//     setBusy(true);
//     setError("");

//     try {
//       const result = await geocodePlace(q);
//       applyLocation(result);
//       return true;
//     } catch (e) {
//       setError(e.message || "Unable to search this location.");
//       return false;
//     } finally {
//       setBusy(false);
//     }
//   }, [applyLocation]);

//   // Get fresh GPS location
//   const detectLocation = useCallback(async () => {
//     setBusy(true);
//     setError("");

//     try {
//       const point = await getBrowserLocation();
//       const place = await reverseGeocode(point);

//       applyLocation({
//         ...place,
//         ...point
//       });

//       return true;
//     } catch (e) {
//       setError(e.message || "Unable to detect your location.");

//       // Do not show a fake Hyderabad location when GPS fails.
//       setLocation((current) => {
//         const hasCoordinates =
//           Number.isFinite(current.lat) &&
//           Number.isFinite(current.lng);

//         return hasCoordinates
//           ? current
//           : {
//               label: "Location unavailable — select your location",
//               pincode: ""
//             };
//       });

//       return false;
//     } finally {
//       setBusy(false);
//     }
//   }, [applyLocation]);

//   // Automatically request GPS when the website opens.
//   useEffect(() => {
//     if (autoLocationRequested.current) return;

//     autoLocationRequested.current = true;
//     detectLocation();
//   }, [detectLocation]);

//   const openPopup = useCallback(() => {
//     setPopupOpen(true);
//   }, []);

//   const closePopup = useCallback(() => {
//     setPopupOpen(false);
//     setError("");
//   }, []);

//   const value = {
//     location,
//     doctors,
//     doctorsLoading,
//     busy,
//     error,
//     setError,
//     popupOpen,
//     openPopup,
//     closePopup,
//     applyLocation,
//     searchLocation,
//     detectLocation
//   };

//   return (
//     <LocationContext.Provider value={value}>
//       {children}
//     </LocationContext.Provider>
//   );
// }

// export const useLocationContext = () => {
//   const ctx = useContext(LocationContext);

//   if (!ctx) {
//     throw new Error(
//       "useLocationContext must be used inside LocationProvider"
//     );
//   }

//   return ctx;
// };


