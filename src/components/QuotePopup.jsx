import { useMemo, useState } from "react";
import { CheckCircle2, Loader2, Plus, Search, Send, X } from "lucide-react";
import SidePopup from "./SidePopup";
import FileUploader from "./FileUploader";
import { useAuth } from "../context/AuthContext";
import { useLocationContext } from "../context/LocationContext";
import { getSpeciality } from "../data/specialities";
import { surgicalSpecialities, testSpecialities } from "../data/secondOpinion";
import { addQuoteRequest } from "../utils/quoteStore";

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
export default function QuotePopup({ open, onClose, onCreated, initialDoctorIds }) {
  return (
    <SidePopup open={open} onClose={onClose} title="Request a quote" subtitle="Select doctors, add surgery or tests, get quotes">
      <Form initialDoctorIds={initialDoctorIds} onClose={onClose} onCreated={onCreated} />
    </SidePopup>
  );
}
