import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { geocodePlace } from "../services/locationService";

/**
 * DEMO AUTH (localStorage only).
 * Later, replace the bodies of register() / login() / logout() with your backend API calls.
 * NOTE: passwords are stored as plain text here ONLY because this is a demo. The backend must hash them.
 */
const USERS_KEY = "nd_users";
const SESSION_KEY = "nd_session";

const read = (key, fallback) => {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
};

const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false; // storage full / blocked
  }
};

const newId = (prefix) =>
  `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

const clean = (value) => String(value || "").trim();
const lower = (value) => clean(value).toLowerCase();
const titleCase = (value) =>
  clean(value).replace(/\b\w/g, (letter) => letter.toUpperCase());

/** Converts a registered doctor account into the same shape used by Google/API doctors. */
export function doctorFromUser(user) {
  const name = /^dr\.?\s/i.test(user.name) ? user.name : `Dr. ${user.name}`;

  return {
    id: user.id,
    name,
    speciality: user.speciality,
    gender: user.gender,
    qualification: user.qualification,
    experience: Number(user.experience) || 0,
    languages: user.languages?.length ? user.languages : ["English"],
    clinic: user.clinic,
    area: user.area,
    city: user.city,
    address: user.address,
    pincode: user.pincode,
    lat: user.lat,
    lng: user.lng,
    fee: Number(user.fee) || 0,
    rating: 0,
    reviews: 0,
    timings: user.timings || "Mon - Sat, 9:00 AM - 6:00 PM",
    image: user.photo || null,
    about:
      user.about ||
      `${name} is a registered ${user.speciality} specialist at ${user.clinic}, ${user.city}.`,
    services: user.services?.length ? user.services : [],
    teleconsult: Boolean(user.teleconsult),
    phone: user.phone,
    registrationNo: user.registrationNo,
    source: "registered",
    extra: user.extra || {},
  };
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(() => read(USERS_KEY, []));
  const [sessionId, setSessionId] = useState(() => read(SESSION_KEY, null));
  const [auth, setAuth] = useState({
    open: false,
    tab: "login",
    role: "patient",
    notice: "",
  });

  // keep other browser tabs in sync
  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === USERS_KEY) setUsers(read(USERS_KEY, []));
      if (event.key === SESSION_KEY) setSessionId(read(SESSION_KEY, null));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const user = useMemo(
    () => users.find((item) => item.id === sessionId) || null,
    [users, sessionId]
  );

  const registeredDoctors = useMemo(
    () => users.filter((item) => item.role === "doctor").map(doctorFromUser),
    [users]
  );

  const openAuth = useCallback((options = {}) => {
    setAuth({
      open: true,
      tab: options.tab || "login",
      role: options.role || "patient",
      notice: options.notice || "",
    });
  }, []);

  const closeAuth = useCallback(() => {
    setAuth((current) => ({ ...current, open: false, notice: "" }));
  }, []);

  const startSession = (id) => {
    write(SESSION_KEY, id);
    setSessionId(id);
  };

  /** role: "patient" | "doctor". data: form values. Returns { ok, error?, user? } */
  const register = useCallback(
    async (role, data) => {
      const email = lower(data.email);
      const phone = clean(data.phone);

      const exists = users.some(
        (item) => item.role === role && (lower(item.email) === email || item.phone === phone)
      );
      if (exists) {
        return {
          ok: false,
          error: `A ${role} account with this email or mobile number already exists. Please login.`,
        };
      }

      const record = {
        ...data,
        id: newId(role === "doctor" ? "dr" : "pt"),
        role,
        name: titleCase(data.name),
        email,
        phone,
        createdAt: new Date().toISOString(),
      };
      delete record.confirm;

      if (role === "doctor") {
        record.city = titleCase(data.city);
        record.area = titleCase(data.area);

        // Convert the clinic address into map coordinates so the doctor appears in location search.
        const attempts = [
          [data.address, data.area, data.city, data.pincode],
          [data.area, data.city, data.pincode],
          [data.city, data.pincode],
        ].map((parts) => parts.map(clean).filter(Boolean).join(", "));

        for (const query of attempts) {
          try {
            const place = await geocodePlace(query);
            record.lat = place.lat;
            record.lng = place.lng;
            break;
          } catch {
            /* try the next, less exact address */
          }
        }
      }

      const next = [...users, record];
      if (!write(USERS_KEY, next)) {
        return {
          ok: false,
          error: "Browser storage is full or blocked. Try a smaller photo or clear site data.",
        };
      }

      setUsers(next);
      // no auto-login: the person must login after registering
      return { ok: true, user: record };
    },
    [users]
  );

  /** Login = email + password. Account must be registered first. */
  const login = useCallback(
    (role, emailInput, password) => {
      const found = users.find(
        (item) => item.role === role && lower(item.email) === lower(emailInput)
      );

      if (!found) {
        return {
          ok: false,
          error: `No ${role} account found with this email. Please register first.`,
        };
      }
      if (found.password !== password) {
        return { ok: false, error: "Incorrect password. Please try again." };
      }

      startSession(found.id);
      return { ok: true, user: found };
    },
    [users]
  );

  const updateProfile = useCallback(
  (patch) => {
    if (!sessionId) return { ok: false, error: "Please login again." };
    const me = users.find((item) => item.id === sessionId);
    const phone = clean(patch.phone ?? me?.phone);
    if (users.some((item) => item.id !== sessionId && item.role === me?.role && item.phone === phone)) {
      return { ok: false, error: "This mobile number is already used by another account." };
    }
    const email = String(patch.email ?? me?.email ?? "").trim().toLowerCase();
    if (users.some((item) => item.id !== sessionId && item.role === me?.role && String(item.email).toLowerCase() === email)) {
      return { ok: false, error: "This email is already used by another account." };
    }
    const next = users.map((item) =>
      item.id === sessionId ? { ...item, ...patch, name: titleCase(patch.name ?? item.name), phone, email } : item
    );
    if (!write(USERS_KEY, next)) return { ok: false, error: "Browser storage is full or blocked." };
    setUsers(next);
    return { ok: true };
  },
  [users, sessionId]
);

  const logout = useCallback(() => {
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      /* ignore */
    }
    setSessionId(null);
  }, []);

  const value = {
    user,
    isDoctor: user?.role === "doctor",
    isPatient: user?.role === "patient",
    users,
    registeredDoctors,
    register,
    login,
    logout,
    updateProfile,
    auth,
    openAuth,
    closeAuth,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};












// import {
//   createContext,
//   useCallback,
//   useContext,
//   useEffect,
//   useMemo,
//   useState,
// } from "react";
// import { geocodePlace } from "../services/locationService";

// /**
//  * DEMO AUTH (localStorage only).
//  * Later, replace the bodies of register() / login() / logout() with your backend API calls.
//  * NOTE: passwords are stored as plain text here ONLY because this is a demo. The backend must hash them.
//  */
// const USERS_KEY = "nd_users";
// const SESSION_KEY = "nd_session";

// const read = (key, fallback) => {
//   try {
//     const value = JSON.parse(localStorage.getItem(key));
//     return value ?? fallback;
//   } catch {
//     return fallback;
//   }
// };

// const write = (key, value) => {
//   try {
//     localStorage.setItem(key, JSON.stringify(value));
//     return true;
//   } catch {
//     return false; // storage full / blocked
//   }
// };

// const newId = (prefix) =>
//   `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

