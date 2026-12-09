import { useEffect, useRef, useState } from "react";
import { Check, Globe } from "lucide-react";
import { useLocationContext } from "../context/LocationContext";
import { languageForLocation } from "../utils/locationLanguage";

/**
 * Website language switcher (drday.in style) powered by the free Google Translate widget.
 * - Language follows the user's location (only when location is detected / chosen).
 * - Location denied / not available -> stays English.
 * - The user can always change it from this selector.
 * Add / remove languages in LANGUAGES below (keep locationLanguage.js in sync).
 */
const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "te", label: "తెలుగు" },
  { code: "hi", label: "हिन्दी" },
  { code: "ta", label: "தமிழ்" },
  { code: "kn", label: "ಕನ್ನಡ" },
  { code: "ml", label: "മലയാളം" },
  { code: "mr", label: "मराठी" },
  { code: "bn", label: "বাংলা" },
  { code: "ur", label: "اردو" },
];

const STORAGE_KEY = "nd_lang"; // language currently chosen
const AUTO_KEY = "nd_lang_auto"; // last language picked automatically from the location
const SCRIPT_ID = "google-translate-script";

const read = (key) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

const write = (key, value) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* ignore */
  }
};

function loadTranslateScript() {
  if (document.getElementById(SCRIPT_ID)) return;

  window.googleTranslateElementInit = () => {
    // eslint-disable-next-line no-new
    new window.google.translate.TranslateElement(
      {
        pageLanguage: "en",
        includedLanguages: LANGUAGES.map((l) => l.code).join(","),
        autoDisplay: false,
      },
      "google_translate_element"
    );
  };

  const script = document.createElement("script");
  script.id = SCRIPT_ID;
  script.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
  script.async = true;
  document.body.appendChild(script);
}

function clearTranslateCookie() {
  const expired = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
  const host = window.location.hostname;
  document.cookie = expired;
  document.cookie = `${expired}; domain=${host}`;
  document.cookie = `${expired}; domain=.${host}`;
}

/** Sets the hidden Google combo box. Retries until the widget has finished loading. */
function applyLanguage(code, tries = 0) {
  const combo = document.querySelector("select.goog-te-combo");

  if (combo) {
    if (code === "en") {
      clearTranslateCookie();
      combo.value = "en";
      if (combo.value !== "en") combo.selectedIndex = 0; // original page language
    } else {
      combo.value = code;
    }
    combo.dispatchEvent(new Event("change"));
    return;
  }

  if (tries < 40) setTimeout(() => applyLanguage(code, tries + 1), 250);
}

