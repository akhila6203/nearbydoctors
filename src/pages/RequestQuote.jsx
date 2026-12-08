import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  BadgeCheck, CalendarDays, CheckCircle2, ChevronDown, ClipboardList, FileText, ListChecks,
  Loader2, LockKeyhole, Plus, Search, Send, Stethoscope, Trophy, UserRound, X,
} from "lucide-react";
import PageBanner from "../components/PageBanner";
import { FileUploader, SidePopup, useRequireLogin } from "../components/SidePopup";
import { useAuth } from "../context/AuthContext";
import { useLocationContext } from "../context/LocationContext";
import { getSpeciality } from "../data/specialities";
import { surgicalSpecialities, testSpecialities } from "../data/secondOpinion";

/**
 * Quote requests (UI demo, saved in localStorage).
 * request = { ref, userId, patient:{name,phone,email,city}, items:[string], doctors:[{key,name,speciality,manual}],
 *             quotes:{ [doctorKey]: { status: "awaiting"|"quoted"|"accepted"|"declined", amount, note, validTill, quotedAt } },
 *             date, notes, files:[{name,size}], cancelled, createdAt }
 * With a backend: replace these 3 functions with API calls and let doctors post their quotes there.
 */
const KEY = "nd_quote_requests";

const readAll = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
};

const writeAll = (list) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* storage full / blocked */
  }
};

const loadQuoteRequests = (userId) => readAll().filter((request) => request.userId === userId);

const addQuoteRequest = (request) => writeAll([request, ...readAll()]);

const updateQuoteRequest = (ref, change) =>
  writeAll(readAll().map((request) => (request.ref === ref ? change(request) : request)));

/** awaiting | quoted | accepted | cancelled */
const requestStatus = (request) => {
  if (request.cancelled) return "cancelled";
  const quotes = Object.values(request.quotes || {});
  if (quotes.some((quote) => quote.status === "accepted")) return "accepted";
  if (quotes.some((quote) => quote.status === "quoted")) return "quoted";
  return "awaiting";
};

const quotedCount = (request) =>
  Object.values(request.quotes || {}).filter((quote) => quote.status !== "awaiting").length;

const EMAIL_RE = /^\S+@\S+\.\S+$/;
const SUGGESTIONS = [...surgicalSpecialities, ...testSpecialities].map((item) => item.name);