// const clean = (value) => String(value || "").trim();
// const lower = (value) => clean(value).toLowerCase();
// const titleCase = (value) =>
//   clean(value).replace(/\b\w/g, (letter) => letter.toUpperCase());

// /** Converts a registered doctor account into the same shape used by Google/API doctors. */
// export function doctorFromUser(user) {
//   const name = /^dr\.?\s/i.test(user.name) ? user.name : `Dr. ${user.name}`;

//   return {
//     id: user.id,
//     name,
//     speciality: user.speciality,
//     gender: user.gender,
//     qualification: user.qualification,
//     experience: Number(user.experience) || 0,
//     languages: user.languages?.length ? user.languages : ["English"],
//     clinic: user.clinic,
//     area: user.area,
//     city: user.city,
//     address: user.address,
//     pincode: user.pincode,
//     lat: user.lat,
//     lng: user.lng,
//     fee: Number(user.fee) || 0,
//     rating: 0,
//     reviews: 0,
//     timings: user.timings || "Mon - Sat, 9:00 AM - 6:00 PM",
//     image: user.photo || null,
//     about:
//       user.about ||
//       `${name} is a registered ${user.speciality} specialist at ${user.clinic}, ${user.city}.`,
//     services: user.services?.length ? user.services : [],
//     teleconsult: Boolean(user.teleconsult),
//     phone: user.phone,
//     registrationNo: user.registrationNo,
//     source: "registered",
//   };
// }

// const AuthContext = createContext(null);

// export function AuthProvider({ children }) {
//   const [users, setUsers] = useState(() => read(USERS_KEY, []));
//   const [sessionId, setSessionId] = useState(() => read(SESSION_KEY, null));
//   const [auth, setAuth] = useState({
//     open: false,
//     tab: "login",
//     role: "patient",
//     notice: "",
//   });