export default function LanguageSelector({ className = "" }) {
  const { location: place } = useLocationContext();
  const [open, setOpen] = useState(false);
  const [autoNote, setAutoNote] = useState(false);
  const [current, setCurrent] = useState(() => read(STORAGE_KEY) || "en");
  const ref = useRef(null);

  const choose = (code, fromLocation = false) => {
    setCurrent(code);
    setOpen(false);
    setAutoNote(fromLocation);
    write(STORAGE_KEY, code);
    applyLanguage(code);
  };

  useEffect(() => {
    loadTranslateScript();
    if (current !== "en") applyLanguage(current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Language follows the location. Runs only when a real location (with coordinates) is available.
  useEffect(() => {
    const located = Number.isFinite(place.lat) && Number.isFinite(place.lng);
    if (!located) return; // permission denied / not detected -> keep English

    const detected = languageForLocation(place.label);
    if (read(AUTO_KEY) === detected) return; // same region as before -> respect the user's own choice

    write(AUTO_KEY, detected);
    if ((read(STORAGE_KEY) || "en") !== detected) choose(detected, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [place.lat, place.lng, place.label]);

  useEffect(() => {
    const onClick = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const active = LANGUAGES.find((l) => l.code === current) || LANGUAGES[0];

  return (
    <div ref={ref} className={`notranslate relative ${className}`} translate="no">
      {/* Google Translate needs this hidden element */}
      <div id="google_translate_element" className="hidden" />

      {/* symbol only on every screen size; the language name is shown inside the list */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={`Change language (current: ${active.label})`}
        title={`Language: ${active.label}`}
        className="grid h-9 w-9 place-items-center rounded-full border border-navy/25 bg-white text-navy transition hover:border-brand-500 hover:text-brand-700"
      >
        <Globe size={19} />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-44 overflow-hidden rounded-xl border border-slate-100 bg-white p-1.5 text-navy shadow-xl">
          {autoNote && (
            <p className="px-3 pb-1.5 pt-1 text-xs text-slate-500">Set from your location. You can change it here.</p>
          )}
          {LANGUAGES.map((language) => (
            <button
              key={language.code}
              type="button"
              onClick={() => choose(language.code)}
              className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left font-medium hover:bg-brand-50 hover:text-brand-800"
            >
              {language.label}
              {language.code === current && <Check size={17} className="text-brand-700" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}










// import { useEffect, useRef, useState } from "react";
// import { Check, Globe } from "lucide-react";

// /**
//  * Website language switcher (same idea as drday.in) powered by the free Google Translate widget.
//  * Add / remove languages in LANGUAGES below.
//  */
// const LANGUAGES = [
//   { code: "en", label: "English" },
//   { code: "te", label: "తెలుగు" },
//   { code: "hi", label: "हिन्दी" },
//   { code: "ta", label: "தமிழ்" },
//   { code: "kn", label: "ಕನ್ನಡ" },
//   { code: "ml", label: "മലയാളം" },
//   { code: "mr", label: "मराठी" },
//   { code: "bn", label: "বাংলা" },
//   { code: "ur", label: "اردو" },
// ];

// const STORAGE_KEY = "nd_lang";
// const SCRIPT_ID = "google-translate-script";

// function loadTranslateScript() {
//   if (document.getElementById(SCRIPT_ID)) return;

//   window.googleTranslateElementInit = () => {
//     // eslint-disable-next-line no-new
//     new window.google.translate.TranslateElement(
//       {
//         pageLanguage: "en",
//         includedLanguages: LANGUAGES.map((l) => l.code).join(","),
//         autoDisplay: false,
//       },
//       "google_translate_element"
//     );
//   };

//   const script = document.createElement("script");
//   script.id = SCRIPT_ID;
//   script.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
//   script.async = true;
//   document.body.appendChild(script);
// }

// /** Sets the hidden Google combo box. Retries until the widget has finished loading. */
// function applyLanguage(code, tries = 0) {
//   const combo = document.querySelector("select.goog-te-combo");
//   if (combo) {
//     combo.value = code;
//     combo.dispatchEvent(new Event("change"));
//     return;
//   }
//   if (tries < 40) setTimeout(() => applyLanguage(code, tries + 1), 250);
// }

// export default function LanguageSelector({ className = "" }) {
//   const [open, setOpen] = useState(false);
//   const [current, setCurrent] = useState(() => {
//     try {
//       return localStorage.getItem(STORAGE_KEY) || "en";
//     } catch {
//       return "en";
//     }
//   });
//   const ref = useRef(null);

//   useEffect(() => {
//     loadTranslateScript();
//     if (current !== "en") applyLanguage(current);
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   useEffect(() => {
//     const onClick = (event) => {
//       if (ref.current && !ref.current.contains(event.target)) setOpen(false);
//     };
//     document.addEventListener("mousedown", onClick);
//     return () => document.removeEventListener("mousedown", onClick);
//   }, []);

//   const choose = (code) => {
//     setCurrent(code);
//     setOpen(false);
//     try {
//       localStorage.setItem(STORAGE_KEY, code);
//     } catch {
//       /* ignore */
//     }
//     applyLanguage(code);
//   };

//   const active = LANGUAGES.find((l) => l.code === current) || LANGUAGES[0];

//   return (
//     <div ref={ref} className={`notranslate relative ${className}`} translate="no">
//       {/* Google Translate needs this hidden element */}
//       <div id="google_translate_element" className="hidden" />

//       {/* symbol only on every screen size; the language name is shown inside the list */}
//       <button
//         type="button"
//         onClick={() => setOpen((v) => !v)}
//         aria-expanded={open}
//         aria-label={`Change language (current: ${active.label})`}
//         title={`Language: ${active.label}`}
//         className="grid h-9 w-9 place-items-center rounded-full border border-navy/25 bg-white text-navy transition hover:border-brand-500 hover:text-brand-700"
//       >
//         <Globe size={19} />
//       </button>

//       {open && (
//         <div className="absolute right-0 top-full z-50 mt-2 w-44 overflow-hidden rounded-xl border border-slate-100 bg-white p-1.5 text-navy shadow-xl">
//           {LANGUAGES.map((language) => (
//             <button
//               key={language.code}
//               type="button"
//               onClick={() => choose(language.code)}
//               className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left font-medium hover:bg-brand-50 hover:text-brand-800"
//             >
//               {language.label}
//               {language.code === current && <Check size={17} className="text-brand-700" />}
//             </button>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// }