function Form({ initialDoctorIds, onClose, onCreated }) {
  const { user } = useAuth();
  const { doctors, location } = useLocationContext();

  const [form, setForm] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    email: user?.email || "",
    city: user?.city || "",
    date: "",
    notes: "",
  });
  const [items, setItems] = useState([]);
  const [itemInput, setItemInput] = useState("");
  const [selected, setSelected] = useState(initialDoctorIds || []); // doctor keys
  const [manual, setManual] = useState([]); // doctors typed by the patient
  const [manualInput, setManualInput] = useState("");
  const [search, setSearch] = useState("");
  const [files, setFiles] = useState([]);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);

  const update = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }));
    setErrors((current) => ({ ...current, [key]: "" }));
  };

  /* ---------- surgery / tests ---------- */
  const addItem = () => {
    const value = itemInput.trim();
    if (!value) return;
    if (!items.some((item) => item.toLowerCase() === value.toLowerCase())) setItems((current) => [...current, value]);
    setItemInput("");
    setErrors((current) => ({ ...current, items: "" }));
  };

  /* ---------- doctors ---------- */
  const list = useMemo(
    () =>
      doctors.map((doctor) => ({
        key: String(doctor.id),
        name: doctor.name,
        speciality: getSpeciality(doctor.speciality)?.name || "Doctor",
        place: doctor.area || doctor.city || "",
        google: doctor.source === "google",
      })),
    [doctors]
  );

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return q ? list.filter((doctor) => `${doctor.name} ${doctor.speciality} ${doctor.place}`.toLowerCase().includes(q)) : list;
  }, [list, search]);

  const toggleDoctor = (key) => {
    setSelected((current) => (current.includes(key) ? current.filter((id) => id !== key) : [...current, key]));
    setErrors((current) => ({ ...current, doctors: "" }));
  };

  const allVisibleSelected = visible.length > 0 && visible.every((doctor) => selected.includes(doctor.key));
  const toggleAllVisible = () => {
    const keys = visible.map((doctor) => doctor.key);
    setSelected((current) => (allVisibleSelected ? current.filter((key) => !keys.includes(key)) : [...new Set([...current, ...keys])]));
    setErrors((current) => ({ ...current, doctors: "" }));
  };

  const addManual = () => {
    const name = manualInput.trim();
    if (!name) return;
    setManual((current) => [...current, { key: `manual_${Date.now()}_${current.length}`, name, speciality: "Added by you", manual: true }]);
    setManualInput("");
    setErrors((current) => ({ ...current, doctors: "" }));
  };

  const chosenDoctors = [
    ...list.filter((doctor) => selected.includes(doctor.key)),
    // doctors preselected from a link but not in the loaded list still count
    ...selected.filter((key) => !list.some((doctor) => doctor.key === key)).map((key) => ({ key, name: "Selected doctor", speciality: "" })),
    ...manual,
  ];

  /* ---------- submit ---------- */
  const submit = (event) => {
    event.preventDefault();
    const next = {};
    if (!form.name.trim()) next.name = "Enter patient name.";
    if (!/^[6-9]\d{9}$/.test(form.phone.trim())) next.phone = "Enter a valid 10 digit mobile number.";
    if (!EMAIL_RE.test(form.email.trim())) next.email = "Enter a valid email.";
    // an item typed but not yet added still counts
    if (!items.length && !itemInput.trim()) next.items = "Add at least one surgery or test.";
    if (!chosenDoctors.length) next.doctors = "Select at least one doctor.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setBusy(true);
    const finalItems = itemInput.trim() && !items.includes(itemInput.trim()) ? [...items, itemInput.trim()] : items;
    const request = {
      ref: `RQ${Date.now().toString().slice(-6)}`,
      userId: user?.id,
      patient: { name: form.name.trim(), phone: form.phone.trim(), email: form.email.trim(), city: form.city.trim() || location?.label || "" },
      items: finalItems,
      doctors: chosenDoctors.map(({ key, name, speciality, manual: isManual }) => ({ key, name, speciality, manual: Boolean(isManual) })),
      quotes: Object.fromEntries(chosenDoctors.map((doctor) => [doctor.key, { status: "awaiting" }])),
      date: form.date,
      notes: form.notes.trim(),
      // TODO (backend): upload item.file for each file. Only names/sizes are saved in this demo.
      files: files.map(({ file }) => ({ name: file.name, size: file.size })),
      cancelled: false,
      createdAt: new Date().toISOString(),
    };
    addQuoteRequest(request);
    setBusy(false);
    setDone(request);
    onCreated?.(request);
  };

  const err = (key) => errors[key] && <span className="mt-1 block text-sm text-red-600">{errors[key]}</span>;
  const label = (text, required = true) => (
    <span className="mb-1 block font-semibold text-navy">
      {text} {required && <span className="text-red-600">*</span>}
    </span>
  );

  if (done) {
    return (
      <div className="py-10 text-center">
        <CheckCircle2 size={60} className="mx-auto text-brand-600" />
        <h3 className="mt-4 text-2xl font-extrabold">Quote request sent</h3>
        <p className="mt-2 text-slate-600">
          Reference number: <b className="text-navy">{done.ref}</b>
        </p>
        <p className="mx-auto mt-2 max-w-sm text-slate-600">
          Sent to {done.doctors.length} doctor(s) for {done.items.length} item(s). Quotes will appear under
          <b> My quote requests</b> as doctors reply.
        </p>
        <button onClick={onClose} className="btn-primary mt-6 w-full">Track my request</button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-5">
      {/* patient */}
      <div className="grid gap-4">
        <p className="border-b border-slate-100 pb-1 text-[15px] font-bold uppercase tracking-wide text-sky-700">Your contact details</p>
        <label className="block">
          {label("Patient name")}
          <input value={form.name} onChange={update("name")} className="field" />
          {err("name")}
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            {label("Mobile number")}
            <input value={form.phone} onChange={update("phone")} maxLength={10} inputMode="numeric" className="field" />
            {err("phone")}
          </label>
          <label className="block">
            {label("Email")}
            <input type="email" value={form.email} onChange={update("email")} className="field" />
            {err("email")}
          </label>
        </div>
        <p className="-mt-1 text-sm text-slate-500">Your mobile number and email are shared only with the doctors you select.</p>
      </div>

      {/* surgery / tests */}
      <div className="grid gap-3">
        <p className="border-b border-slate-100 pb-1 text-[15px] font-bold uppercase tracking-wide text-sky-700">Surgery / tests needed</p>
        <div>
          {label("Add surgery, procedure or test")}
          <div className="flex gap-2">
            <input
              value={itemInput}
              onChange={(event) => setItemInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  addItem();
                }
              }}
              list="quote-suggestions"
              placeholder="e.g. Knee replacement, MRI brain"
              className="field"
            />
            <datalist id="quote-suggestions">
              {SUGGESTIONS.map((name) => <option key={name} value={name} />)}
            </datalist>
            <button type="button" onClick={addItem} className="btn-outline shrink-0 px-4">
              <Plus size={18} /> Add
            </button>
          </div>
          {err("items")}
        </div>
        {items.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {items.map((item) => (
              <span key={item} className="inline-flex items-center gap-1 rounded-full bg-brand-50 py-1 pl-3 pr-1 font-medium text-brand-800">
                {item}
                <button type="button" aria-label={`Remove ${item}`} onClick={() => setItems((current) => current.filter((x) => x !== item))} className="grid h-6 w-6 place-items-center rounded-full hover:bg-brand-100">
                  <X size={15} />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* doctors */}
      <div className="grid gap-3">
        <p className="border-b border-slate-100 pb-1 text-[15px] font-bold uppercase tracking-wide text-sky-700">Select doctors</p>

        <div className="relative">
          <Search size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search doctor, speciality or area" className="field pl-10" />
        </div>

        <div className="flex items-center justify-between text-sm">
          <button type="button" onClick={toggleAllVisible} disabled={!visible.length} className="font-semibold text-sky-700 hover:underline disabled:opacity-50">
            {allVisibleSelected ? "Clear all" : `Select all (${visible.length})`}
          </button>
          <span className="font-semibold text-navy">{chosenDoctors.length} selected</span>
        </div>

        <div className="max-h-64 overflow-y-auto rounded-xl border border-slate-200">
          {visible.length ? (
            visible.map((doctor) => (
              <label key={doctor.key} className="flex cursor-pointer items-start gap-3 border-b border-slate-100 px-3 py-2.5 last:border-b-0 hover:bg-brand-50">
                <input type="checkbox" checked={selected.includes(doctor.key)} onChange={() => toggleDoctor(doctor.key)} className="mt-1 h-5 w-5 shrink-0 accent-brand-700" />
                <span className="min-w-0">
                  <span className="block break-words font-semibold leading-snug text-navy">{doctor.name}</span>
                  <span className="block text-sm text-slate-500">
                    {doctor.speciality}{doctor.place && ` · ${doctor.place}`}{doctor.google && " · Google listing"}
                  </span>
                </span>
              </label>
            ))
          ) : (
            <p className="p-4 text-sm text-slate-500">No doctors found here. You can add a doctor by name below.</p>
          )}
        </div>

        <div>
          <span className="mb-1 block font-semibold text-navy">Doctor not in the list? Enter the name</span>
          <div className="flex gap-2">
            <input
              value={manualInput}
              onChange={(event) => setManualInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  addManual();
                }
              }}
              placeholder="Dr. name"
              className="field"
            />
            <button type="button" onClick={addManual} className="btn-outline shrink-0 px-4">
              <Plus size={18} /> Add
            </button>
          </div>
        </div>

        {manual.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {manual.map((doctor) => (
              <span key={doctor.key} className="inline-flex items-center gap-1 rounded-full bg-sky-50 py-1 pl-3 pr-1 font-medium text-sky-800">
                {doctor.name}
                <button type="button" aria-label={`Remove ${doctor.name}`} onClick={() => setManual((current) => current.filter((x) => x.key !== doctor.key))} className="grid h-6 w-6 place-items-center rounded-full hover:bg-sky-100">
                  <X size={15} />
                </button>
              </span>
            ))}
          </div>
        )}
        {err("doctors")}
      </div>

      {/* extra */}
      <div className="grid gap-4">
        <p className="border-b border-slate-100 pb-1 text-[15px] font-bold uppercase tracking-wide text-sky-700">More details (optional)</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            {label("City", false)}
            <input value={form.city} onChange={update("city")} placeholder={location?.label} className="field" />
          </label>
          <label className="block">
            {label("Preferred date", false)}
            <input type="date" value={form.date} onChange={update("date")} className="field" />
          </label>
        </div>
        <label className="block">
          {label("Notes for the doctors", false)}
          <textarea rows={3} value={form.notes} onChange={update("notes")} className="field resize-none" placeholder="Diagnosis, insurance, hospital preference..." />
        </label>
        <div>
          {label("Reports / scans", false)}
          <FileUploader files={files} setFiles={setFiles} />
        </div>
      </div>

      <button type="submit" disabled={busy} className="btn-primary w-full disabled:opacity-60">
        {busy ? <><Loader2 size={20} className="animate-spin" /> Please wait...</> : <><Send size={18} /> Send quote request</>}
      </button>
    </form>
  );
}