//   // keep other browser tabs in sync
//   useEffect(() => {
//     const onStorage = (event) => {
//       if (event.key === USERS_KEY) setUsers(read(USERS_KEY, []));
//       if (event.key === SESSION_KEY) setSessionId(read(SESSION_KEY, null));
//     };
//     window.addEventListener("storage", onStorage);
//     return () => window.removeEventListener("storage", onStorage);
//   }, []);

//   const user = useMemo(
//     () => users.find((item) => item.id === sessionId) || null,
//     [users, sessionId]
//   );

//   const registeredDoctors = useMemo(
//     () => users.filter((item) => item.role === "doctor").map(doctorFromUser),
//     [users]
//   );

//   const openAuth = useCallback((options = {}) => {
//     setAuth({
//       open: true,
//       tab: options.tab || "login",
//       role: options.role || "patient",
//       notice: options.notice || "",
//     });
//   }, []);

//   const closeAuth = useCallback(() => {
//     setAuth((current) => ({ ...current, open: false, notice: "" }));
//   }, []);

//   const startSession = (id) => {
//     write(SESSION_KEY, id);
//     setSessionId(id);
//   };

//   /** role: "patient" | "doctor". data: form values. Returns { ok, error?, user? } */
//   const register = useCallback(
//     async (role, data) => {
//       const email = lower(data.email);
//       const phone = clean(data.phone);

//       const exists = users.some(
//         (item) => item.role === role && (lower(item.email) === email || item.phone === phone)
//       );
//       if (exists) {
//         return {
//           ok: false,
//           error: `A ${role} account with this email or mobile number already exists. Please login.`,
//         };
//       }

//       const record = {
//         ...data,
//         id: newId(role === "doctor" ? "dr" : "pt"),
//         role,
//         name: titleCase(data.name),
//         email,
//         phone,
//         createdAt: new Date().toISOString(),
//       };
//       delete record.confirm;

//       if (role === "doctor") {
//         record.city = titleCase(data.city);
//         record.area = titleCase(data.area);

//         // Convert the clinic address into map coordinates so the doctor appears in location search.
//         const attempts = [
//           [data.address, data.area, data.city, data.pincode],
//           [data.area, data.city, data.pincode],
//           [data.city, data.pincode],
//         ].map((parts) => parts.map(clean).filter(Boolean).join(", "));

//         for (const query of attempts) {
//           try {
//             const place = await geocodePlace(query);
//             record.lat = place.lat;
//             record.lng = place.lng;
//             break;
//           } catch {
//             /* try the next, less exact address */
//           }
//         }
//       }

//       const next = [...users, record];
//       if (!write(USERS_KEY, next)) {
//         return {
//           ok: false,
//           error: "Browser storage is full or blocked. Try a smaller photo or clear site data.",
//         };
//       }

//       setUsers(next);
//       // no auto-login: the person must login after registering
//       return { ok: true, user: record };
//     },
//     [users]
//   );

//   /** Login = email + password. Account must be registered first. */
//   const login = useCallback(
//     (role, emailInput, password) => {
//       const found = users.find(
//         (item) => item.role === role && lower(item.email) === lower(emailInput)
//       );

//       if (!found) {
//         return {
//           ok: false,
//           error: `No ${role} account found with this email. Please register first.`,
//         };
//       }
//       if (found.password !== password) {
//         return { ok: false, error: "Incorrect password. Please try again." };
//       }

//       startSession(found.id);
//       return { ok: true, user: found };
//     },
//     [users]
//   );

//   const updateProfile = useCallback(
//   (patch) => {
//     if (!sessionId) return { ok: false, error: "Please login again." };
//     const me = users.find((item) => item.id === sessionId);
//     const phone = clean(patch.phone ?? me?.phone);
//     if (users.some((item) => item.id !== sessionId && item.role === me?.role && item.phone === phone)) {
//       return { ok: false, error: "This mobile number is already used by another account." };
//     }
//     const next = users.map((item) =>
//       item.id === sessionId ? { ...item, ...patch, name: titleCase(patch.name ?? item.name), phone } : item
//     );
//     if (!write(USERS_KEY, next)) return { ok: false, error: "Browser storage is full or blocked." };
//     setUsers(next);
//     return { ok: true };
//   },
//   [users, sessionId]
// );

//   const logout = useCallback(() => {
//     try {
//       localStorage.removeItem(SESSION_KEY);
//     } catch {
//       /* ignore */
//     }
//     setSessionId(null);
//   }, []);

//   const value = {
//     user,
//     isDoctor: user?.role === "doctor",
//     isPatient: user?.role === "patient",
//     users,
//     registeredDoctors,
//     register,
//     login,
//     logout,
//     updateProfile,
//     auth,
//     openAuth,
//     closeAuth,
//   };

//   return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
// }

// export const useAuth = () => {
//   const ctx = useContext(AuthContext);
//   if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
//   return ctx;
// };



