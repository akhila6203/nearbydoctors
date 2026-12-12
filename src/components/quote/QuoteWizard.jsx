import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Activity, ArrowLeft, ArrowRight, Check, CheckCircle2, ChevronDown, ClipboardList, FileUp, HeartPulse, Loader2,
  LockKeyhole, MessageSquare, Pill, Plus, Search, Send, Stethoscope, UserRound, X,
} from "lucide-react";
import { FileUploader } from "../SidePopup";
import { useAuth } from "../../context/AuthContext";
import { useLocationContext } from "../../context/LocationContext";
import { getSpeciality } from "../../data/specialities";
import { surgicalSpecialities, testSpecialities } from "../../data/secondOpinion";
import { addQuoteRequest, deleteDraft, getDraft, newDraftId, saveDraft } from "../../utils/quoteStore";

/**
 * REQUEST A QUOTE - step by step form (opens as a popup from any "Request a Quote" button).
 *
 * Steps:  1 Doctor + Personal information  ->  2 Treatment needed + Current treatment  ->  3 Health information + Vitals
 *         -> 4 Reports + Other details (review and send)
 *
 * - Every step is saved automatically as a DRAFT (status stays "Draft" until Submit).
 * - To add / remove a step: edit STEPS below and the matching  {step === n && ...}  block.
 */

const STEPS = [
  { id: "doctor", label: "Doctors", icon: Stethoscope },
  { id: "patient", label: "Patient details", icon: ClipboardList },
  { id: "treatment", label: "Treatment", icon: ClipboardList },
  { id: "health", label: "Health & Vitals", icon: HeartPulse },
  { id: "reports", label: "Reports & Send", icon: FileUp },
];

/** Small numbered title for the sections inside step 1 */
function SectionTitle({ n, title, text, first }) {
  return (
    <div className={`mb-3 flex items-start gap-3 ${first ? "" : "mt-6 border-t border-slate-100 pt-5"}`}>
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-700 text-sm font-bold text-white">{n}</span>
      <div>
        <h4 className="text-base font-extrabold text-navy sm:text-lg">{title}</h4>
        {text && <p className="text-xs text-slate-500 sm:text-sm">{text}</p>}
      </div>
    </div>
  );
}

const QUOTATION_FOR = ["Myself", "Father", "Mother", "Spouse", "Son", "Daughter", "Brother", "Sister", "Friend", "Other"];
const STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana", "Himachal Pradesh",
  "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha",
  "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
  "Delhi", "Jammu & Kashmir", "Ladakh", "Chandigarh", "Puducherry",
];
const NEED_TYPES = ["Surgery", "Procedure", "Test / scan", "Consultation", "Not sure"];
const TIMELINES = ["Urgent (within a few days)", "Within 1 month", "Within 3 months", "Just exploring"];
const CONDITIONS = [
  "Diabetes", "High blood pressure", "Heart disease", "Asthma / COPD", "Thyroid disorder", "Kidney disease",
  "Liver disease", "Cancer", "Epilepsy", "Arthritis", "Stroke", "Tuberculosis",
];
const INSURANCE = ["No insurance", "Private health insurance", "Government scheme (e.g. Aarogyasri / Ayushman)", "Corporate insurance", "Not sure"];
const TREATMENT_SUGGESTIONS = [...surgicalSpecialities, ...testSpecialities].map((item) => item.name);

const EMAIL_RE = /^\S+@\S+\.\S+$/;
const num = (value) => (value === "" || value == null ? null : Number(value));

const calcAge = (dob) => {
  if (!dob) return "";
  const birth = new Date(dob);
  if (Number.isNaN(birth.getTime()) || birth > new Date()) return "";
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const monthGap = now.getMonth() - birth.getMonth();
  if (monthGap < 0 || (monthGap === 0 && now.getDate() < birth.getDate())) age -= 1;
  return age < 0 ? "" : String(age);
};

const calcBmi = (heightCm, weightKg) => {
  const h = num(heightCm);
  const w = num(weightKg);
  if (!h || !w || h < 30 || w < 1) return null;
  const value = w / ((h / 100) * (h / 100));
  const group = value < 18.5 ? "Underweight" : value < 25 ? "Normal range" : value < 30 ? "Overweight" : "Obese range";
  return { value: value.toFixed(1), group };
};

const makeInitial = (user, location, options) => ({
  doctors: (options?.doctorIds || []).map(String),
  manual: [],
  quotationFor: "Myself",
  quotationForOther: "",
  person: {
    name: user?.name || "",
    dob: "",
    age: user?.age ? String(user.age) : "",
    gender: user?.gender || "",
    phone: user?.phone || "",
    email: user?.email || "",
    address: "",
    state: "",
    city: user?.city || location?.label?.split(",")[0] || "",
    pincode: "",
    country: "India",
  },
  treatment: { items: options?.treatment ? [options.treatment] : [], needType: "", timeline: "", preferredDate: "", hospitalPref: "" },
  current: { onTreatment: "", doctorOrHospital: "", since: "", medicines: [], pastSurgeries: "" },
  health: { conditions: [], otherCondition: "", allergies: "", smoking: "", alcohol: "", pregnant: "", insurance: "", familyHistory: "" },
  vitals: { height: "", weight: "", systolic: "", diastolic: "", pulse: "", sugar: "", sugarType: "Fasting", spo2: "", temp: "" },
  other: { notes: "", contactTime: "Anytime", consent: false },
});