/** Right-side popup: "Request a quote". Opens fresh every time (key). */
function QuotePopup({ open, onClose, onCreated, initialDoctorIds }) {
  return (
    <SidePopup open={open} onClose={onClose} title="Request a quote" subtitle="Select doctors, add surgery or tests, get quotes">
      <Form initialDoctorIds={initialDoctorIds} onClose={onClose} onCreated={onCreated} />
    </SidePopup>
  );
}

const STEPS = [
  { icon: Stethoscope, title: "Choose doctors & surgery / tests", text: "Pick one or many doctors and add what you need quoted." },
  { icon: FileText, title: "Doctors send their quotes", text: "Each doctor replies with their own price. Any number of quotes can come in." },
  { icon: ListChecks, title: "Compare, track & decide", text: "See every quote in one place and accept the one that suits you." },
];

const STATUS = {
  awaiting: { label: "Waiting for quotes", cls: "bg-amber-50 text-amber-800 border-amber-200" },
  quoted: { label: "Quotes received", cls: "bg-brand-50 text-brand-800 border-brand-200" },
  accepted: { label: "Quote accepted", cls: "bg-sky-50 text-sky-800 border-sky-200" },
  cancelled: { label: "Cancelled", cls: "bg-slate-100 text-slate-600 border-slate-200" },
};

