import { useEffect, useRef, useState } from "react";
import { Check, Globe } from "lucide-react";

/**
 * Website language switcher (same idea as drday.in) powered by the free Google Translate widget.
 * Add / remove languages in LANGUAGES below.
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

const STORAGE_KEY = "nd_lang";
const SCRIPT_ID = "google-translate-script";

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

/** Sets the hidden Google combo box. Retries until the widget has finished loading. */
function applyLanguage(code, tries = 0) {
  const combo = document.querySelector("select.goog-te-combo");
  if (combo) {
    combo.value = code;
    combo.dispatchEvent(new Event("change"));
    return;
  }
  if (tries < 40) setTimeout(() => applyLanguage(code, tries + 1), 250);
}

export default function LanguageSelector({ className = "" }) {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) || "en";
    } catch {
      return "en";
    }
  });
  const ref = useRef(null);

  useEffect(() => {
    loadTranslateScript();
    if (current !== "en") applyLanguage(current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onClick = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const choose = (code) => {
    setCurrent(code);
    setOpen(false);
    try {
      localStorage.setItem(STORAGE_KEY, code);
    } catch {
      /* ignore */
    }
    applyLanguage(code);
  };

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