/* ---------- small UI helpers ---------- */
function Field({ label, required, optional, error, hint, className = "", children }) {
  return (
    <label className={`block min-w-0 ${className}`}>
      <span className="mb-1 flex flex-wrap items-baseline gap-1 text-[13px] font-semibold text-slate-600">
        {label}
        {required && <span className="text-red-600">*</span>}
        {optional && <span className="font-normal text-slate-400">(optional)</span>}
      </span>
      {children}
      {hint && !error && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
      {error && <span className="mt-1 block text-xs font-medium text-red-600">{error}</span>}
    </label>
  );
}

function Chip({ children, onRemove, tone = "brand" }) {
  const cls = tone === "sky" ? "bg-sky-50 text-sky-800 hover:bg-sky-100" : "bg-brand-50 text-brand-800 hover:bg-brand-100";
  return (
    <span className={`inline-flex max-w-full items-center gap-1 rounded-full py-1 pl-3 pr-1 text-sm font-medium ${cls.split(" ").slice(0, 2).join(" ")}`}>
      <span className="break-words">{children}</span>
      <button type="button" aria-label={`Remove ${children}`} onClick={onRemove} className={`grid h-6 w-6 shrink-0 place-items-center rounded-full ${cls.split(" ")[2]}`}>
        <X size={14} />
      </button>
    </span>
  );
}

function Toggle({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-semibold transition ${
        active ? "border-brand-700 bg-brand-700 text-white" : "border-slate-200 bg-white text-slate-700 hover:border-brand-500"
      }`}
    >
      {active && <Check size={15} />} {children}
    </button>
  );
}

function SectionNote({ children }) {
  return <p className="rounded-xl bg-sky-50 px-3 py-2 text-xs leading-5 text-sky-900 sm:text-sm">{children}</p>;
}

/* =========================================================================================== */

function Wizard({ options, onNew, onSent }) {
  const { user } = useAuth();
  const { doctors, location } = useLocationContext();
  const navigate = useNavigate();

  // resume a saved draft, or start a new one
  const saved = useMemo(() => (options?.draftId ? getDraft(options.draftId) : null), [options?.draftId]);

  const [draftId] = useState(() => saved?.id || newDraftId());
  const [data, setData] = useState(() => saved?.data || makeInitial(user, location, options));
  const [step, setStep] = useState(() => (saved?.v === 4 ? saved.step || 0 : saved?.v === 3 && saved.step ? saved.step + 1 : 0));
  const [maxStep, setMaxStep] = useState(() => (saved?.v === 4 ? saved.maxStep || 0 : saved?.v === 3 && saved.maxStep ? saved.maxStep + 1 : 0));
  const [files, setFiles] = useState([]);
  const [oldFiles] = useState(() => saved?.fileNames || []);
  const [errors, setErrors] = useState({});
  const [search, setSearch] = useState("");
  const [specFilter, setSpecFilter] = useState("all");
  const [manualInput, setManualInput] = useState("");
  const [docOpen, setDocOpen] = useState(false);
  const docRef = useRef(null);
  const [itemInput, setItemInput] = useState("");
  const [medInput, setMedInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);
  const [savedAt, setSavedAt] = useState(saved ? "Draft loaded" : "");

  const dirty = useRef(Boolean(saved));
  const topRef = useRef(null);
  const bodyRef = useRef(null);
  const firstRun = useRef(true);
  const tabsRef = useRef(null);

  /* ---------- state helpers (any edit marks the draft as changed) ---------- */
  const set = (section, key, value) => {
    dirty.current = true;
    setData((current) => ({ ...current, [section]: { ...current[section], [key]: value } }));
    setErrors((current) => ({ ...current, [`${section}.${key}`]: "" }));
  };
  const setTop = (patch) => {
    dirty.current = true;
    setData((current) => ({ ...current, ...patch }));
  };
  const bind = (section, key) => ({
    value: data[section][key],
    onChange: (event) => set(section, key, event.target.value),
  });
  const err = (path) => errors[path];

  /* ---------- auto-save draft ---------- */
  const draftPayload = () => ({
    id: draftId,
    userId: user?.id,
    data,
    step,
    maxStep,
    v: 4, // draft layout version (4 steps)
    fileNames: [...oldFiles, ...files.map(({ file }) => file.name)],
    summary: {
      person: data.person.name,
      quotationFor: data.quotationFor === "Other" && data.quotationForOther ? data.quotationForOther : data.quotationFor,
      items: data.treatment.items,
      doctors: data.doctors.length + data.manual.length,
    },
  });

  useEffect(() => {
    if (!dirty.current || done) return undefined;
    const timer = setTimeout(() => {
      saveDraft(draftPayload());
      setSavedAt("Saved just now");
    }, 600);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, step, maxStep, files, done]);

  // "Save draft" button: save right now
  const saveNow = () => {
    saveDraft(draftPayload());
    dirty.current = true;
    setSavedAt("Draft saved");
  };

  // save once more if the person leaves the page (route change / tab close)
  const latest = useRef(null);
  latest.current = { dirty, done, draftPayload };
  useEffect(
    () => () => {
      const { dirty: d, done: finished, draftPayload: make } = latest.current;
      if (d.current && !finished) saveDraft(make());
    },
    []
  );

  // doctor dropdown: close on outside click or Esc
  useEffect(() => {
    if (!docOpen) return undefined;
    const onDown = (event) => docRef.current && !docRef.current.contains(event.target) && setDocOpen(false);
    const onKey = (event) => event.key === "Escape" && setDocOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [docOpen]);

  // when the step changes: bring the form top into view + keep the active tab visible (not on first load)
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    if (window.matchMedia("(min-width: 1024px)").matches) bodyRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    else topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    tabsRef.current?.querySelector('[aria-current="step"]')?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  }, [step]);

  /* ---------- step 1: doctors ---------- */
  const list = useMemo(
    () =>
      doctors.map((doctor) => ({
        key: String(doctor.id),
        name: doctor.name,
        spec: doctor.speciality,
        speciality: getSpeciality(doctor.speciality)?.name || "Doctor",
        place: doctor.area || doctor.city || "",
        google: doctor.source === "google",
      })),
    [doctors]
  );

  const specialityOptions = useMemo(() => {
    const seen = new Map();
    list.forEach((doctor) => seen.set(doctor.spec, doctor.speciality));
    return [...seen.entries()].sort((a, b) => a[1].localeCompare(b[1]));
  }, [list]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return list.filter((doctor) => {
      if (specFilter !== "all" && doctor.spec !== specFilter) return false;
      return !q || `${doctor.name} ${doctor.speciality} ${doctor.place}`.toLowerCase().includes(q);
    });
  }, [list, search, specFilter]);

  const toggleDoctor = (key) => {
    setTop({ doctors: data.doctors.includes(key) ? data.doctors.filter((id) => id !== key) : [...data.doctors, key] });
    setErrors((current) => ({ ...current, doctors: "" }));
  };
  const allVisibleSelected = visible.length > 0 && visible.every((doctor) => data.doctors.includes(doctor.key));
  const toggleAllVisible = () => {
    const keys = visible.map((doctor) => doctor.key);
    setTop({ doctors: allVisibleSelected ? data.doctors.filter((key) => !keys.includes(key)) : [...new Set([...data.doctors, ...keys])] });
    setErrors((current) => ({ ...current, doctors: "" }));
  };
  const addManual = () => {
    const name = manualInput.trim();
    if (!name) return;
    setTop({ manual: [...data.manual, { key: `manual_${Date.now()}_${data.manual.length}`, name, speciality: "Added by you", manual: true }] });
    setManualInput("");
    setErrors((current) => ({ ...current, doctors: "" }));
  };

  const chosenDoctors = [
    ...list.filter((doctor) => data.doctors.includes(doctor.key)),
    ...data.doctors.filter((key) => !list.some((doctor) => doctor.key === key)).map((key) => ({ key, name: "Selected doctor", speciality: "" })),
    ...data.manual,
  ];

  /* ---------- step 2: who is it for ---------- */
  const changeQuotationFor = (value) => {
    dirty.current = true;
    setData((current) => {
      const self = value === "Myself";
      return {
        ...current,
        quotationFor: value,
        person: {
          ...current.person,
          // for someone else the patient's own details are cleared; contact stays (so doctors can reach you)
          name: self ? user?.name || "" : current.quotationFor === "Myself" ? "" : current.person.name,
          dob: self ? "" : current.person.dob,
          age: self ? (user?.age ? String(user.age) : "") : current.quotationFor === "Myself" ? "" : current.person.age,
          gender: self ? user?.gender || "" : current.quotationFor === "Myself" ? "" : current.person.gender,
        },
      };
    });
  };

  const changeDob = (value) => {
    dirty.current = true;
    setData((current) => ({ ...current, person: { ...current.person, dob: value, age: calcAge(value) || current.person.age } }));
    setErrors((current) => ({ ...current, "person.dob": "", "person.age": "" }));
  };

  /* ---------- step 3/4: chip lists ---------- */
  const addItem = () => {
    const value = itemInput.trim();
    if (!value) return;
    if (!data.treatment.items.some((item) => item.toLowerCase() === value.toLowerCase())) set("treatment", "items", [...data.treatment.items, value]);
    setItemInput("");
    setErrors((current) => ({ ...current, "treatment.items": "" }));
  };
  const addMedicine = () => {
    const value = medInput.trim();
    if (!value) return;
    if (!data.current.medicines.some((item) => item.toLowerCase() === value.toLowerCase())) set("current", "medicines", [...data.current.medicines, value]);
    setMedInput("");
  };
  const toggleCondition = (name) => {
    const current = data.health.conditions;
    set("health", "conditions", current.includes(name) ? current.filter((item) => item !== name) : [...current.filter((item) => item !== "None"), name]);
  };

  /* ---------- validation per step ---------- */
  const validate = (index) => {
    const next = {};
    const p = data.person;
    if (index === 0 && !chosenDoctors.length) next.doctors = "Select at least one doctor.";

    if (index === 1) {
      if (data.quotationFor === "Other" && !data.quotationForOther.trim()) next["quotationForOther"] = "Tell us the relation.";
      if (!p.name.trim()) next["person.name"] = "Enter the full name.";
      const age = Number(p.age);
      if (!age || age < 0 || age > 120) next["person.age"] = "Enter a valid age.";
      if (!p.gender) next["person.gender"] = "Select gender.";
      if (!/^[6-9]\d{9}$/.test(p.phone.trim())) next["person.phone"] = "Enter a valid 10 digit mobile number.";
      if (p.email.trim() && !EMAIL_RE.test(p.email.trim())) next["person.email"] = "Enter a valid email.";
      if (p.pincode.trim() && !/^\d{6}$/.test(p.pincode.trim())) next["person.pincode"] = "Pin code has 6 digits.";
    }

    if (index === 2 && !data.treatment.items.length && !itemInput.trim()) next["treatment.items"] = "Add at least one surgery, procedure or test.";

    if (index === 2 && !data.current.onTreatment) next["current.onTreatment"] = "Please choose Yes or No.";

    if (index === 3) {
      const v = data.vitals;
      const range = (key, min, max, label) => {
        const value = num(v[key]);
        if (value !== null && (Number.isNaN(value) || value < min || value > max)) next[`vitals.${key}`] = `${label}: ${min} to ${max}.`;
      };
      range("height", 30, 250, "Height");
      range("weight", 1, 300, "Weight");
      range("systolic", 50, 260, "Systolic");
      range("diastolic", 30, 160, "Diastolic");
      range("pulse", 20, 250, "Pulse");
      range("sugar", 20, 800, "Sugar");
      range("spo2", 50, 100, "SpO2");
      range("temp", 90, 110, "Temperature");
    }

    if (index === 4 && !data.other.consent) next["other.consent"] = "Please agree so we can share these details with the doctors.";

    return next;
  };

  const go = (target) => {
    setStep(target);
    setMaxStep((current) => Math.max(current, target));
  };

  const next = () => {
    // a typed-but-not-added treatment still counts
    if (step === 2 && itemInput.trim()) addItem();
    const found = validate(step);
    setErrors(found);
    if (Object.keys(found).length) return;
    go(Math.min(step + 1, STEPS.length - 1));
  };

  const back = () => {
    setErrors({});
    setStep((current) => Math.max(current - 1, 0));
  };

  const jump = (index) => {
    if (index > maxStep) return;
    if (index > step) {
      // moving forward through tabs must pass the current step's checks
      const found = validate(step);
      setErrors(found);
      if (Object.keys(found).length) return;
    }
    setErrors({});
    setStep(index);
  };

  /* ---------- submit ---------- */
  const submit = () => {
    // check every required step once more
    for (const index of [0, 1, 2, 3, 4]) {
      const found = validate(index);
      if (Object.keys(found).length) {
        setErrors(found);
        setStep(index);
        return;
      }
    }

    setBusy(true);
    const finalItems = itemInput.trim() && !data.treatment.items.includes(itemInput.trim()) ? [...data.treatment.items, itemInput.trim()] : data.treatment.items;
    const p = data.person;
    const forWhom = data.quotationFor === "Other" && data.quotationForOther.trim() ? data.quotationForOther.trim() : data.quotationFor;

    const request = {
      ref: `RQ${Date.now().toString().slice(-6)}`,
      userId: user?.id,
      patient: { name: p.name.trim(), phone: p.phone.trim(), email: p.email.trim(), city: p.city.trim() || location?.label || "" },
      items: finalItems,
      doctors: chosenDoctors.map(({ key, name, speciality, manual }) => ({ key, name, speciality, manual: Boolean(manual) })),
      quotes: Object.fromEntries(chosenDoctors.map((doctor) => [doctor.key, { status: "awaiting" }])),
      details: {
        quotationFor: forWhom,
        person: { ...p },
        treatment: { ...data.treatment, items: finalItems },
        current: { ...data.current },
        health: { ...data.health },
        vitals: { ...data.vitals, bmi: calcBmi(data.vitals.height, data.vitals.weight)?.value || "" },
        other: { notes: data.other.notes.trim(), contactTime: data.other.contactTime },
      },
      date: data.treatment.preferredDate,
      notes: data.other.notes.trim(),
      // TODO (backend): upload item.file for each file. Only names / sizes are saved in this demo.
      files: [...oldFiles.map((name) => ({ name, size: 0 })), ...files.map(({ file }) => ({ name: file.name, size: file.size }))],
      cancelled: false,
      createdAt: new Date().toISOString(),
    };

    addQuoteRequest(request);
    deleteDraft(draftId);
    dirty.current = false;
    setBusy(false);
    setDone(request);
    onSent?.(request);
  };

  const bmi = calcBmi(data.vitals.height, data.vitals.weight);
  const control = "field py-2";
  const progress = Math.round(((step + 1) / STEPS.length) * 100);

  /* ---------- success screen ---------- */
  if (done) {
    return (
      <Frame frameRef={topRef} fixed={false} title="Request a Quote" subtitle="Compare quotes from doctors in one place">
        <div className="mx-auto max-w-md py-8 text-center sm:py-12">
          <CheckCircle2 size={64} className="mx-auto text-brand-600" />
          <h3 className="mt-4 text-2xl font-extrabold">Quote request sent</h3>
          <p className="mt-2 text-slate-600">
            Reference number: <b className="text-navy">{done.ref}</b>
          </p>
          <p className="mt-2 text-slate-600">
            Sent to {done.doctors.length} doctor(s) for {done.items.length} item(s). Quotes will appear under <b>My Quotes</b> in your profile as doctors reply.
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <button onClick={() => navigate("/profile?tab=quotes")} className="btn-primary">Track my request</button>
            <button onClick={onNew} className="btn-outline">Send another request</button>
          </div>
        </div>
      </Frame>
    );
  }

  return (
    <Frame frameRef={topRef} title="Request a Quote" subtitle="Step by step: doctors, patient details, treatment and reports">
      <div className="flex min-h-0 flex-1 flex-col">
        {/* draft strip + progress + step tabs */}
        <div className="shrink-0 border-b border-slate-100 bg-white px-4 pb-3 pt-3 sm:px-6">
          <p className="rounded-lg bg-brand-50 px-3 py-1.5 text-xs text-brand-800 sm:text-[13px]">
            Editing draft <b>{draftId}</b> · status: <b>Draft</b> until you submit
            {savedAt && <span className="ml-1 text-slate-500">· {savedAt}</span>}
          </p>

          <div className="mt-3 flex items-center gap-3">
            <span className="text-xs font-bold text-slate-500">{step + 1}/{STEPS.length}</span>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-full rounded-full bg-gradient-to-r from-sky-600 to-brand-600 transition-all duration-300" style={{ width: `${progress}%` }} />
            </div>
            <span className="text-xs font-bold text-slate-500">{progress}%</span>
          </div>

          <ol ref={tabsRef} className="scrollbar-hide -mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-1">
            {STEPS.map((item, index) => {
              const locked = index > maxStep;
              const active = index === step;
              const finished = index < step || (index <= maxStep && !active);
              return (
                <li key={item.id} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => jump(index)}
                    disabled={locked}
                    aria-current={active ? "step" : undefined}
                    className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-bold uppercase tracking-wide transition sm:text-[13px] ${
                      active ? "bg-brand-700 text-white shadow" : locked ? "cursor-not-allowed bg-slate-100 text-slate-400" : "bg-brand-50 text-brand-800 hover:bg-brand-100"
                    }`}
                  >
                    <span className={`grid h-5 w-5 place-items-center rounded-full text-[11px] ${active ? "bg-white/25" : locked ? "bg-transparent" : "bg-white"}`}>
                      {locked ? <LockKeyhole size={12} /> : finished ? <Check size={12} /> : index + 1}
                    </span>
                    {item.label}
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        {/* body */}
        <div ref={bodyRef} className="px-4 py-3 sm:px-6 sm:py-4">
          {/* ---------------- 1. DOCTOR ---------------- */}
          {step === 0 && <SectionTitle first n={1} title="Choose doctors" text="Tap a card to select. Choose one or many." />}
          {step === 0 && (
            <div ref={docRef} className="relative grid gap-2.5">
              {/* search + filter */}
              <div className="grid gap-2 sm:grid-cols-[1fr_200px]">
                <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search doctor or area" className={control} />
                <select value={specFilter} onChange={(event) => setSpecFilter(event.target.value)} className={control} aria-label="Filter by speciality">
                  <option value="all">All specialities</option>
                  {specialityOptions.map(([slug, name]) => <option key={slug} value={slug}>{name}</option>)}
                </select>
              </div>
              <div className="flex items-center justify-between text-sm">
                <button type="button" onClick={toggleAllVisible} disabled={!visible.length} className="font-semibold text-sky-700 hover:underline disabled:opacity-50">
                  {allVisibleSelected ? "Clear all" : `Select all (${visible.length})`}
                </button>
                <span className="font-semibold text-navy">{chosenDoctors.length} selected</span>
              </div>

              {/* doctors side by side */}
              <div role="listbox" aria-multiselectable="true" className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                {visible.map((doctor) => {
                  const on = data.doctors.includes(doctor.key);
                  return (
                    <button key={doctor.key} type="button" role="option" aria-selected={on} onClick={() => toggleDoctor(doctor.key)}
                      className={`flex items-start justify-between gap-2 rounded-xl border p-3 text-left ${on ? "border-brand-700 bg-brand-50" : "border-slate-200 hover:border-brand-500"}`}>
                      <span className="min-w-0">
                        <span className="block break-words font-semibold leading-snug text-navy">{doctor.name}</span>
                        <span className="block text-xs text-slate-500">{doctor.speciality}{doctor.place && ` · ${doctor.place}`}</span>
                      </span>
                      {on && <Check size={18} className="shrink-0 text-brand-700" />}
                    </button>
                  );
                })}
              </div>
              {!visible.length && <p className="text-sm text-slate-500">No doctors found. Add a doctor by name below.</p>}

              <div className="flex gap-2">
                <input value={manualInput} onChange={(event) => setManualInput(event.target.value)}
                  onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addManual(); } }}
                  placeholder="Doctor not in the list? Type the name" className={control} />
                <button type="button" onClick={addManual} className="btn-outline shrink-0 px-4"><Plus size={18} /> Add</button>
              </div>

              {/* chosen doctors */}
              {chosenDoctors.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {chosenDoctors.map((doctor) => (
                    <Chip
                      key={doctor.key}
                      onRemove={() => (doctor.manual ? setTop({ manual: data.manual.filter((x) => x.key !== doctor.key) }) : toggleDoctor(doctor.key))}
                    >
                      {doctor.name}
                    </Chip>
                  ))}
                </div>
              )}
              {err("doctors") && <p className="text-sm font-medium text-red-600">{err("doctors")}</p>}
            </div>
          )}

          {/* ---------------- 2. PERSONAL INFORMATION ---------------- */}
          {step === 1 && <SectionTitle first n={1} title="Personal information" text="Who is this quotation for, and how can doctors reach you?" />}
          {step === 1 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Quotation for" required error={err("quotationForOther")}>
                <select value={data.quotationFor} onChange={(event) => changeQuotationFor(event.target.value)} className={control}>
                  {QUOTATION_FOR.map((item) => <option key={item}>{item}</option>)}
                </select>
              </Field>

              {data.quotationFor === "Other" ? (
                <Field label="Relation" required error={err("quotationForOther")}>
                  <input value={data.quotationForOther} onChange={(event) => setTop({ quotationForOther: event.target.value })} placeholder="e.g. Uncle, Neighbour" className={control} />
                </Field>
              ) : (
                <Field label="Full name" required error={err("person.name")}>
                  <input {...bind("person", "name")} placeholder="Patient's full name" className={control} />
                </Field>
              )}

              {data.quotationFor === "Other" && (
                <Field label="Full name" required error={err("person.name")} className="sm:col-span-2">
                  <input {...bind("person", "name")} placeholder="Patient's full name" className={control} />
                </Field>
              )}

              <div className="grid gap-4 sm:col-span-2 sm:grid-cols-3">
                <Field label="Date of birth" optional>
                  <input type="date" max={new Date().toISOString().slice(0, 10)} value={data.person.dob} onChange={(event) => changeDob(event.target.value)} className={control} />
                </Field>
                <Field label="Age" required error={err("person.age")}>
                  <input {...bind("person", "age")} type="number" inputMode="numeric" min={0} max={120} placeholder="Years" className={control} />
                </Field>
                <Field label="Gender" required error={err("person.gender")}>
                  <select {...bind("person", "gender")} className={control}>
                    <option value="">Select</option>
                    <option>Female</option>
                    <option>Male</option>
                    <option>Other</option>
                  </select>
                </Field>
              </div>

              <Field label="Contact" required error={err("person.phone")} hint={data.quotationFor === "Myself" ? undefined : "Your number, so doctors can reach you."}>
                <div className="flex">
                  <span className="grid shrink-0 place-items-center rounded-l-xl border border-r-0 border-slate-200 bg-slate-50 px-3 text-sm font-semibold text-slate-600">+91</span>
                  <input {...bind("person", "phone")} onChange={(event) => set("person", "phone", event.target.value.replace(/\D/g, "").slice(0, 10))} inputMode="numeric" maxLength={10} placeholder="10 digit mobile number" className={`${control} rounded-l-none`} />
                </div>
              </Field>
              <Field label="Email" optional error={err("person.email")}>
                <input {...bind("person", "email")} type="email" placeholder="name@email.com" className={control} />
              </Field>

              <Field label="Address" optional className="sm:col-span-2">
                <input {...bind("person", "address")} placeholder="House no., street, locality" className={control} />
              </Field>

              <Field label="State" optional>
                <input {...bind("person", "state")} list="quote-states" placeholder="Search state" className={control} />
                <datalist id="quote-states">{STATES.map((state) => <option key={state} value={state} />)}</datalist>
              </Field>
              <Field label="City" optional>
                <input {...bind("person", "city")} placeholder="City" className={control} />
              </Field>
              <Field label="Pin code" optional error={err("person.pincode")}>
                <input {...bind("person", "pincode")} onChange={(event) => set("person", "pincode", event.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" placeholder="Pin code" className={control} />
              </Field>
              <Field label="Country" optional>
                <input {...bind("person", "country")} className={control} />
              </Field>
            </div>
          )}

          {/* ---------------- 3. TREATMENT ---------------- */}
          {step === 2 && <SectionTitle first n={1} title="Treatment needed now" text="Which surgery, procedure or test do you need a quote for?" />}
          {step === 2 && (
            <div className="grid gap-4">
              <Field label="Surgery, procedure or test needed" required error={err("treatment.items")}>
                <div className="flex gap-2">
                  <input
                    value={itemInput}
                    onChange={(event) => setItemInput(event.target.value)}
                    onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addItem(); } }}
                    list="quote-treatments"
                    placeholder="e.g. Knee replacement, MRI brain"
                    className={control}
                  />
                  <datalist id="quote-treatments">{TREATMENT_SUGGESTIONS.map((name) => <option key={name} value={name} />)}</datalist>
                  <button type="button" onClick={addItem} className="btn-outline shrink-0 px-4"><Plus size={18} /> Add</button>
                </div>
              </Field>

              {data.treatment.items.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {data.treatment.items.map((item) => (
                    <Chip key={item} onRemove={() => set("treatment", "items", data.treatment.items.filter((x) => x !== item))}>{item}</Chip>
                  ))}
                </div>
              )}

              <div>
                <span className="mb-1.5 block text-[13px] font-semibold text-slate-600">What kind of need is this? <span className="font-normal text-slate-400">(optional)</span></span>
                <div className="flex flex-wrap gap-2">
                  {NEED_TYPES.map((item) => (
                    <Toggle key={item} active={data.treatment.needType === item} onClick={() => set("treatment", "needType", data.treatment.needType === item ? "" : item)}>{item}</Toggle>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="How soon is it needed?" optional>
                  <select {...bind("treatment", "timeline")} className={control}>
                    <option value="">Select</option>
                    {TIMELINES.map((item) => <option key={item}>{item}</option>)}
                  </select>
                </Field>
                <Field label="Preferred date" optional>
                  <input type="date" min={new Date().toISOString().slice(0, 10)} {...bind("treatment", "preferredDate")} className={control} />
                </Field>
                <Field label="Preferred hospital / area" optional className="sm:col-span-2">
                  <input {...bind("treatment", "hospitalPref")} placeholder="Hospital name or area, if any" className={control} />
                </Field>
              </div>
            </div>
          )}

          {/* ---------------- 4. CURRENT TREATMENT ---------------- */}
          {step === 2 && <SectionTitle n={2} title="Current treatment" text="What is the patient taking at present?" />}
          {step === 2 && (
            <div className="grid gap-4">
              <div>
                <span className="mb-1.5 block text-[13px] font-semibold text-slate-600">Is the patient taking any treatment at present? <span className="text-red-600">*</span></span>
                <div className="flex flex-wrap gap-2">
                  {["Yes", "No"].map((item) => (
                    <Toggle key={item} active={data.current.onTreatment === item} onClick={() => set("current", "onTreatment", item)}>{item}</Toggle>
                  ))}
                </div>
                {err("current.onTreatment") && <span className="mt-1 block text-xs font-medium text-red-600">{err("current.onTreatment")}</span>}
              </div>

              {data.current.onTreatment === "Yes" && (
                <>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Treating doctor / hospital" optional>
                      <input {...bind("current", "doctorOrHospital")} placeholder="Name of doctor or hospital" className={control} />
                    </Field>
                    <Field label="Under treatment since" optional>
                      <input {...bind("current", "since")} placeholder="e.g. 6 months, Jan 2025" className={control} />
                    </Field>
                  </div>

                  <Field label="Medicines being taken" optional>
                    <div className="flex gap-2">
                      <input
                        value={medInput}
                        onChange={(event) => setMedInput(event.target.value)}
                        onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addMedicine(); } }}
                        placeholder="Medicine name and dose"
                        className={control}
                      />
                      <button type="button" onClick={addMedicine} className="btn-outline shrink-0 px-4"><Plus size={18} /> Add</button>
                    </div>
                  </Field>
                  {data.current.medicines.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {data.current.medicines.map((item) => (
                        <Chip key={item} tone="sky" onRemove={() => set("current", "medicines", data.current.medicines.filter((x) => x !== item))}>{item}</Chip>
                      ))}
                    </div>
                  )}
                </>
              )}

              <Field label="Past surgeries or hospital stays" optional>
                <textarea rows={3} {...bind("current", "pastSurgeries")} placeholder="Surgery name and year, if any" className={`${control} resize-none`} />
              </Field>
            </div>
          )}

          {/* ---------------- 5. HEALTH INFORMATION ---------------- */}
          {step === 3 && <SectionTitle first n={1} title="Health information" text="Health conditions help doctors give an accurate quote." />}
          {step === 3 && (
            <div className="grid gap-4">
              <div>
                <span className="mb-1.5 block text-[13px] font-semibold text-slate-600">Health conditions <span className="font-normal text-slate-400">(select all that apply)</span></span>
                <div className="flex flex-wrap gap-2">
                  {CONDITIONS.map((item) => (
                    <Toggle key={item} active={data.health.conditions.includes(item)} onClick={() => toggleCondition(item)}>{item}</Toggle>
                  ))}
                  <Toggle active={data.health.conditions.includes("None")} onClick={() => set("health", "conditions", data.health.conditions.includes("None") ? [] : ["None"])}>None of these</Toggle>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Other conditions" optional>
                  <input {...bind("health", "otherCondition")} placeholder="Anything not listed above" className={control} />
                </Field>
                <Field label="Allergies" optional>
                  <input {...bind("health", "allergies")} placeholder="Drug, food or other allergies" className={control} />
                </Field>
                <Field label="Smoking" optional>
                  <select {...bind("health", "smoking")} className={control}>
                    <option value="">Select</option>
                    <option>Never</option>
                    <option>Former smoker</option>
                    <option>Current smoker</option>
                  </select>
                </Field>
                <Field label="Alcohol" optional>
                  <select {...bind("health", "alcohol")} className={control}>
                    <option value="">Select</option>
                    <option>Never</option>
                    <option>Occasionally</option>
                    <option>Regularly</option>
                  </select>
                </Field>
                {data.person.gender === "Female" && (
                  <Field label="Pregnant?" optional>
                    <select {...bind("health", "pregnant")} className={control}>
                      <option value="">Select</option>
                      <option>No</option>
                      <option>Yes</option>
                      <option>Not sure</option>
                    </select>
                  </Field>
                )}
                <Field label="Insurance" optional>
                  <select {...bind("health", "insurance")} className={control}>
                    <option value="">Select</option>
                    {INSURANCE.map((item) => <option key={item}>{item}</option>)}
                  </select>
                </Field>
                <Field label="Family history" optional className="sm:col-span-2">
                  <input {...bind("health", "familyHistory")} placeholder="e.g. Father had heart disease" className={control} />
                </Field>
              </div>
              <SectionNote>Your health details are shared only with the doctors you selected.</SectionNote>
            </div>
          )}

          {/* ---------------- 6. VITALS ---------------- */}
          {step === 3 && <SectionTitle n={2} title="Vitals" text="Latest readings you have. All optional." />}
          {step === 3 && (
            <div className="grid gap-4">
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
                <Field label="Height (cm)" optional error={err("vitals.height")}><input {...bind("vitals", "height")} type="number" inputMode="decimal" placeholder="e.g. 165" className={control} /></Field>
                <Field label="Weight (kg)" optional error={err("vitals.weight")}><input {...bind("vitals", "weight")} type="number" inputMode="decimal" placeholder="e.g. 62" className={control} /></Field>
                <div className="col-span-2 flex items-end lg:col-span-1">
                  <div className="w-full rounded-xl border border-dashed border-brand-300 bg-brand-50/60 px-4 py-2.5">
                    <p className="text-xs font-semibold text-slate-500">BMI (calculated)</p>
                    <p className="font-extrabold text-brand-800">{bmi ? `${bmi.value} · ${bmi.group}` : "Add height & weight"}</p>
                  </div>
                </div>
                <Field label="BP systolic (mmHg)" optional error={err("vitals.systolic")}><input {...bind("vitals", "systolic")} type="number" inputMode="numeric" placeholder="e.g. 120" className={control} /></Field>
                <Field label="BP diastolic (mmHg)" optional error={err("vitals.diastolic")}><input {...bind("vitals", "diastolic")} type="number" inputMode="numeric" placeholder="e.g. 80" className={control} /></Field>
                <Field label="Pulse (beats/min)" optional error={err("vitals.pulse")}><input {...bind("vitals", "pulse")} type="number" inputMode="numeric" placeholder="e.g. 72" className={control} /></Field>
                <Field label="Blood sugar (mg/dL)" optional error={err("vitals.sugar")}><input {...bind("vitals", "sugar")} type="number" inputMode="numeric" placeholder="e.g. 98" className={control} /></Field>
                <Field label="Sugar reading type" optional>
                  <select {...bind("vitals", "sugarType")} className={control}>
                    <option>Fasting</option>
                    <option>After meals</option>
                    <option>Random</option>
                  </select>
                </Field>
                <Field label="SpO2 (%)" optional error={err("vitals.spo2")}><input {...bind("vitals", "spo2")} type="number" inputMode="numeric" placeholder="e.g. 98" className={control} /></Field>
                <Field label="Temperature (°F)" optional error={err("vitals.temp")}><input {...bind("vitals", "temp")} type="number" inputMode="decimal" placeholder="e.g. 98.6" className={control} /></Field>
              </div>
              <SectionNote>Skip anything you do not have. Doctors may ask for fresh readings before they confirm a final quote.</SectionNote>
            </div>
          )}

          {/* ---------------- 7. REPORTS ---------------- */}
          {step === 4 && <SectionTitle first n={1} title="Reports & scans" text="Upload prescriptions, reports, scans or any documents." />}
          {step === 4 && (
            <div className="grid gap-4">
              {oldFiles.length > 0 && (
                <SectionNote>
                  This draft had these files: <b>{oldFiles.join(", ")}</b>. Files cannot be kept inside a saved draft, so please attach them again.
                </SectionNote>
              )}
              <FileUploader files={files} setFiles={(next) => { dirty.current = true; setFiles(next); }} label="Upload prescriptions, reports, scans or documents" />
              <p className="text-xs text-slate-500">Good to add: previous reports, MRI / CT / X-ray images, discharge summary, current prescription.</p>
            </div>
          )}

          {/* ---------------- 8. OTHER DETAILS + REVIEW ---------------- */}
          {step === 4 && <SectionTitle n={2} title="Other details" text="Anything else the doctors should know, then review and send." />}
          {step === 4 && (
            <div className="grid gap-4">
              <Field label="Notes for the doctors" optional>
                <textarea rows={4} {...bind("other", "notes")} placeholder="Symptoms, what you want to know, hospital preference, budget..." className={`${control} resize-none`} />
              </Field>
              <Field label="Best time to contact you" optional>
                <select {...bind("other", "contactTime")} className={control}>
                  {["Anytime", "Morning (9 AM - 12 PM)", "Afternoon (12 PM - 4 PM)", "Evening (4 PM - 8 PM)"].map((item) => <option key={item}>{item}</option>)}
                </select>
              </Field>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm">
                <p className="font-extrabold text-navy">Review before sending</p>
                <dl className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2">
                  {[
                    ["Doctors", chosenDoctors.map((d) => d.name).join(", ") || "-"],
                    ["Quotation for", `${data.quotationFor === "Other" && data.quotationForOther ? data.quotationForOther : data.quotationFor} · ${data.person.name || "-"}`],
                    ["Age / gender", `${data.person.age || "-"} / ${data.person.gender || "-"}`],
                    ["Contact", `+91 ${data.person.phone || "-"}`],
                    ["Treatment", [...data.treatment.items, itemInput.trim()].filter(Boolean).join(", ") || "-"],
                    ["Current treatment", data.current.onTreatment || "-"],
                    ["Conditions", [...data.health.conditions, data.health.otherCondition].filter(Boolean).join(", ") || "-"],
                    ["Files", String(files.length + oldFiles.length)],
                  ].map(([label, value]) => (
                    <div key={label} className="min-w-0">
                      <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</dt>
                      <dd className="break-words font-medium text-navy">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3 hover:bg-brand-50">
                <input type="checkbox" checked={data.other.consent} onChange={(event) => set("other", "consent", event.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-brand-700" />
                <span className="text-sm leading-6 text-slate-700">
                  I agree to share these details with the selected doctors so they can send me a quote.
                  {err("other.consent") && <span className="block font-medium text-red-600">{err("other.consent")}</span>}
                </span>
              </label>
            </div>
          )}
        </div>

        {/* footer */}
        <div className="shrink-0 border-t border-slate-100 bg-white px-4 py-3 sm:px-6" style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
          <div className="flex items-center justify-between gap-3">
            <button type="button" onClick={back} disabled={step === 0} className="btn-outline px-4 py-2.5 disabled:cursor-not-allowed disabled:opacity-40 sm:px-6">
              <ArrowLeft size={18} /> <span className="hidden sm:inline">Previous</span><span className="sm:hidden">Back</span>
            </button>

            <button type="button" onClick={saveNow} className="text-sm font-semibold text-slate-500 hover:text-brand-700 hover:underline">
              Save draft
            </button>

            {step < STEPS.length - 1 ? (
              <button type="button" onClick={next} className="btn-primary px-6 py-2.5 sm:px-8">
                Next <ArrowRight size={18} />
              </button>
            ) : (
              <button type="button" onClick={submit} disabled={busy} className="btn-primary px-6 py-2.5 disabled:opacity-60 sm:px-8">
                {busy ? <><Loader2 size={18} className="animate-spin" /> Please wait...</> : <><Send size={18} /> Send quote request</>}
              </button>
            )}
          </div>
        </div>
      </div>
    </Frame>
  );
}

/** Card that holds the form (right column). On desktop it is sticky: header + steps stay on top, the form scrolls inside, buttons stay at the bottom. */
function Frame({ title, subtitle, frameRef, fixed = false, children }) {
  return (
    <section
      ref={frameRef}
      className={`flex scroll-mt-28 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card ${
        fixed ? "lg:h-[calc(100dvh-8.75rem)] lg:max-h-[1000px]" : ""
      }`}
    >
      <div className="flex shrink-0 items-center gap-3 border-b border-slate-100 px-4 py-3.5 sm:px-6">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
          <ClipboardList size={20} />
        </span>
        <div className="min-w-0">
          <h2 className="text-lg font-extrabold leading-tight text-navy sm:text-xl">{title}</h2>
          {subtitle && <p className="text-xs text-slate-500 sm:text-sm">{subtitle}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

/**
 * The Request a Quote form. It is placed on the /request-quote page (right side).
 * options: { doctorIds?: string[], treatment?: string, draftId?: string }
 * onNew: called when the person taps "Send another request". onSent: called right after a request is sent.
 */
export function QuoteForm({ options, onNew, onSent }) {
  return <Wizard options={options} onNew={onNew} onSent={onSent} />;
}

/** Old popup entry. Kept as an empty component so an old <QuoteWizard /> line in App.jsx does no harm. */
export default function QuoteWizard() {
  return null;
}


















// import { useEffect, useMemo, useRef, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import {
//   Activity, ArrowLeft, ArrowRight, Check, CheckCircle2, ClipboardList, FileUp, HeartPulse, Loader2,
//   LockKeyhole, MessageSquare, Pill, Plus, Search, Send, Stethoscope, UserRound, X,
// } from "lucide-react";
// import { FileUploader } from "../SidePopup";
// import { useAuth } from "../../context/AuthContext";
// import { useLocationContext } from "../../context/LocationContext";
// import { useQuote } from "../../context/QuoteContext";
// import { getSpeciality } from "../../data/specialities";
// import { surgicalSpecialities, testSpecialities } from "../../data/secondOpinion";
// import { addQuoteRequest, deleteDraft, getDraft, newDraftId, saveDraft } from "../../utils/quoteStore";

// /**
//  * REQUEST A QUOTE - step by step form (opens as a popup from any "Request a Quote" button).
//  *
//  * Steps:  1 Doctor -> 2 Personal information -> 3 Treatment -> 4 Current treatment
//  *         -> 5 Health information -> 6 Vitals -> 7 Reports -> 8 Other details (+ review)
//  *
//  * - Every step is saved automatically as a DRAFT (status stays "Draft" until Submit).
//  * - To add / remove a step: edit STEPS below and the matching  {step === n && ...}  block.
//  */

// const STEPS = [
//   { id: "doctor", label: "Doctor", icon: Stethoscope, title: "Choose doctors", text: "Pick one or more doctors you want quotes from." },
//   { id: "personal", label: "Personal Information", icon: UserRound, title: "Personal Information", text: "Tell us who this quotation is for and your contact details." },
//   { id: "treatment", label: "Treatment", icon: ClipboardList, title: "Treatment needed now", text: "What surgery, procedure or test do you need a quote for?" },
//   { id: "current", label: "Current Treatment", icon: Pill, title: "Current treatment", text: "What treatment or medicines is the patient taking at present?" },
//   { id: "health", label: "Health Information", icon: HeartPulse, title: "Health information", text: "Health conditions help doctors give an accurate quote." },
//   { id: "vitals", label: "Vitals", icon: Activity, title: "Vitals", text: "Add the latest readings you have. Everything here is optional." },
//   { id: "reports", label: "Reports", icon: FileUp, title: "Reports & scans", text: "Upload prescriptions, reports, scans or any documents." },
//   { id: "other", label: "Other Details", icon: MessageSquare, title: "Other details", text: "Anything else the doctors should know, then review and send." },
// ];

// const QUOTATION_FOR = ["Myself", "Father", "Mother", "Spouse", "Son", "Daughter", "Brother", "Sister", "Friend", "Other"];
// const STATES = [
//   "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana", "Himachal Pradesh",
//   "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha",
//   "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
//   "Delhi", "Jammu & Kashmir", "Ladakh", "Chandigarh", "Puducherry",
// ];
// const NEED_TYPES = ["Surgery", "Procedure", "Test / scan", "Consultation", "Not sure"];
// const TIMELINES = ["Urgent (within a few days)", "Within 1 month", "Within 3 months", "Just exploring"];
// const CONDITIONS = [
//   "Diabetes", "High blood pressure", "Heart disease", "Asthma / COPD", "Thyroid disorder", "Kidney disease",
//   "Liver disease", "Cancer", "Epilepsy", "Arthritis", "Stroke", "Tuberculosis",
// ];
// const INSURANCE = ["No insurance", "Private health insurance", "Government scheme (e.g. Aarogyasri / Ayushman)", "Corporate insurance", "Not sure"];
// const TREATMENT_SUGGESTIONS = [...surgicalSpecialities, ...testSpecialities].map((item) => item.name);

// const EMAIL_RE = /^\S+@\S+\.\S+$/;
// const num = (value) => (value === "" || value == null ? null : Number(value));

// const calcAge = (dob) => {
//   if (!dob) return "";
//   const birth = new Date(dob);
//   if (Number.isNaN(birth.getTime()) || birth > new Date()) return "";
//   const now = new Date();
//   let age = now.getFullYear() - birth.getFullYear();
//   const monthGap = now.getMonth() - birth.getMonth();
//   if (monthGap < 0 || (monthGap === 0 && now.getDate() < birth.getDate())) age -= 1;
//   return age < 0 ? "" : String(age);
// };

// const calcBmi = (heightCm, weightKg) => {
//   const h = num(heightCm);
//   const w = num(weightKg);
//   if (!h || !w || h < 30 || w < 1) return null;
//   const value = w / ((h / 100) * (h / 100));
//   const group = value < 18.5 ? "Underweight" : value < 25 ? "Normal range" : value < 30 ? "Overweight" : "Obese range";
//   return { value: value.toFixed(1), group };
// };

// const makeInitial = (user, location, options) => ({
//   doctors: (options?.doctorIds || []).map(String),
//   manual: [],
//   quotationFor: "Myself",
//   quotationForOther: "",
//   person: {
//     name: user?.name || "",
//     dob: "",
//     age: user?.age ? String(user.age) : "",
//     gender: user?.gender || "",
//     phone: user?.phone || "",
//     email: user?.email || "",
//     address: "",
//     state: "",
//     city: user?.city || location?.label?.split(",")[0] || "",
//     pincode: "",
//     country: "India",
//   },
//   treatment: { items: options?.treatment ? [options.treatment] : [], needType: "", timeline: "", preferredDate: "", hospitalPref: "" },
//   current: { onTreatment: "", doctorOrHospital: "", since: "", medicines: [], pastSurgeries: "" },
//   health: { conditions: [], otherCondition: "", allergies: "", smoking: "", alcohol: "", pregnant: "", insurance: "", familyHistory: "" },
//   vitals: { height: "", weight: "", systolic: "", diastolic: "", pulse: "", sugar: "", sugarType: "Fasting", spo2: "", temp: "" },
//   other: { notes: "", contactTime: "Anytime", consent: false },
// });

// /* ---------- small UI helpers ---------- */
// function Field({ label, required, optional, error, hint, className = "", children }) {
//   return (
//     <label className={`block min-w-0 ${className}`}>
//       <span className="mb-1 flex flex-wrap items-baseline gap-1 text-[13px] font-semibold text-slate-600">
//         {label}
//         {required && <span className="text-red-600">*</span>}
//         {optional && <span className="font-normal text-slate-400">(optional)</span>}
//       </span>
//       {children}
//       {hint && !error && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
//       {error && <span className="mt-1 block text-xs font-medium text-red-600">{error}</span>}
//     </label>
//   );
// }

// function Chip({ children, onRemove, tone = "brand" }) {
//   const cls = tone === "sky" ? "bg-sky-50 text-sky-800 hover:bg-sky-100" : "bg-brand-50 text-brand-800 hover:bg-brand-100";
//   return (
//     <span className={`inline-flex max-w-full items-center gap-1 rounded-full py-1 pl-3 pr-1 text-sm font-medium ${cls.split(" ").slice(0, 2).join(" ")}`}>
//       <span className="break-words">{children}</span>
//       <button type="button" aria-label={`Remove ${children}`} onClick={onRemove} className={`grid h-6 w-6 shrink-0 place-items-center rounded-full ${cls.split(" ")[2]}`}>
//         <X size={14} />
//       </button>
//     </span>
//   );
// }

// function Toggle({ active, onClick, children }) {
//   return (
//     <button
//       type="button"
//       onClick={onClick}
//       aria-pressed={active}
//       className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-semibold transition ${
//         active ? "border-brand-700 bg-brand-700 text-white" : "border-slate-200 bg-white text-slate-700 hover:border-brand-500"
//       }`}
//     >
//       {active && <Check size={15} />} {children}
//     </button>
//   );
// }

// function SectionNote({ children }) {
//   return <p className="rounded-xl bg-sky-50 px-3 py-2 text-xs leading-5 text-sky-900 sm:text-sm">{children}</p>;
// }

// /* =========================================================================================== */

// function Wizard({ options, onClose }) {
//   const { user } = useAuth();
//   const { doctors, location } = useLocationContext();
//   const navigate = useNavigate();

//   // resume a saved draft, or start a new one
//   const saved = useMemo(() => (options?.draftId ? getDraft(options.draftId) : null), [options?.draftId]);

//   const [draftId] = useState(() => saved?.id || newDraftId());
//   const [data, setData] = useState(() => saved?.data || makeInitial(user, location, options));
//   const [step, setStep] = useState(() => saved?.step || 0);
//   const [maxStep, setMaxStep] = useState(() => saved?.maxStep || 0);
//   const [files, setFiles] = useState([]);
//   const [oldFiles] = useState(() => saved?.fileNames || []);
//   const [errors, setErrors] = useState({});
//   const [search, setSearch] = useState("");
//   const [specFilter, setSpecFilter] = useState("all");
//   const [manualInput, setManualInput] = useState("");
//   const [itemInput, setItemInput] = useState("");
//   const [medInput, setMedInput] = useState("");
//   const [busy, setBusy] = useState(false);
//   const [done, setDone] = useState(null);
//   const [savedAt, setSavedAt] = useState(saved ? "Draft loaded" : "");

//   const dirty = useRef(Boolean(saved));
//   const bodyRef = useRef(null);
//   const tabsRef = useRef(null);

//   /* ---------- state helpers (any edit marks the draft as changed) ---------- */
//   const set = (section, key, value) => {
//     dirty.current = true;
//     setData((current) => ({ ...current, [section]: { ...current[section], [key]: value } }));
//     setErrors((current) => ({ ...current, [`${section}.${key}`]: "" }));
//   };
//   const setTop = (patch) => {
//     dirty.current = true;
//     setData((current) => ({ ...current, ...patch }));
//   };
//   const bind = (section, key) => ({
//     value: data[section][key],
//     onChange: (event) => set(section, key, event.target.value),
//   });
//   const err = (path) => errors[path];

//   /* ---------- auto-save draft ---------- */
//   const draftPayload = () => ({
//     id: draftId,
//     userId: user?.id,
//     data,
//     step,
//     maxStep,
//     fileNames: [...oldFiles, ...files.map(({ file }) => file.name)],
//     summary: {
//       person: data.person.name,
//       quotationFor: data.quotationFor === "Other" && data.quotationForOther ? data.quotationForOther : data.quotationFor,
//       items: data.treatment.items,
//       doctors: data.doctors.length + data.manual.length,
//     },
//   });

//   useEffect(() => {
//     if (!dirty.current || done) return undefined;
//     const timer = setTimeout(() => {
//       saveDraft(draftPayload());
//       setSavedAt("Saved just now");
//     }, 600);
//     return () => clearTimeout(timer);
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [data, step, maxStep, files, done]);

//   const close = () => {
//     if (dirty.current && !done) saveDraft(draftPayload());
//     onClose();
//   };

//   // Esc closes, page behind does not scroll
//   useEffect(() => {
//     const onKey = (event) => event.key === "Escape" && close();
//     document.addEventListener("keydown", onKey);
//     const previous = document.body.style.overflow;
//     document.body.style.overflow = "hidden";
//     return () => {
//       document.removeEventListener("keydown", onKey);
//       document.body.style.overflow = previous;
//     };
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [data, step, maxStep, files, done]);

//   // scroll content to top + keep the active tab visible when the step changes
//   useEffect(() => {
//     bodyRef.current?.scrollTo({ top: 0, behavior: "smooth" });
//     tabsRef.current?.querySelector('[aria-current="step"]')?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
//   }, [step]);

//   /* ---------- step 1: doctors ---------- */
//   const list = useMemo(
//     () =>
//       doctors.map((doctor) => ({
//         key: String(doctor.id),
//         name: doctor.name,
//         spec: doctor.speciality,
//         speciality: getSpeciality(doctor.speciality)?.name || "Doctor",
//         place: doctor.area || doctor.city || "",
//         google: doctor.source === "google",
//       })),
//     [doctors]
//   );

//   const specialityOptions = useMemo(() => {
//     const seen = new Map();
//     list.forEach((doctor) => seen.set(doctor.spec, doctor.speciality));
//     return [...seen.entries()].sort((a, b) => a[1].localeCompare(b[1]));
//   }, [list]);

//   const visible = useMemo(() => {
//     const q = search.trim().toLowerCase();
//     return list.filter((doctor) => {
//       if (specFilter !== "all" && doctor.spec !== specFilter) return false;
//       return !q || `${doctor.name} ${doctor.speciality} ${doctor.place}`.toLowerCase().includes(q);
//     });
//   }, [list, search, specFilter]);

//   const toggleDoctor = (key) => {
//     setTop({ doctors: data.doctors.includes(key) ? data.doctors.filter((id) => id !== key) : [...data.doctors, key] });
//     setErrors((current) => ({ ...current, doctors: "" }));
//   };
//   const allVisibleSelected = visible.length > 0 && visible.every((doctor) => data.doctors.includes(doctor.key));
//   const toggleAllVisible = () => {
//     const keys = visible.map((doctor) => doctor.key);
//     setTop({ doctors: allVisibleSelected ? data.doctors.filter((key) => !keys.includes(key)) : [...new Set([...data.doctors, ...keys])] });
//     setErrors((current) => ({ ...current, doctors: "" }));
//   };
//   const addManual = () => {
//     const name = manualInput.trim();
//     if (!name) return;
//     setTop({ manual: [...data.manual, { key: `manual_${Date.now()}_${data.manual.length}`, name, speciality: "Added by you", manual: true }] });
//     setManualInput("");
//     setErrors((current) => ({ ...current, doctors: "" }));
//   };

//   const chosenDoctors = [
//     ...list.filter((doctor) => data.doctors.includes(doctor.key)),
//     ...data.doctors.filter((key) => !list.some((doctor) => doctor.key === key)).map((key) => ({ key, name: "Selected doctor", speciality: "" })),
//     ...data.manual,
//   ];

//   /* ---------- step 2: who is it for ---------- */
//   const changeQuotationFor = (value) => {
//     dirty.current = true;
//     setData((current) => {
//       const self = value === "Myself";
//       return {
//         ...current,
//         quotationFor: value,
//         person: {
//           ...current.person,
//           // for someone else the patient's own details are cleared; contact stays (so doctors can reach you)
//           name: self ? user?.name || "" : current.quotationFor === "Myself" ? "" : current.person.name,
//           dob: self ? "" : current.person.dob,
//           age: self ? (user?.age ? String(user.age) : "") : current.quotationFor === "Myself" ? "" : current.person.age,
//           gender: self ? user?.gender || "" : current.quotationFor === "Myself" ? "" : current.person.gender,
//         },
//       };
//     });
//   };

//   const changeDob = (value) => {
//     dirty.current = true;
//     setData((current) => ({ ...current, person: { ...current.person, dob: value, age: calcAge(value) || current.person.age } }));
//     setErrors((current) => ({ ...current, "person.dob": "", "person.age": "" }));
//   };

//   /* ---------- step 3/4: chip lists ---------- */
//   const addItem = () => {
//     const value = itemInput.trim();
//     if (!value) return;
//     if (!data.treatment.items.some((item) => item.toLowerCase() === value.toLowerCase())) set("treatment", "items", [...data.treatment.items, value]);
//     setItemInput("");
//     setErrors((current) => ({ ...current, "treatment.items": "" }));
//   };
//   const addMedicine = () => {
//     const value = medInput.trim();
//     if (!value) return;
//     if (!data.current.medicines.some((item) => item.toLowerCase() === value.toLowerCase())) set("current", "medicines", [...data.current.medicines, value]);
//     setMedInput("");
//   };
//   const toggleCondition = (name) => {
//     const current = data.health.conditions;
//     set("health", "conditions", current.includes(name) ? current.filter((item) => item !== name) : [...current.filter((item) => item !== "None"), name]);
//   };

//   /* ---------- validation per step ---------- */
//   const validate = (index) => {
//     const next = {};
//     const p = data.person;
//     if (index === 0 && !chosenDoctors.length) next.doctors = "Select at least one doctor.";

//     if (index === 1) {
//       if (data.quotationFor === "Other" && !data.quotationForOther.trim()) next["quotationForOther"] = "Tell us the relation.";
//       if (!p.name.trim()) next["person.name"] = "Enter the full name.";
//       const age = Number(p.age);
//       if (!age || age < 0 || age > 120) next["person.age"] = "Enter a valid age.";
//       if (!p.gender) next["person.gender"] = "Select gender.";
//       if (!/^[6-9]\d{9}$/.test(p.phone.trim())) next["person.phone"] = "Enter a valid 10 digit mobile number.";
//       if (p.email.trim() && !EMAIL_RE.test(p.email.trim())) next["person.email"] = "Enter a valid email.";
//       if (p.pincode.trim() && !/^\d{6}$/.test(p.pincode.trim())) next["person.pincode"] = "Pin code has 6 digits.";
//     }

//     if (index === 2 && !data.treatment.items.length && !itemInput.trim()) next["treatment.items"] = "Add at least one surgery, procedure or test.";

//     if (index === 3 && !data.current.onTreatment) next["current.onTreatment"] = "Please choose Yes or No.";

//     if (index === 5) {
//       const v = data.vitals;
//       const range = (key, min, max, label) => {
//         const value = num(v[key]);
//         if (value !== null && (Number.isNaN(value) || value < min || value > max)) next[`vitals.${key}`] = `${label}: ${min} to ${max}.`;
//       };
//       range("height", 30, 250, "Height");
//       range("weight", 1, 300, "Weight");
//       range("systolic", 50, 260, "Systolic");
//       range("diastolic", 30, 160, "Diastolic");
//       range("pulse", 20, 250, "Pulse");
//       range("sugar", 20, 800, "Sugar");
//       range("spo2", 50, 100, "SpO2");
//       range("temp", 90, 110, "Temperature");
//     }

//     if (index === 7 && !data.other.consent) next["other.consent"] = "Please agree so we can share these details with the doctors.";

//     return next;
//   };

//   const go = (target) => {
//     setStep(target);
//     setMaxStep((current) => Math.max(current, target));
//   };

//   const next = () => {
//     // a typed-but-not-added treatment still counts
//     if (step === 2 && itemInput.trim()) addItem();
//     const found = validate(step);
//     setErrors(found);
//     if (Object.keys(found).length) return;
//     go(Math.min(step + 1, STEPS.length - 1));
//   };

//   const back = () => {
//     setErrors({});
//     setStep((current) => Math.max(current - 1, 0));
//   };

//   const jump = (index) => {
//     if (index > maxStep) return;
//     if (index > step) {
//       // moving forward through tabs must pass the current step's checks
//       const found = validate(step);
//       setErrors(found);
//       if (Object.keys(found).length) return;
//     }
//     setErrors({});
//     setStep(index);
//   };

//   /* ---------- submit ---------- */
//   const submit = () => {
//     // check every required step once more
//     for (const index of [0, 1, 2, 3, 7]) {
//       const found = validate(index);
//       if (Object.keys(found).length) {
//         setErrors(found);
//         setStep(index);
//         return;
//       }
//     }

//     setBusy(true);
//     const finalItems = itemInput.trim() && !data.treatment.items.includes(itemInput.trim()) ? [...data.treatment.items, itemInput.trim()] : data.treatment.items;
//     const p = data.person;
//     const forWhom = data.quotationFor === "Other" && data.quotationForOther.trim() ? data.quotationForOther.trim() : data.quotationFor;

//     const request = {
//       ref: `RQ${Date.now().toString().slice(-6)}`,
//       userId: user?.id,
//       patient: { name: p.name.trim(), phone: p.phone.trim(), email: p.email.trim(), city: p.city.trim() || location?.label || "" },
//       items: finalItems,
//       doctors: chosenDoctors.map(({ key, name, speciality, manual }) => ({ key, name, speciality, manual: Boolean(manual) })),
//       quotes: Object.fromEntries(chosenDoctors.map((doctor) => [doctor.key, { status: "awaiting" }])),
//       details: {
//         quotationFor: forWhom,
//         person: { ...p },
//         treatment: { ...data.treatment, items: finalItems },
//         current: { ...data.current },
//         health: { ...data.health },
//         vitals: { ...data.vitals, bmi: calcBmi(data.vitals.height, data.vitals.weight)?.value || "" },
//         other: { notes: data.other.notes.trim(), contactTime: data.other.contactTime },
//       },
//       date: data.treatment.preferredDate,
//       notes: data.other.notes.trim(),
//       // TODO (backend): upload item.file for each file. Only names / sizes are saved in this demo.
//       files: [...oldFiles.map((name) => ({ name, size: 0 })), ...files.map(({ file }) => ({ name: file.name, size: file.size }))],
//       cancelled: false,
//       createdAt: new Date().toISOString(),
//     };

//     addQuoteRequest(request);
//     deleteDraft(draftId);
//     dirty.current = false;
//     setBusy(false);
//     setDone(request);
//   };

//   const bmi = calcBmi(data.vitals.height, data.vitals.weight);
//   const control = "field py-2.5";
//   const current = STEPS[step];
//   const progress = Math.round(((step + 1) / STEPS.length) * 100);

//   /* ---------- success screen ---------- */
//   if (done) {
//     return (
//       <Shell onClose={onClose} title="Request a Quote" subtitle="Compare quotes from doctors in one place">
//         <div className="mx-auto max-w-md py-8 text-center sm:py-12">
//           <CheckCircle2 size={64} className="mx-auto text-brand-600" />
//           <h3 className="mt-4 text-2xl font-extrabold">Quote request sent</h3>
//           <p className="mt-2 text-slate-600">
//             Reference number: <b className="text-navy">{done.ref}</b>
//           </p>
//           <p className="mt-2 text-slate-600">
//             Sent to {done.doctors.length} doctor(s) for {done.items.length} item(s). Quotes will appear under <b>My Quotes</b> in your profile as doctors reply.
//           </p>
//           <div className="mt-6 grid gap-3 sm:grid-cols-2">
//             <button onClick={() => { onClose(); navigate("/profile?tab=quotes"); }} className="btn-primary">Track my request</button>
//             <button onClick={onClose} className="btn-outline">Close</button>
//           </div>
//         </div>
//       </Shell>
//     );
//   }

//   return (
//     <Shell onClose={close} title="Request a Quote" subtitle="Step by step: doctor, patient details, treatment and reports">
//       <div className="flex min-h-0 flex-1 flex-col">
//         {/* draft strip + progress + step tabs */}
//         <div className="shrink-0 border-b border-slate-100 bg-white px-4 pb-3 pt-3 sm:px-6">
//           <p className="rounded-lg bg-brand-50 px-3 py-1.5 text-xs text-brand-800 sm:text-[13px]">
//             Editing draft <b>{draftId}</b> · status: <b>Draft</b> until you submit
//             {savedAt && <span className="ml-1 text-slate-500">· {savedAt}</span>}
//           </p>

//           <div className="mt-3 flex items-center gap-3">
//             <span className="text-xs font-bold text-slate-500">{step + 1}/{STEPS.length}</span>
//             <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
//               <div className="h-full rounded-full bg-gradient-to-r from-sky-600 to-brand-600 transition-all duration-300" style={{ width: `${progress}%` }} />
//             </div>
//             <span className="text-xs font-bold text-slate-500">{progress}%</span>
//           </div>

//           <ol ref={tabsRef} className="scrollbar-hide -mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-1">
//             {STEPS.map((item, index) => {
//               const locked = index > maxStep;
//               const active = index === step;
//               const finished = index < step || (index <= maxStep && !active);
//               return (
//                 <li key={item.id} className="shrink-0">
//                   <button
//                     type="button"
//                     onClick={() => jump(index)}
//                     disabled={locked}
//                     aria-current={active ? "step" : undefined}
//                     className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-bold uppercase tracking-wide transition sm:text-[13px] ${
//                       active ? "bg-brand-700 text-white shadow" : locked ? "cursor-not-allowed bg-slate-100 text-slate-400" : "bg-brand-50 text-brand-800 hover:bg-brand-100"
//                     }`}
//                   >
//                     <span className={`grid h-5 w-5 place-items-center rounded-full text-[11px] ${active ? "bg-white/25" : locked ? "bg-transparent" : "bg-white"}`}>
//                       {locked ? <LockKeyhole size={12} /> : finished ? <Check size={12} /> : index + 1}
//                     </span>
//                     {item.label}
//                   </button>
//                 </li>
//               );
//             })}
//           </ol>
//         </div>

//         {/* body */}
//         <div ref={bodyRef} className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
//           <div className="mb-5 flex items-start gap-3 rounded-2xl bg-sky-50/70 px-4 py-3">
//             <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-brand-700 shadow-sm">
//               <current.icon size={19} />
//             </span>
//             <div className="min-w-0">
//               <h3 className="text-base font-extrabold text-navy sm:text-lg">{current.title}</h3>
//               <p className="text-xs text-slate-600 sm:text-sm">{current.text}</p>
//             </div>
//           </div>

//           {/* ---------------- 1. DOCTOR ---------------- */}
//           {step === 0 && (
//             <div className="grid gap-3">
//               <div className="grid gap-3 sm:grid-cols-[1fr_220px]">
//                 <div className="relative">
//                   <Search size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
//                   <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search doctor, speciality or area" className={`${control} pl-10`} />
//                 </div>
//                 <select value={specFilter} onChange={(event) => setSpecFilter(event.target.value)} className={control} aria-label="Filter by speciality">
//                   <option value="all">All specialities</option>
//                   {specialityOptions.map(([slug, name]) => <option key={slug} value={slug}>{name}</option>)}
//                 </select>
//               </div>

//               <div className="flex items-center justify-between text-sm">
//                 <button type="button" onClick={toggleAllVisible} disabled={!visible.length} className="font-semibold text-sky-700 hover:underline disabled:opacity-50">
//                   {allVisibleSelected ? "Clear all" : `Select all (${visible.length})`}
//                 </button>
//                 <span className="font-semibold text-navy">{chosenDoctors.length} selected</span>
//               </div>

//               <div className="max-h-[38vh] overflow-y-auto rounded-xl border border-slate-200 sm:max-h-[42vh]">
//                 {visible.length ? (
//                   visible.map((doctor) => {
//                     const on = data.doctors.includes(doctor.key);
//                     return (
//                       <label key={doctor.key} className={`flex cursor-pointer items-start gap-3 border-b border-slate-100 px-3 py-3 last:border-b-0 hover:bg-brand-50 ${on ? "bg-brand-50/70" : ""}`}>
//                         <input type="checkbox" checked={on} onChange={() => toggleDoctor(doctor.key)} className="mt-1 h-5 w-5 shrink-0 accent-brand-700" />
//                         <span className="min-w-0">
//                           <span className="block break-words font-semibold leading-snug text-navy">{doctor.name}</span>
//                           <span className="block text-sm text-slate-500">
//                             {doctor.speciality}{doctor.place && ` · ${doctor.place}`}{doctor.google && " · Google listing"}
//                           </span>
//                         </span>
//                       </label>
//                     );
//                   })
//                 ) : (
//                   <p className="p-4 text-sm text-slate-500">No doctors found here. You can add a doctor by name below.</p>
//                 )}
//               </div>

//               <Field label="Doctor not in the list? Enter the name" optional>
//                 <div className="flex gap-2">
//                   <input
//                     value={manualInput}
//                     onChange={(event) => setManualInput(event.target.value)}
//                     onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addManual(); } }}
//                     placeholder="Dr. name"
//                     className={control}
//                   />
//                   <button type="button" onClick={addManual} className="btn-outline shrink-0 px-4"><Plus size={18} /> Add</button>
//                 </div>
//               </Field>

//               {data.manual.length > 0 && (
//                 <div className="flex flex-wrap gap-2">
//                   {data.manual.map((doctor) => (
//                     <Chip key={doctor.key} tone="sky" onRemove={() => setTop({ manual: data.manual.filter((x) => x.key !== doctor.key) })}>{doctor.name}</Chip>
//                   ))}
//                 </div>
//               )}
//               {err("doctors") && <p className="text-sm font-medium text-red-600">{err("doctors")}</p>}
//             </div>
//           )}

//           {/* ---------------- 2. PERSONAL INFORMATION ---------------- */}
//           {step === 1 && (
//             <div className="grid gap-4 sm:grid-cols-2">
//               <Field label="Quotation for" required error={err("quotationForOther")}>
//                 <select value={data.quotationFor} onChange={(event) => changeQuotationFor(event.target.value)} className={control}>
//                   {QUOTATION_FOR.map((item) => <option key={item}>{item}</option>)}
//                 </select>
//               </Field>

//               {data.quotationFor === "Other" ? (
//                 <Field label="Relation" required error={err("quotationForOther")}>
//                   <input value={data.quotationForOther} onChange={(event) => setTop({ quotationForOther: event.target.value })} placeholder="e.g. Uncle, Neighbour" className={control} />
//                 </Field>
//               ) : (
//                 <Field label="Full name" required error={err("person.name")}>
//                   <input {...bind("person", "name")} placeholder="Patient's full name" className={control} />
//                 </Field>
//               )}

//               {data.quotationFor === "Other" && (
//                 <Field label="Full name" required error={err("person.name")} className="sm:col-span-2">
//                   <input {...bind("person", "name")} placeholder="Patient's full name" className={control} />
//                 </Field>
//               )}

//               <div className="grid gap-4 sm:col-span-2 sm:grid-cols-3">
//                 <Field label="Date of birth" optional>
//                   <input type="date" max={new Date().toISOString().slice(0, 10)} value={data.person.dob} onChange={(event) => changeDob(event.target.value)} className={control} />
//                 </Field>
//                 <Field label="Age" required error={err("person.age")}>
//                   <input {...bind("person", "age")} type="number" inputMode="numeric" min={0} max={120} placeholder="Years" className={control} />
//                 </Field>
//                 <Field label="Gender" required error={err("person.gender")}>
//                   <select {...bind("person", "gender")} className={control}>
//                     <option value="">Select</option>
//                     <option>Female</option>
//                     <option>Male</option>
//                     <option>Other</option>
//                   </select>
//                 </Field>
//               </div>

//               <Field label="Contact" required error={err("person.phone")} hint={data.quotationFor === "Myself" ? undefined : "Your number, so doctors can reach you."}>
//                 <div className="flex">
//                   <span className="grid shrink-0 place-items-center rounded-l-xl border border-r-0 border-slate-200 bg-slate-50 px-3 text-sm font-semibold text-slate-600">+91</span>
//                   <input {...bind("person", "phone")} onChange={(event) => set("person", "phone", event.target.value.replace(/\D/g, "").slice(0, 10))} inputMode="numeric" maxLength={10} placeholder="10 digit mobile number" className={`${control} rounded-l-none`} />
//                 </div>
//               </Field>
//               <Field label="Email" optional error={err("person.email")}>
//                 <input {...bind("person", "email")} type="email" placeholder="name@email.com" className={control} />
//               </Field>

//               <Field label="Address" optional className="sm:col-span-2">
//                 <input {...bind("person", "address")} placeholder="House no., street, locality" className={control} />
//               </Field>

//               <Field label="State" optional>
//                 <input {...bind("person", "state")} list="quote-states" placeholder="Search state" className={control} />
//                 <datalist id="quote-states">{STATES.map((state) => <option key={state} value={state} />)}</datalist>
//               </Field>
//               <Field label="City" optional>
//                 <input {...bind("person", "city")} placeholder="City" className={control} />
//               </Field>
//               <Field label="Pin code" optional error={err("person.pincode")}>
//                 <input {...bind("person", "pincode")} onChange={(event) => set("person", "pincode", event.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" placeholder="Pin code" className={control} />
//               </Field>
//               <Field label="Country" optional>
//                 <input {...bind("person", "country")} className={control} />
//               </Field>
//             </div>
//           )}

//           {/* ---------------- 3. TREATMENT ---------------- */}
//           {step === 2 && (
//             <div className="grid gap-4">
//               <Field label="Surgery, procedure or test needed" required error={err("treatment.items")}>
//                 <div className="flex gap-2">
//                   <input
//                     value={itemInput}
//                     onChange={(event) => setItemInput(event.target.value)}
//                     onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addItem(); } }}
//                     list="quote-treatments"
//                     placeholder="e.g. Knee replacement, MRI brain"
//                     className={control}
//                   />
//                   <datalist id="quote-treatments">{TREATMENT_SUGGESTIONS.map((name) => <option key={name} value={name} />)}</datalist>
//                   <button type="button" onClick={addItem} className="btn-outline shrink-0 px-4"><Plus size={18} /> Add</button>
//                 </div>
//               </Field>

//               {data.treatment.items.length > 0 && (
//                 <div className="flex flex-wrap gap-2">
//                   {data.treatment.items.map((item) => (
//                     <Chip key={item} onRemove={() => set("treatment", "items", data.treatment.items.filter((x) => x !== item))}>{item}</Chip>
//                   ))}
//                 </div>
//               )}

//               <div>
//                 <span className="mb-1.5 block text-[13px] font-semibold text-slate-600">What kind of need is this? <span className="font-normal text-slate-400">(optional)</span></span>
//                 <div className="flex flex-wrap gap-2">
//                   {NEED_TYPES.map((item) => (
//                     <Toggle key={item} active={data.treatment.needType === item} onClick={() => set("treatment", "needType", data.treatment.needType === item ? "" : item)}>{item}</Toggle>
//                   ))}
//                 </div>
//               </div>

//               <div className="grid gap-4 sm:grid-cols-2">
//                 <Field label="How soon is it needed?" optional>
//                   <select {...bind("treatment", "timeline")} className={control}>
//                     <option value="">Select</option>
//                     {TIMELINES.map((item) => <option key={item}>{item}</option>)}
//                   </select>
//                 </Field>
//                 <Field label="Preferred date" optional>
//                   <input type="date" min={new Date().toISOString().slice(0, 10)} {...bind("treatment", "preferredDate")} className={control} />
//                 </Field>
//                 <Field label="Preferred hospital / area" optional className="sm:col-span-2">
//                   <input {...bind("treatment", "hospitalPref")} placeholder="Hospital name or area, if any" className={control} />
//                 </Field>
//               </div>
//             </div>
//           )}

//           {/* ---------------- 4. CURRENT TREATMENT ---------------- */}
//           {step === 3 && (
//             <div className="grid gap-4">
//               <div>
//                 <span className="mb-1.5 block text-[13px] font-semibold text-slate-600">Is the patient taking any treatment at present? <span className="text-red-600">*</span></span>
//                 <div className="flex flex-wrap gap-2">
//                   {["Yes", "No"].map((item) => (
//                     <Toggle key={item} active={data.current.onTreatment === item} onClick={() => set("current", "onTreatment", item)}>{item}</Toggle>
//                   ))}
//                 </div>
//                 {err("current.onTreatment") && <span className="mt-1 block text-xs font-medium text-red-600">{err("current.onTreatment")}</span>}
//               </div>

//               {data.current.onTreatment === "Yes" && (
//                 <>
//                   <div className="grid gap-4 sm:grid-cols-2">
//                     <Field label="Treating doctor / hospital" optional>
//                       <input {...bind("current", "doctorOrHospital")} placeholder="Name of doctor or hospital" className={control} />
//                     </Field>
//                     <Field label="Under treatment since" optional>
//                       <input {...bind("current", "since")} placeholder="e.g. 6 months, Jan 2025" className={control} />
//                     </Field>
//                   </div>

//                   <Field label="Medicines being taken" optional>
//                     <div className="flex gap-2">
//                       <input
//                         value={medInput}
//                         onChange={(event) => setMedInput(event.target.value)}
//                         onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addMedicine(); } }}
//                         placeholder="Medicine name and dose"
//                         className={control}
//                       />
//                       <button type="button" onClick={addMedicine} className="btn-outline shrink-0 px-4"><Plus size={18} /> Add</button>
//                     </div>
//                   </Field>
//                   {data.current.medicines.length > 0 && (
//                     <div className="flex flex-wrap gap-2">
//                       {data.current.medicines.map((item) => (
//                         <Chip key={item} tone="sky" onRemove={() => set("current", "medicines", data.current.medicines.filter((x) => x !== item))}>{item}</Chip>
//                       ))}
//                     </div>
//                   )}
//                 </>
//               )}

//               <Field label="Past surgeries or hospital stays" optional>
//                 <textarea rows={3} {...bind("current", "pastSurgeries")} placeholder="Surgery name and year, if any" className={`${control} resize-none`} />
//               </Field>
//             </div>
//           )}

//           {/* ---------------- 5. HEALTH INFORMATION ---------------- */}
//           {step === 4 && (
//             <div className="grid gap-4">
//               <div>
//                 <span className="mb-1.5 block text-[13px] font-semibold text-slate-600">Health conditions <span className="font-normal text-slate-400">(select all that apply)</span></span>
//                 <div className="flex flex-wrap gap-2">
//                   {CONDITIONS.map((item) => (
//                     <Toggle key={item} active={data.health.conditions.includes(item)} onClick={() => toggleCondition(item)}>{item}</Toggle>
//                   ))}
//                   <Toggle active={data.health.conditions.includes("None")} onClick={() => set("health", "conditions", data.health.conditions.includes("None") ? [] : ["None"])}>None of these</Toggle>
//                 </div>
//               </div>

//               <div className="grid gap-4 sm:grid-cols-2">
//                 <Field label="Other conditions" optional>
//                   <input {...bind("health", "otherCondition")} placeholder="Anything not listed above" className={control} />
//                 </Field>
//                 <Field label="Allergies" optional>
//                   <input {...bind("health", "allergies")} placeholder="Drug, food or other allergies" className={control} />
//                 </Field>
//                 <Field label="Smoking" optional>
//                   <select {...bind("health", "smoking")} className={control}>
//                     <option value="">Select</option>
//                     <option>Never</option>
//                     <option>Former smoker</option>
//                     <option>Current smoker</option>
//                   </select>
//                 </Field>
//                 <Field label="Alcohol" optional>
//                   <select {...bind("health", "alcohol")} className={control}>
//                     <option value="">Select</option>
//                     <option>Never</option>
//                     <option>Occasionally</option>
//                     <option>Regularly</option>
//                   </select>
//                 </Field>
//                 {data.person.gender === "Female" && (
//                   <Field label="Pregnant?" optional>
//                     <select {...bind("health", "pregnant")} className={control}>
//                       <option value="">Select</option>
//                       <option>No</option>
//                       <option>Yes</option>
//                       <option>Not sure</option>
//                     </select>
//                   </Field>
//                 )}
//                 <Field label="Insurance" optional>
//                   <select {...bind("health", "insurance")} className={control}>
//                     <option value="">Select</option>
//                     {INSURANCE.map((item) => <option key={item}>{item}</option>)}
//                   </select>
//                 </Field>
//                 <Field label="Family history" optional className="sm:col-span-2">
//                   <input {...bind("health", "familyHistory")} placeholder="e.g. Father had heart disease" className={control} />
//                 </Field>
//               </div>
//               <SectionNote>Your health details are shared only with the doctors you selected.</SectionNote>
//             </div>
//           )}

//           {/* ---------------- 6. VITALS ---------------- */}
//           {step === 5 && (
//             <div className="grid gap-4">
//               <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
//                 <Field label="Height (cm)" optional error={err("vitals.height")}><input {...bind("vitals", "height")} type="number" inputMode="decimal" placeholder="e.g. 165" className={control} /></Field>
//                 <Field label="Weight (kg)" optional error={err("vitals.weight")}><input {...bind("vitals", "weight")} type="number" inputMode="decimal" placeholder="e.g. 62" className={control} /></Field>
//                 <div className="col-span-2 flex items-end lg:col-span-1">
//                   <div className="w-full rounded-xl border border-dashed border-brand-300 bg-brand-50/60 px-4 py-2.5">
//                     <p className="text-xs font-semibold text-slate-500">BMI (calculated)</p>
//                     <p className="font-extrabold text-brand-800">{bmi ? `${bmi.value} · ${bmi.group}` : "Add height & weight"}</p>
//                   </div>
//                 </div>
//                 <Field label="BP systolic (mmHg)" optional error={err("vitals.systolic")}><input {...bind("vitals", "systolic")} type="number" inputMode="numeric" placeholder="e.g. 120" className={control} /></Field>
//                 <Field label="BP diastolic (mmHg)" optional error={err("vitals.diastolic")}><input {...bind("vitals", "diastolic")} type="number" inputMode="numeric" placeholder="e.g. 80" className={control} /></Field>
//                 <Field label="Pulse (beats/min)" optional error={err("vitals.pulse")}><input {...bind("vitals", "pulse")} type="number" inputMode="numeric" placeholder="e.g. 72" className={control} /></Field>
//                 <Field label="Blood sugar (mg/dL)" optional error={err("vitals.sugar")}><input {...bind("vitals", "sugar")} type="number" inputMode="numeric" placeholder="e.g. 98" className={control} /></Field>
//                 <Field label="Sugar reading type" optional>
//                   <select {...bind("vitals", "sugarType")} className={control}>
//                     <option>Fasting</option>
//                     <option>After meals</option>
//                     <option>Random</option>
//                   </select>
//                 </Field>
//                 <Field label="SpO2 (%)" optional error={err("vitals.spo2")}><input {...bind("vitals", "spo2")} type="number" inputMode="numeric" placeholder="e.g. 98" className={control} /></Field>
//                 <Field label="Temperature (°F)" optional error={err("vitals.temp")}><input {...bind("vitals", "temp")} type="number" inputMode="decimal" placeholder="e.g. 98.6" className={control} /></Field>
//               </div>
//               <SectionNote>Skip anything you do not have. Doctors may ask for fresh readings before they confirm a final quote.</SectionNote>
//             </div>
//           )}

//           {/* ---------------- 7. REPORTS ---------------- */}
//           {step === 6 && (
//             <div className="grid gap-4">
//               {oldFiles.length > 0 && (
//                 <SectionNote>
//                   This draft had these files: <b>{oldFiles.join(", ")}</b>. Files cannot be kept inside a saved draft, so please attach them again.
//                 </SectionNote>
//               )}
//               <FileUploader files={files} setFiles={(next) => { dirty.current = true; setFiles(next); }} label="Upload prescriptions, reports, scans or documents" />
//               <p className="text-xs text-slate-500">Good to add: previous reports, MRI / CT / X-ray images, discharge summary, current prescription.</p>
//             </div>
//           )}

//           {/* ---------------- 8. OTHER DETAILS + REVIEW ---------------- */}
//           {step === 7 && (
//             <div className="grid gap-4">
//               <Field label="Notes for the doctors" optional>
//                 <textarea rows={4} {...bind("other", "notes")} placeholder="Symptoms, what you want to know, hospital preference, budget..." className={`${control} resize-none`} />
//               </Field>
//               <Field label="Best time to contact you" optional>
//                 <select {...bind("other", "contactTime")} className={control}>
//                   {["Anytime", "Morning (9 AM - 12 PM)", "Afternoon (12 PM - 4 PM)", "Evening (4 PM - 8 PM)"].map((item) => <option key={item}>{item}</option>)}
//                 </select>
//               </Field>

//               <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm">
//                 <p className="font-extrabold text-navy">Review before sending</p>
//                 <dl className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2">
//                   {[
//                     ["Doctors", chosenDoctors.map((d) => d.name).join(", ") || "-"],
//                     ["Quotation for", `${data.quotationFor === "Other" && data.quotationForOther ? data.quotationForOther : data.quotationFor} · ${data.person.name || "-"}`],
//                     ["Age / gender", `${data.person.age || "-"} / ${data.person.gender || "-"}`],
//                     ["Contact", `+91 ${data.person.phone || "-"}`],
//                     ["Treatment", [...data.treatment.items, itemInput.trim()].filter(Boolean).join(", ") || "-"],
//                     ["Current treatment", data.current.onTreatment || "-"],
//                     ["Conditions", [...data.health.conditions, data.health.otherCondition].filter(Boolean).join(", ") || "-"],
//                     ["Files", String(files.length + oldFiles.length)],
//                   ].map(([label, value]) => (
//                     <div key={label} className="min-w-0">
//                       <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</dt>
//                       <dd className="break-words font-medium text-navy">{value}</dd>
//                     </div>
//                   ))}
//                 </dl>
//               </div>

//               <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3 hover:bg-brand-50">
//                 <input type="checkbox" checked={data.other.consent} onChange={(event) => set("other", "consent", event.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-brand-700" />
//                 <span className="text-sm leading-6 text-slate-700">
//                   I agree to share these details with the selected doctors so they can send me a quote.
//                   {err("other.consent") && <span className="block font-medium text-red-600">{err("other.consent")}</span>}
//                 </span>
//               </label>
//             </div>
//           )}
//         </div>

//         {/* footer */}
//         <div className="shrink-0 border-t border-slate-100 bg-white px-4 py-3 sm:px-6" style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
//           <div className="flex items-center justify-between gap-3">
//             <button type="button" onClick={back} disabled={step === 0} className="btn-outline px-4 py-2.5 disabled:cursor-not-allowed disabled:opacity-40 sm:px-6">
//               <ArrowLeft size={18} /> <span className="hidden sm:inline">Previous</span><span className="sm:hidden">Back</span>
//             </button>

//             <button type="button" onClick={close} className="hidden text-sm font-semibold text-slate-500 hover:text-brand-700 hover:underline md:inline">
//               Save draft & close
//             </button>

//             {step < STEPS.length - 1 ? (
//               <button type="button" onClick={next} className="btn-primary px-6 py-2.5 sm:px-8">
//                 Next <ArrowRight size={18} />
//               </button>
//             ) : (
//               <button type="button" onClick={submit} disabled={busy} className="btn-primary px-6 py-2.5 disabled:opacity-60 sm:px-8">
//                 {busy ? <><Loader2 size={18} className="animate-spin" /> Please wait...</> : <><Send size={18} /> Send quote request</>}
//               </button>
//             )}
//           </div>
//         </div>
//       </div>
//     </Shell>
//   );
// }


// /** Right-side popup (same style as the login popup). WIDTH: change max-w-[680px] below. */
// function Shell({ title, subtitle, onClose, children }) {
//   return (
//     <div className="fixed inset-0 z-[80]">
//       <button aria-label="Close popup" onClick={onClose} className="absolute inset-0 h-full w-full cursor-default bg-navy/50" />
//       <section
//         role="dialog"
//         aria-modal="true"
//         aria-label={title}
//         className="popup-right absolute right-0 top-0 flex h-[100dvh] w-full max-w-[680px] flex-col overflow-hidden bg-white shadow-soft"
//       >
//         <div className="flex shrink-0 items-start justify-between gap-3 bg-gradient-to-r from-navy to-sky-600 px-4 py-4 text-white sm:px-6">
//           <div className="min-w-0">
//             <h2 className="text-xl font-extrabold text-white sm:text-2xl">{title}</h2>
//             {subtitle && <p className="mt-0.5 text-xs text-white/85 sm:text-sm">{subtitle}</p>}
//           </div>
//           <button onClick={onClose} aria-label="Close" className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-white hover:bg-white/15">
//             <X size={24} />
//           </button>
//         </div>
//         <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">{children}</div>
//       </section>
//     </div>
//   );
// }
// /** Popup frame: full screen on phones, centred card on tablet / desktop. WIDTH: change sm:max-w-4xl below. */
// // function Shell({ title, subtitle, onClose, children }) {
// //   return (
// //     <div className="fixed inset-0 z-[80] flex items-stretch justify-center sm:items-center sm:p-4 lg:p-6">
// //       <button aria-label="Close popup" onClick={onClose} className="absolute inset-0 h-full w-full cursor-default bg-navy/55" />
// //       <section
// //         role="dialog"
// //         aria-modal="true"
// //         aria-label={title}
// //         className="popup-panel relative flex h-[100dvh] w-full flex-col overflow-hidden bg-white shadow-soft sm:h-auto sm:max-h-[94vh] sm:min-h-[560px] sm:max-w-4xl sm:rounded-3xl"
// //       >
// //         <div className="flex shrink-0 items-start justify-between gap-3 bg-gradient-to-r from-navy to-sky-600 px-4 py-4 text-white sm:px-6">
// //           <div className="min-w-0">
// //             <h2 className="text-xl font-extrabold text-white sm:text-2xl">{title}</h2>
// //             {subtitle && <p className="mt-0.5 text-xs text-white/85 sm:text-sm">{subtitle}</p>}
// //           </div>
// //           <button onClick={onClose} aria-label="Close" className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-white hover:bg-white/15">
// //             <X size={24} />
// //           </button>
// //         </div>
// //         <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">{children}</div>
// //       </section>
// //     </div>
// //   );
// // }

// /** Mounted once in App.jsx. Renders nothing until openQuote() is called. */
// export default function QuoteWizard() {
//   const { open, options, nonce, closeQuote } = useQuote();
//   const { user } = useAuth();
//   if (!open || !user) return null;
//   // key = fresh form every time it is opened
//   return <Wizard key={nonce} options={options} onClose={closeQuote} />;
// }