const FILTERS = [
  { id: "all", label: "All" },
  { id: "awaiting", label: "Waiting" },
  { id: "quoted", label: "Quotes received" },
  { id: "closed", label: "Closed" },
];

const money = (value) => `₹${Number(value).toLocaleString("en-IN")}`;
const day = (iso) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

/** Request sent -> Doctors reviewing -> Quotes received -> Decision made */
function Progress({ status }) {
  const labels = ["Request sent", "Doctors reviewing", "Quotes received", "Decision made"];
  const active = status === "accepted" ? 3 : status === "quoted" ? 2 : 1;
  return (
    <ol className="grid grid-cols-4 gap-1">
      {labels.map((label, index) => (
        <li key={label} className="text-center">
          <div className="flex items-center">
            <span className={`h-0.5 flex-1 ${index === 0 ? "bg-transparent" : index <= active ? "bg-brand-600" : "bg-slate-200"}`} />
            <span className={`grid h-7 w-7 place-items-center rounded-full text-xs font-bold ${index <= active ? "bg-brand-700 text-white" : "bg-slate-200 text-slate-500"}`}>
              {index + 1}
            </span>
            <span className={`h-0.5 flex-1 ${index === labels.length - 1 ? "bg-transparent" : index < active ? "bg-brand-600" : "bg-slate-200"}`} />
          </div>
          <span className={`mt-1 block text-[11px] leading-tight sm:text-xs ${index <= active ? "font-semibold text-brand-800" : "text-slate-500"}`}>{label}</span>
        </li>
      ))}
    </ol>
  );
}

function RequestCard({ request, defaultOpen, onChange }) {
  const [open, setOpen] = useState(defaultOpen);
  const status = requestStatus(request);
  const badge = STATUS[status];
  const quoted = Object.entries(request.quotes).filter(([, quote]) => quote.status !== "awaiting" && quote.status !== "declined");
  const lowest = Math.min(...quoted.filter(([, quote]) => quote.amount).map(([, quote]) => quote.amount));

  const setQuote = (key, patch) =>
    updateQuoteRequest(request.ref, (current) => ({ ...current, quotes: { ...current.quotes, [key]: { ...current.quotes[key], ...patch } } }));

  // Preview only: pretends a doctor replied so you can see the quote UI. Remove when a backend exists.
  const sampleQuote = (key) => {
    const amount = Math.round((20000 + Math.random() * 130000) / 500) * 500;
    setQuote(key, {
      status: "quoted",
      amount,
      note: "Sample quote: includes surgeon fee and hospital stay. Final amount after in-person consultation.",
      validTill: new Date(Date.now() + 14 * 86400000).toISOString(),
      quotedAt: new Date().toISOString(),
      sample: true,
    });
    onChange();
  };

  const act = (key, patch) => {
    setQuote(key, patch);
    onChange();
  };

  const cancel = () => {
    updateQuoteRequest(request.ref, (current) => ({ ...current, cancelled: true }));
    onChange();
  };

  return (
    <article className="card overflow-hidden">
      <button onClick={() => setOpen((v) => !v)} className="flex w-full items-start gap-3 p-4 text-left sm:p-5" aria-expanded={open}>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2">
            <b className="text-navy">{request.ref}</b>
            <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge.cls}`}>{badge.label}</span>
            <span className="flex items-center gap-1 text-sm text-slate-500"><CalendarDays size={15} /> {day(request.createdAt)}</span>
          </span>
          <span className="mt-2 flex flex-wrap gap-1.5">
            {request.items.slice(0, 3).map((item) => (
              <span key={item} className="rounded-full bg-brand-50 px-2.5 py-0.5 text-sm font-medium text-brand-800">{item}</span>
            ))}
            {request.items.length > 3 && <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-sm text-slate-600">+{request.items.length - 3} more</span>}
          </span>
          <span className="mt-2 block text-sm text-slate-600">
            {request.doctors.length} doctor(s) · {quotedCount(request)} quote(s) received
          </span>
        </span>
        <ChevronDown size={22} className={`mt-1 shrink-0 text-slate-500 transition ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="grid gap-5 border-t border-slate-100 p-4 sm:p-5">
          {status !== "cancelled" && <Progress status={status} />}

          <div className="grid gap-1 rounded-xl bg-slate-50 p-3 text-sm text-slate-600 sm:grid-cols-2">
            <span className="flex items-center gap-2"><UserRound size={16} /> {request.patient.name}</span>
            <span>{request.patient.phone} · {request.patient.email}</span>
            {request.date && <span>Preferred date: {day(request.date)}</span>}
            {request.files.length > 0 && <span>{request.files.length} file(s) attached</span>}
            {request.notes && <span className="sm:col-span-2">Notes: {request.notes}</span>}
          </div>

          <div>
            <h4 className="font-bold text-navy">Doctors & quotes</h4>
            <ul className="mt-3 grid gap-3">
              {request.doctors.map((doctor) => {
                const quote = request.quotes[doctor.key] || { status: "awaiting" };
                const isLowest = quote.amount && quote.amount === lowest && quoted.length > 1;
                return (
                  <li key={doctor.key} className={`rounded-xl border p-3 sm:p-4 ${quote.status === "accepted" ? "border-sky-300 bg-sky-50" : "border-slate-200"}`}>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="break-words font-semibold text-navy">{doctor.name}</p>
                        {doctor.speciality && <p className="text-sm text-slate-500">{doctor.speciality}</p>}
                      </div>

                      {quote.status === "awaiting" && (
                        <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">Waiting for quote</span>
                      )}
                      {quote.status === "declined" && (
                        <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">Declined by you</span>
                      )}
                      {quote.status === "accepted" && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-sky-600 px-2.5 py-0.5 text-xs font-semibold text-white"><BadgeCheck size={14} /> Accepted</span>
                      )}
                      {isLowest && quote.status !== "accepted" && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-brand-700 px-2.5 py-0.5 text-xs font-semibold text-white"><Trophy size={13} /> Lowest</span>
                      )}
                    </div>

                    {quote.amount && quote.status !== "declined" && (
                      <div className="mt-3">
                        <p className="text-2xl font-extrabold text-brand-800">{money(quote.amount)}</p>
                        {quote.note && <p className="mt-1 text-sm text-slate-600">{quote.note}</p>}
                        <p className="mt-1 text-xs text-slate-500">
                          Received {day(quote.quotedAt)}{quote.validTill && ` · valid till ${day(quote.validTill)}`}{quote.sample && " · sample preview"}
                        </p>
                      </div>
                    )}

                    <div className="mt-3 flex flex-wrap gap-2">
                      {quote.status === "quoted" && status !== "cancelled" && (
                        <>
                          <button onClick={() => act(doctor.key, { status: "accepted" })} className="btn-primary px-4 py-2 text-sm">Accept quote</button>
                          <button onClick={() => act(doctor.key, { status: "declined" })} className="btn-outline px-4 py-2 text-sm">Decline</button>
                        </>
                      )}
                      {quote.status === "awaiting" && status !== "cancelled" && (
                        <button onClick={() => sampleQuote(doctor.key)} className="text-sm font-semibold text-sky-700 hover:underline">
                          Preview: show a sample quote
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          {status !== "cancelled" && status !== "accepted" && (
            <button onClick={cancel} className="inline-flex w-fit items-center gap-1 text-sm font-semibold text-red-600 hover:underline">
              <X size={16} /> Cancel this request
            </button>
          )}
        </div>
      )}
    </article>
  );
}

export default function RequestQuote() {
  const { user } = useAuth();
  const requireLogin = useRequireLogin();
  const [params] = useSearchParams();
  const [popup, setPopup] = useState({ open: false, doctorIds: [] });
  const [requests, setRequests] = useState([]);
  const [filter, setFilter] = useState("all");
  const trackRef = useRef(null);

  const reload = useCallback(() => setRequests(user ? loadQuoteRequests(user.id) : []), [user]);
  useEffect(reload, [reload]);

  const openPopup = (doctorIds = []) =>
    requireLogin(() => setPopup({ open: true, doctorIds }), "Please login to request a quote.");

  // /request-quote?doctor=<id>  -> opens the popup with that doctor already selected
  const doctorParam = params.get("doctor");
  useEffect(() => {
    if (doctorParam) openPopup([doctorParam]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doctorParam]);

  const closePopup = () => {
    setPopup({ open: false, doctorIds: [] });
    reload();
    setTimeout(() => trackRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
  };

  const shown = requests.filter((request) => {
    const status = requestStatus(request);
    if (filter === "all") return true;
    if (filter === "closed") return status === "accepted" || status === "cancelled";
    return status === filter;
  });

  return (
    <>
      <PageBanner
        title="Request a Quote"
        subtitle="Choose doctors, add the surgery or tests you need, and compare their quotes in one place."
        crumbs={[{ label: "Request a Quote" }]}
      />

      {/* how it works + main button */}
      <section className="container-x py-8 lg:py-12">
        <div className="grid gap-4 md:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, text }, index) => (
            <div key={title} className="card flex gap-4 p-5">
              <span className="relative grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
                <Icon size={24} />
                <span className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-brand-700 text-xs font-bold text-white">{index + 1}</span>
              </span>
              <div>
                <h3 className="text-lg font-bold leading-snug text-navy">{title}</h3>
                <p className="mt-1 text-slate-600">{text}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 flex justify-center">
          <button onClick={() => openPopup()} className="btn-primary w-full px-8 py-3.5 text-lg sm:w-auto">
            <Plus size={22} /> Request a new quote
          </button>
        </div>
      </section>

      {/* tracking */}
      <section ref={trackRef} className="scroll-mt-28 bg-slate-50 py-10 lg:py-14">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow">Track</p>
              <h2 className="section-title mt-1">My quote requests</h2>
            </div>
            {user && requests.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {FILTERS.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setFilter(item.id)}
                    className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold transition ${
                      filter === item.id ? "border-brand-700 bg-brand-700 text-white" : "border-slate-200 bg-white text-slate-700 hover:border-brand-500"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="mt-6 grid gap-4">
            {!user ? (
              <div className="card mx-auto max-w-xl p-8 text-center">
                <LockKeyhole size={38} className="mx-auto text-brand-700" />
                <h3 className="mt-3 text-xl font-bold">Login to see your requests</h3>
                <p className="mt-1 text-slate-600">Your quote requests and the quotes you receive are shown here.</p>
                <button onClick={() => requireLogin(reload, "Please login to see your quote requests.")} className="btn-primary mt-4">Login</button>
              </div>
            ) : requests.length === 0 ? (
              <div className="card mx-auto max-w-xl p-8 text-center">
                <ClipboardList size={38} className="mx-auto text-brand-700" />
                <h3 className="mt-3 text-xl font-bold">No quote requests yet</h3>
                <p className="mt-1 text-slate-600">Send your first request and track every doctor's quote here.</p>
                <button onClick={() => openPopup()} className="btn-primary mt-4">Request a quote</button>
              </div>
            ) : shown.length === 0 ? (
              <p className="text-slate-600">No requests in this filter.</p>
            ) : (
              shown.map((request, index) => <RequestCard key={request.ref} request={request} defaultOpen={index === 0} onChange={reload} />)
            )}
          </div>
        </div>
      </section>

      <QuotePopup open={popup.open} onClose={closePopup} initialDoctorIds={popup.doctorIds} />
    </>
  );
}













// import { useState } from "react";
// import { Link } from "react-router-dom";
// import { BadgePercent, CheckCircle2, ClipboardList, Headset, ShieldCheck } from "lucide-react";
// import PageBanner from "../components/PageBanner";
// import LoginGate from "../components/LoginGate";
// import { useAuth } from "../context/AuthContext";
// import { useLocationContext } from "../context/LocationContext";
// import { specialities } from "../data/specialities";

// const STORAGE_KEY = "nd_quotes";
// const SERVICES = [
//   "Teleconsultation",
//   "In-person consultation",
//   "Second opinion",
//   "Health check-up package",
//   "Home visit",
//   "Corporate / health camp",
//   "Other",
// ];

// function QuoteForm({ onDone }) {
//   const { user } = useAuth();
//   const { location } = useLocationContext();
//   const [form, setForm] = useState({
//     name: user?.name || "",
//     phone: user?.phone || "",
//     email: user?.email || "",
//     service: SERVICES[0],
//     speciality: "",
//     city: user?.city || "",
//     date: "",
//     details: "",
//   });
//   const [errors, setErrors] = useState({});

//   const update = (key) => (e) => {
//     setForm((c) => ({ ...c, [key]: e.target.value }));
//     setErrors((c) => ({ ...c, [key]: "" }));
//   };

//   const submit = (e) => {
//     e.preventDefault();
//     const next = {};
//     if (!form.name.trim()) next.name = "Enter your name.";
//     if (!/^[6-9]\d{9}$/.test(String(form.phone).trim())) next.phone = "Enter a valid 10 digit mobile number.";
//     if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = "Enter a valid email.";
//     if (!form.details.trim()) next.details = "Tell us what you need a quote for.";
//     setErrors(next);
//     if (Object.keys(next).length) return;

//     // TODO (backend): POST to /api/quotes
//     const record = {
//       ref: `RQ${Date.now().toString().slice(-6)}`,
//       userId: user.id,
//       ...form,
//       city: form.city || location.label,
//       createdAt: new Date().toISOString(),
//     };
//     try {
//       const old = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
//       localStorage.setItem(STORAGE_KEY, JSON.stringify([record, ...old]));
//     } catch {
//       /* ignore storage errors */
//     }
//     onDone(record);
//   };

//   const err = (key) => errors[key] && <span className="mt-1 block text-sm text-red-600">{errors[key]}</span>;

//   return (
//     <form onSubmit={submit} noValidate className="card p-5 sm:p-8">
//       <h2 className="text-2xl font-extrabold">Request a quote</h2>
//       <p className="mt-1 text-slate-600">Share your requirement and our team will get back with a quote.</p>

//       <div className="mt-6 grid gap-4 sm:grid-cols-2">
//         <label className="block">
//           <span className="mb-1 block font-semibold text-navy">Full name</span>
//           <input value={form.name} onChange={update("name")} className="field" />
//           {err("name")}
//         </label>
//         <label className="block">
//           <span className="mb-1 block font-semibold text-navy">Mobile number</span>
//           <input value={form.phone} onChange={update("phone")} maxLength={10} inputMode="numeric" className="field" />
//           {err("phone")}
//         </label>
//         <label className="block sm:col-span-2">
//           <span className="mb-1 block font-semibold text-navy">Email</span>
//           <input type="email" value={form.email} onChange={update("email")} className="field" />
//           {err("email")}
//         </label>
//         <label className="block">
//           <span className="mb-1 block font-semibold text-navy">Service</span>
//           <select value={form.service} onChange={update("service")} className="field">
//             {SERVICES.map((s) => <option key={s}>{s}</option>)}
//           </select>
//         </label>
//         <label className="block">
//           <span className="mb-1 block font-semibold text-navy">Speciality (optional)</span>
//           <select value={form.speciality} onChange={update("speciality")} className="field">
//             <option value="">Any</option>
//             {specialities.map((s) => <option key={s.slug} value={s.name}>{s.name}</option>)}
//           </select>
//         </label>
//         <label className="block">
//           <span className="mb-1 block font-semibold text-navy">City</span>
//           <input value={form.city} onChange={update("city")} placeholder={location.label} className="field" />
//         </label>
//         <label className="block">
//           <span className="mb-1 block font-semibold text-navy">Preferred date (optional)</span>
//           <input type="date" value={form.date} onChange={update("date")} className="field" />
//         </label>
//         <label className="block sm:col-span-2">
//           <span className="mb-1 block font-semibold text-navy">Requirement details</span>
//           <textarea rows={4} value={form.details} onChange={update("details")} className="field resize-none" />
//           {err("details")}
//         </label>
//       </div>

//       <button type="submit" className="btn-primary mt-6 w-full sm:w-auto">Submit request</button>
//     </form>
//   );
// }

// export default function RequestQuote() {
//   const [done, setDone] = useState(null);

//   const perks = [
//     { icon: BadgePercent, title: "Transparent pricing", text: "Clear quote before you commit." },
//     { icon: ShieldCheck, title: "Verified doctors", text: "Only registered, verified specialists." },
//     { icon: Headset, title: "Quick response", text: "Our team contacts you on your mobile number." },
//   ];

//   return (
//     <>
//       <PageBanner
//         title="Request a Quote"
//         subtitle="Tell us what you need and we will share a quote."
//         crumbs={[{ label: "Request a Quote" }]}
//       />

//       <section className="container-x py-10 lg:py-14">
//         <LoginGate
//           title="Login to request a quote"
//           message="Please login or register to request a quote."
//         >
//           {done ? (
//             <div className="card mx-auto max-w-2xl p-8 text-center">
//               <CheckCircle2 size={56} className="mx-auto text-brand-600" />
//               <h2 className="mt-4 text-2xl font-extrabold">Quote request received</h2>
//               <p className="mt-2 text-slate-600">
//                 Reference number: <b className="text-navy">{done.ref}</b>
//               </p>
//               <div className="mt-6 flex flex-wrap justify-center gap-3">
//                 <Link to="/doctors" className="btn-outline">Find doctors</Link>
//                 <button onClick={() => setDone(null)} className="btn-primary">New request</button>
//               </div>
//             </div>
//           ) : (
//             <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
//               <div className="grid content-start gap-4">
//                 {perks.map(({ icon: Icon, title, text }) => (
//                   <div key={title} className="card flex gap-4 p-5">
//                     <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
//                       <Icon size={24} />
//                     </span>
//                     <div>
//                       <h3 className="text-lg font-bold">{title}</h3>
//                       <p className="text-slate-600">{text}</p>
//                     </div>
//                   </div>
//                 ))}
//                 <div className="card flex gap-4 p-5">
//                   <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
//                     <ClipboardList size={24} />
//                   </span>
//                   <p className="text-slate-600">Quotes are reviewed by our team. You will not be charged for requesting one.</p>
//                 </div>
//               </div>
//               <QuoteForm onDone={setDone} />
//             </div>
//           )}
//         </LoginGate>
//       </section>
//     </>
//   );
// }
