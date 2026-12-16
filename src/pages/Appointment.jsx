import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  CalendarCheck,
  Check,
  CheckCircle2,
  Clock3,
  ExternalLink,
  Hospital,
  MapPin,
  PencilLine,
  PhoneCall,
  Video,
  Wallet,
} from "lucide-react";
import PageBanner from "../components/PageBanner";
import DoctorAvatar from "../components/DoctorAvatar";
import { specialityName } from "../components/DoctorCard";
import { FileUploader } from "../components/SidePopup";
import { useAuth } from "../context/AuthContext";
import { useLocationContext } from "../context/LocationContext";

import { slotsFor } from "../utils/availability";

const SLOTS = ["09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM", "12:00 PM", "04:00 PM", "04:30 PM", "05:00 PM", "05:30 PM", "06:00 PM", "06:30 PM", "07:00 PM"];
const CONSULT_FOR = ["Myself", "Child", "Spouse", "Parent", "Other family member"];
const CONNECT_VIA = ["WhatsApp video call", "Google Meet", "Phone call"];
const STEPS = ["Appointment Details", "Review & Confirm", "Done"];

/** ?mode=video -> Teleconsultation, ?mode=in-person (or nothing) -> In-Person */
const MODES = {
  "in-person": {
    label: "In-Person Appointment",
    type: "Clinic visit",
    icon: Hospital,
    section: "Appointment details",
    button: "Confirm Appointment",
  },
  video: {
    label: "Teleconsultation Request",
    type: "Video consultation",
    icon: Video,
    section: "Teleconsultation details",
    button: "Confirm Teleconsultation",
  },
};

const todayString = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

const prettyDate = (value) => {
  if (!value) return "";
  const d = new Date(`${value}T00:00:00`);
  return Number.isNaN(d.getTime()) ? value : d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

/* ---------- small reusable pieces ---------- */

function Stepper({ step }) {
  return (
    <ol className="flex items-center" aria-label="Booking steps">
      {STEPS.map((label, i) => {
        const n = i + 1;
        const active = step === n;
        const done = step > n;
        const last = i === STEPS.length - 1;

        return (
          <li key={label} className={`flex min-w-0 items-center ${last ? "" : "flex-1"}`} aria-current={active ? "step" : undefined}>
            <span className={`flex min-w-0 items-center gap-2 rounded-full ${active ? "bg-brand-50 pr-3 sm:pr-4" : ""}`}>
              <span
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold sm:h-9 sm:w-9 sm:text-base ${
                  active || done ? "bg-brand-700 text-white" : "bg-slate-100 text-slate-600"
                }`}
              >
                {done ? <Check size={18} /> : n}
              </span>
              <span
                className={`${active ? "inline" : "hidden sm:inline"} whitespace-nowrap text-sm font-semibold sm:text-base ${
                  active ? "text-brand-800" : "text-navy"
                }`}
              >
                {label}
              </span>
            </span>
            {!last && <span className={`mx-2 h-px min-w-3 flex-1 sm:mx-3 ${done ? "bg-brand-600" : "bg-slate-200"}`} />}
          </li>
        );
      })}
    </ol>
  );
}

function SectionTitle({ n, children }) {
  return (
    <h3 className="flex items-center gap-2 text-lg font-bold text-navy">
      <span className="grid h-7 w-7 place-items-center rounded-full bg-brand-700 text-sm font-bold text-white">{n}</span>
      {children}
    </h3>
  );
}

/** One field. `span` lets a field take more columns, e.g. "sm:col-span-2 xl:col-span-3" */
function Field({ label, required, error, span = "", children }) {
  return (
    <label className={`block min-w-0 ${span}`}>
      <span className="mb-1 block text-[15px] font-semibold text-navy">
        {label}
        {required && <span className="text-red-600"> *</span>}
      </span>
      {children}
      {error && <span className="mt-1 block text-sm font-medium text-red-600">{error}</span>}
    </label>
  );
}

function Row({ label, value, wide }) {
  if (!value) return null;
  return (
    <div className={wide ? "sm:col-span-2" : ""}>
      <dt className="text-sm text-slate-500">{label}</dt>
      <dd className="break-words font-semibold text-navy">{value}</dd>
    </div>
  );
}

/** Compact doctor strip (mobile / tablet, where the right side panel is hidden). */
function DoctorMini({ doctor }) {
  const registered = doctor.source !== "google";
  return (
    <div className="flex min-w-0 flex-col gap-3 rounded-xl border border-brand-100 bg-brand-50/60 p-3 sm:flex-row sm:items-center sm:p-4">
      <div className="flex min-w-0 items-center gap-3 sm:flex-1">
        <DoctorAvatar doctor={doctor} className="h-14 w-14 shrink-0" />
        <div className="min-w-0">
          <p className="break-words font-bold leading-snug text-navy">{doctor.name}</p>
          <p className="text-sm font-semibold text-brand-700">{specialityName(doctor.speciality)}</p>
          {(doctor.clinic || doctor.address) && (
            <p className="mt-0.5 flex items-start gap-1.5 text-sm text-slate-600">
              <MapPin size={15} className="mt-0.5 shrink-0 text-brand-700" />
              <span className="break-words">{[doctor.clinic, doctor.address].filter(Boolean).join(", ")}</span>
            </p>
          )}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
        {registered ? (
          <>
            {doctor.timings && (
              <span className="inline-flex items-center gap-1.5 text-slate-700">
                <Clock3 size={16} className="text-brand-700" />
                {doctor.timings}
              </span>
            )}
            {doctor.fee ? (
              <span className="inline-flex items-center gap-1.5 font-bold text-navy">
                <Wallet size={16} className="text-brand-700" />
                Fee ₹{doctor.fee}
              </span>
            ) : null}
          </>
        ) : (
          <span className="text-slate-500">Fee and timings are confirmed by the clinic.</span>
        )}
        <Link to={`/doctors/${doctor.id}`} className="font-semibold text-brand-700 hover:underline">
          View profile
        </Link>
      </div>
    </div>
  );
}

/** Right side panel (desktop). Shows a hint until a doctor is selected. */
function DoctorPanel({ doctor, modeLabel, date, slot }) {
  if (!doctor) {
    return (
      <div className="flex h-full min-h-[320px] flex-col items-center justify-center rounded-2xl bg-gradient-to-b from-brand-50 to-white p-6 text-center">
        <span className="grid h-28 w-28 place-items-center rounded-full bg-white/80 shadow-sm">
          <CalendarCheck size={56} className="text-brand-700" />
        </span>
        <h2 className="mt-5 text-2xl font-extrabold text-navy">Doctor Details</h2>
        <p className="mt-2 text-slate-600">Select a doctor to see clinic details, timings and fee here.</p>
      </div>
    );
  }

  const registered = doctor.source !== "google";

  return (
    <div className="rounded-2xl bg-gradient-to-b from-brand-50 to-white p-5">
      <h2 className="text-xl font-extrabold text-navy">Doctor Details</h2>

      <div className="mt-4 flex items-center gap-4">
        <DoctorAvatar doctor={doctor} className="h-20 w-20" />
        <div className="min-w-0">
          <p className="break-words font-bold leading-snug text-navy">{doctor.name}</p>
          <p className="font-semibold text-brand-700">{specialityName(doctor.speciality)}</p>
          {(doctor.qualification || doctor.experience) && (
            <p className="mt-0.5 text-sm text-slate-600">
              {[doctor.qualification, doctor.experience ? `${doctor.experience} yrs exp` : ""].filter(Boolean).join(" · ")}
            </p>
          )}
        </div>
      </div>

      <ul className="mt-4 grid gap-2.5 text-slate-700">
        {doctor.clinic && (
          <li className="flex items-start gap-2">
            <Hospital size={18} className="mt-1 shrink-0 text-brand-700" />
            <span className="break-words">{doctor.clinic}</span>
          </li>
        )}
        {doctor.address && (
          <li className="flex items-start gap-2">
            <MapPin size={18} className="mt-1 shrink-0 text-brand-700" />
            <span className="break-words">{doctor.address}</span>
          </li>
        )}
        {registered ? (
          <>
            {doctor.timings && (
              <li className="flex items-start gap-2">
                <Clock3 size={18} className="mt-1 shrink-0 text-brand-700" />
                {doctor.timings}
              </li>
            )}
            {doctor.fee ? (
              <li className="flex items-start gap-2 font-bold text-navy">
                <Wallet size={18} className="mt-1 shrink-0 text-brand-700" />
                Fee ₹{doctor.fee}
              </li>
            ) : null}
          </>
        ) : (
          <>
            {doctor.phone && (
              <li className="flex items-start gap-2">
                <PhoneCall size={18} className="mt-1 shrink-0 text-brand-700" />
                <a href={`tel:${doctor.phone}`} className="font-semibold text-brand-800 hover:underline">{doctor.phone}</a>
              </li>
            )}
            {(doctor.mapUrl || doctor.directionsUrl) && (
              <li className="flex items-start gap-2">
                <ExternalLink size={18} className="mt-1 shrink-0 text-brand-700" />
                <a href={doctor.mapUrl || doctor.directionsUrl} target="_blank" rel="noreferrer" className="font-semibold text-brand-800 hover:underline">
                  Open in Google Maps
                </a>
              </li>
            )}
            <li className="text-sm text-slate-500">Fee and timings are confirmed by the clinic.</li>
          </>
        )}
      </ul>

      {(date || slot) && (
        <div className="mt-4 rounded-xl border border-brand-100 bg-white p-3 text-sm">
          <p className="font-bold text-navy">Your selection</p>
          <p className="mt-1 text-slate-600">{modeLabel}</p>
          <p className="font-semibold text-navy">{[prettyDate(date), slot].filter(Boolean).join(" · ")}</p>
        </div>
      )}

      <Link to={`/doctors/${doctor.id}`} className="mt-4 inline-block font-semibold text-brand-700 hover:underline">
        View full profile
      </Link>
    </div>
  );
}

/* ---------- page ---------- */

export default function Appointment() {
  const [params, setParams] = useSearchParams();
  const { doctors } = useLocationContext();
  const { user } = useAuth();

  const modeKey = params.get("mode") === "video" ? "video" : "in-person";
  const mode = MODES[modeKey];
  const isVideo = modeKey === "video";

  const [step, setStep] = useState(1); // 1 details, 2 review, 3 done
  const [form, setForm] = useState({
    doctor: params.get("doctor") || "",
    date: "",
    slot: "",
    consultFor: "Myself",
    connect: CONNECT_VIA[0],
    name: user?.name || "",
    phone: user?.phone || "",
    email: user?.email || "",
    city: user?.city || "",
    reason: "",
  });
  const [files, setFiles] = useState([]);
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState({});
  const [booked, setBooked] = useState(null);

  const topRef = useRef(null);
  const firstRender = useRef(true);

  const doctor = useMemo(() => doctors.find((d) => String(d.id) === String(form.doctor)), [doctors, form.doctor]);

  // scroll to the top of the card when the step changes
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [step]);

  const update = (key) => (e) => {
    const value = e.target.value;
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: "" }));
  };

  // switching the tab keeps the chosen doctor and everything typed
  const switchMode = (key) => {
    const next = new URLSearchParams(params);
    next.set("mode", key);
    setParams(next, { replace: true });
    setErrors({});
  };

  const validate = () => {
    const next = {};
    if (!form.doctor) next.doctor = "Please select a doctor.";
    if (!form.date) next.date = "Please choose a date.";
    if (!form.slot || !slotsFor(doctor?.id, form.date, SLOTS).includes(form.slot)) next.slot = "Please choose an available time.";
    if (!form.name.trim()) next.name = "Please enter patient name.";
    if (!/^[6-9]\d{9}$/.test(form.phone.trim())) next.phone = "Enter a valid 10 digit mobile number.";
    if (!form.city.trim()) next.city = "Please enter your city.";
    if (isVideo && !form.email.trim()) next.email = "Email is needed to share the video call details.";
    else if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) next.email = "Enter a valid email address.";
    if (!agree) next.agree = "Please accept the Terms & Conditions and Privacy Policy to continue.";
    return next;
  };

  // step 1 -> step 2
  const goReview = (e) => {
    e.preventDefault();
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length) return;
    setStep(2);
  };

  // step 2 -> step 3
  const confirmBooking = () => {
    // TODO: send to your backend, e.g. POST {VITE_API_BASE_URL}/api/appointments (send item.file for files)
    const record = {
      ...form,
      mode: modeKey,
      type: mode.type,
      ref: `ND${Date.now().toString().slice(-6)}`,
      doctorName: doctor?.name,
      userId: user?.id,
      files: files.map(({ file }) => ({ name: file.name, size: file.size })),
      createdAt: new Date().toISOString(),
    };
    try {
      const old = JSON.parse(localStorage.getItem("nd_appointments") || "[]");
      localStorage.setItem("nd_appointments", JSON.stringify([record, ...old]));
    } catch {
      /* ignore storage errors */
    }
    setBooked(record);
    setStep(3);
  };

  const control = "field py-2.5";
  const wide = "sm:col-span-2 xl:col-span-3";

  return (
    <>
      <PageBanner
        compact
        title="Book an Appointment"
        subtitle="Choose a doctor, date and time. We will confirm your visit."
        crumbs={[{ label: "Appointments" }]}
      />

      <section className="container-x py-5 sm:py-6 lg:py-8">
        <div ref={topRef} className="card scroll-mt-32 p-4 sm:p-6 lg:p-7">
          <Stepper step={step} />
          <div className="mt-4 border-t border-slate-100" />

          <div
            className={`mt-5 grid gap-6 ${
              step < 3 ? "lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_340px]" : ""
            }`}
          >
            {/* ---------------- LEFT ---------------- */}
            <div className="min-w-0">
              {/* STEP 1: details */}
              {step === 1 && (
                <form onSubmit={goReview} noValidate>
                  <h2 className="text-2xl font-extrabold text-navy">Appointment Details</h2>
                  <p className="mt-1 text-slate-600">Tell us a few details to book your visit.</p>

                  {/* <div className="mt-4 grid grid-cols-2 gap-1 rounded-xl bg-brand-50 p-1"> */}
                  {/* <div className="mt-4 flex justify-center gap-3"> */}
                  <div className="mt-4 flex justify-start gap-3">
                    {Object.entries(MODES).map(([key, item]) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => switchMode(key)}
                          aria-pressed={modeKey === key}
                         className={`inline-flex w-[220px] max-w-[48%] shrink-0 items-center justify-center gap-2 rounded-lg px-3 py-3 text-sm font-semibold transition sm:text-base ${
  modeKey === key
    ? "bg-brand-700 text-white shadow"
    : "bg-brand-50 text-brand-800 hover:bg-brand-100"
}`}
                          // className={`inline-flex items-center justify-center gap-2 rounded-lg px-2 py-2.5 text-sm font-semibold transition sm:text-base ${
                          //   modeKey === key ? "bg-brand-700 text-white shadow" : "text-brand-800 hover:bg-brand-100"
                          // }`}
                        >
                          <Icon size={18} className="shrink-0" />
                          <span className="truncate">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* section 1 */}
                  <div className="mt-6">
                    <SectionTitle n={1}>{mode.section}</SectionTitle>
                    <div className="mt-3 grid gap-x-4 gap-y-3.5 sm:grid-cols-2 xl:grid-cols-3">
                      <Field label="Select doctor" required error={errors.doctor}>
                        <select value={form.doctor} onChange={update("doctor")} className={control}>
                          <option value="">Choose a doctor</option>
                          {doctors.map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.name} - {specialityName(d.speciality)}
                              {d.area ? ` (${d.area}` : ""}
                              {Number.isFinite(d.distance) ? `${d.area ? ", " : " ("}${d.distance.toFixed(1)} km)` : d.area ? ")" : ""}
                            </option>
                          ))}
                        </select>
                      </Field>

                      <Field label={isVideo ? "Preferred date" : "Preferred appointment date"} required error={errors.date}>
                        <input type="date" min={todayString()} value={form.date} onChange={update("date")} className={control} />
                      </Field>

                      <Field label={isVideo ? "Preferred time" : "Preferred appointment time"} required error={errors.slot}>
                        <select value={form.slot} onChange={update("slot")} className={control}>
                          <option value="">Select time</option>
                          {slotsFor(doctor?.id, form.date, SLOTS).map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </Field>

                      {doctor && (
                        <div className={`${wide} lg:hidden`}>
                          <DoctorMini doctor={doctor} />
                        </div>
                      )}

                      {isVideo && (
                        <Field label="Connect me through" span={wide}>
                          <select value={form.connect} onChange={update("connect")} className={control}>
                            {CONNECT_VIA.map((item) => (
                              <option key={item}>{item}</option>
                            ))}
                          </select>
                        </Field>
                      )}
                    </div>
                  </div>

                  {/* section 2 */}
                  <div className="mt-6 border-t border-slate-100 pt-5">
                    <SectionTitle n={2}>Patient details</SectionTitle>
                    <div className="mt-3 grid gap-x-4 gap-y-3.5 sm:grid-cols-2 xl:grid-cols-3">
                      <Field label="Consultation for" required>
                        <select value={form.consultFor} onChange={update("consultFor")} className={control}>
                          {CONSULT_FOR.map((item) => (
                            <option key={item}>{item}</option>
                          ))}
                        </select>
                      </Field>

                      <Field label="City" required error={errors.city}>
                        <input value={form.city} onChange={update("city")} className={control} placeholder="Enter your city" autoComplete="address-level2" />
                      </Field>

                      <Field label="Patient name" required error={errors.name}>
                        <input value={form.name} onChange={update("name")} className={control} placeholder="Full name" autoComplete="name" />
                      </Field>

                      <Field label="Mobile number" required error={errors.phone}>
                        <input
                          value={form.phone}
                          onChange={update("phone")}
                          inputMode="numeric"
                          maxLength={10}
                          className={control}
                          placeholder="10 digit mobile number"
                          autoComplete="tel"
                        />
                      </Field>

                      <Field label={isVideo ? "Email" : "Email (optional)"} required={isVideo} error={errors.email} span="sm:col-span-1 xl:col-span-2">
                        <input type="email" value={form.email} onChange={update("email")} className={control} placeholder="you@example.com" autoComplete="email" />
                      </Field>

                      <Field label={isVideo ? "Describe your problem (optional)" : "Reason for visit (optional)"} span={wide}>
                        <textarea
                          rows={3}
                          value={form.reason}
                          onChange={update("reason")}
                          className={`${control} resize-none`}
                          placeholder="Briefly describe your problem"
                        />
                      </Field>

                      {isVideo && (
                        <div className={wide}>
                          <span className="mb-1 block text-[15px] font-semibold text-navy">Reports / images (optional)</span>
                          <FileUploader files={files} setFiles={setFiles} />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* terms + button */}
                  <div className="mt-5 flex flex-col gap-4 border-t border-slate-100 pt-4 md:flex-row md:items-center md:justify-between">
                    <div>
                      <label className="flex cursor-pointer items-start gap-3">
                        <input
                          type="checkbox"
                          checked={agree}
                          onChange={(e) => {
                            setAgree(e.target.checked);
                            setErrors((current) => ({ ...current, agree: "" }));
                          }}
                          className="mt-1 h-5 w-5 shrink-0 accent-brand-700"
                        />
                        <span className="text-slate-700">
                          I agree to the{" "}
                          <Link to="/terms" target="_blank" rel="noreferrer" className="font-semibold text-brand-700 underline">Terms &amp; Conditions</Link>{" "}
                          and{" "}
                          <Link to="/privacy" target="_blank" rel="noreferrer" className="font-semibold text-brand-700 underline">Privacy Policy</Link>.
                        </span>
                      </label>
                      {errors.agree && <p className="mt-1.5 text-sm font-medium text-red-600">{errors.agree}</p>}
                    </div>

                    <button type="submit" className="btn-primary w-full shrink-0 md:w-auto">
                      <CalendarCheck size={20} /> {mode.button} <ArrowRight size={20} />
                    </button>
                  </div>
                </form>
              )}

              {/* STEP 2: review */}
              {step === 2 && (
                <div>
                  <h2 className="text-2xl font-extrabold text-navy">Review &amp; Confirm</h2>
                  <p className="mt-1 text-slate-600">Please check your details before submitting.</p>

                  {doctor && (
                    <div className="mt-4 lg:hidden">
                      <DoctorMini doctor={doctor} />
                    </div>
                  )}

                  <dl className="mt-4 grid gap-x-6 gap-y-4 rounded-xl border border-brand-100 bg-brand-50/40 p-4 sm:grid-cols-2 sm:p-5">
                    <Row label="Request type" value={mode.label} />
                    <Row label="Doctor" value={doctor ? `${doctor.name} (${specialityName(doctor.speciality)})` : ""} />
                    <Row label="Date" value={prettyDate(form.date)} />
                    <Row label="Time" value={form.slot} />
                    {isVideo && <Row label="Connect through" value={form.connect} />}
                    <Row label="Consultation for" value={form.consultFor} />
                    <Row label="Patient name" value={form.name} />
                    <Row label="Mobile number" value={form.phone} />
                    <Row label="Email" value={form.email} />
                    <Row label="City" value={form.city} />
                    <Row label={isVideo ? "Problem" : "Reason for visit"} value={form.reason} wide />
                    {files.length > 0 && <Row label="Reports / images" value={files.map(({ file }) => file.name).join(", ")} wide />}
                  </dl>

                  <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                    <button type="button" onClick={() => setStep(1)} className="btn-outline w-full sm:w-auto">
                      <PencilLine size={19} /> Edit details
                    </button>
                    <button type="button" onClick={confirmBooking} className="btn-primary w-full sm:w-auto">
                      <CheckCircle2 size={20} /> Submit Request
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3: done */}
              {step === 3 && booked && (
                <div className="mx-auto max-w-2xl py-4 text-center">
                  <CheckCircle2 size={56} className="mx-auto text-brand-600" />
                  <h2 className="mt-4 text-2xl font-extrabold text-navy">
                    {booked.mode === "video" ? "Teleconsultation requested" : "Your appointment request is received"}
                  </h2>
                  <p className="mt-2 text-slate-600">
                    Reference number: <span className="font-bold text-navy">{booked.ref}</span>
                  </p>

                  <div className="mt-6 grid gap-1.5 rounded-xl bg-brand-50 p-5 text-left">
                    <p><span className="font-semibold">Doctor:</span> {booked.doctorName}</p>
                    <p>
                      <span className="font-semibold">Type:</span> {booked.type}
                      {booked.mode === "video" && ` · ${booked.connect}`}
                    </p>
                    <p><span className="font-semibold">Date &amp; time:</span> {prettyDate(booked.date)}, {booked.slot}</p>
                    <p>
                      <span className="font-semibold">Patient:</span> {booked.name} ({booked.phone}) · for {booked.consultFor.toLowerCase()}
                    </p>
                    <p><span className="font-semibold">City:</span> {booked.city}</p>
                    {booked.files.length > 0 && <p><span className="font-semibold">Files:</span> {booked.files.length} attached</p>}
                  </div>

                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <Link to="/doctors" className="btn-outline">Find more doctors</Link>
                    <Link to="/" className="btn-primary">Back to home</Link>
                  </div>
                </div>
              )}
            </div>

            {/* ---------------- RIGHT: selected doctor (desktop) ---------------- */}
            {step < 3 && (
              <aside className="hidden lg:sticky lg:top-36 lg:block lg:self-start">
                <DoctorPanel doctor={doctor} modeLabel={mode.label} date={form.date} slot={form.slot} />
              </aside>
            )}
          </div>
        </div>
      </section>
    </>
  );
}














// import { useEffect, useMemo, useRef, useState } from "react";
// import { Link, useSearchParams } from "react-router-dom";
// import {
//   ArrowRight,
//   CalendarCheck,
//   Check,
//   CheckCircle2,
//   Clock3,
//   ExternalLink,
//   Hospital,
//   MapPin,
//   PencilLine,
//   PhoneCall,
//   Video,
//   Wallet,
// } from "lucide-react";
// import PageBanner from "../components/PageBanner";
// import DoctorAvatar from "../components/DoctorAvatar";
// import { specialityName } from "../components/DoctorCard";
// import { FileUploader } from "../components/SidePopup";
// import { useAuth } from "../context/AuthContext";
// import { useLocationContext } from "../context/LocationContext";

// import { slotsFor } from "../utils/availability";

// const SLOTS = ["09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM", "12:00 PM", "04:00 PM", "04:30 PM", "05:00 PM", "05:30 PM", "06:00 PM", "06:30 PM", "07:00 PM"];
// const CONSULT_FOR = ["Myself", "Child", "Spouse", "Parent", "Other family member"];
// const CONNECT_VIA = ["WhatsApp video call", "Google Meet", "Phone call"];
// const STEPS = ["Appointment Details", "Review & Confirm", "Done"];

// /** ?mode=video -> Teleconsultation, ?mode=in-person (or nothing) -> In-Person */
// const MODES = {
//   video: {
//     label: "Teleconsultation Request",
//     type: "Video consultation",
//     icon: Video,
//     section: "Teleconsultation details",
//     button: "Confirm Teleconsultation",
//   },
//   "in-person": {
//     label: "In-Person Appointment",
//     type: "Clinic visit",
//     icon: Hospital,
//     section: "Appointment details",
//     button: "Confirm Appointment",
//   },
// };

// const todayString = () => {
//   const d = new Date();
//   d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
//   return d.toISOString().slice(0, 10);
// };

// const prettyDate = (value) => {
//   if (!value) return "";
//   const d = new Date(`${value}T00:00:00`);
//   return Number.isNaN(d.getTime()) ? value : d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
// };

// /* ---------- small reusable pieces ---------- */

// function Stepper({ step }) {
//   return (
//     <ol className="flex items-center" aria-label="Booking steps">
//       {STEPS.map((label, i) => {
//         const n = i + 1;
//         const active = step === n;
//         const done = step > n;
//         const last = i === STEPS.length - 1;

//         return (
//           <li key={label} className={`flex min-w-0 items-center ${last ? "" : "flex-1"}`} aria-current={active ? "step" : undefined}>
//             <span className={`flex min-w-0 items-center gap-2 rounded-full ${active ? "bg-brand-50 pr-3 sm:pr-4" : ""}`}>
//               <span
//                 className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold sm:h-9 sm:w-9 sm:text-base ${
//                   active || done ? "bg-brand-700 text-white" : "bg-slate-100 text-slate-600"
//                 }`}
//               >
//                 {done ? <Check size={18} /> : n}
//               </span>
//               <span
//                 className={`${active ? "inline" : "hidden sm:inline"} whitespace-nowrap text-sm font-semibold sm:text-base ${
//                   active ? "text-brand-800" : "text-navy"
//                 }`}
//               >
//                 {label}
//               </span>
//             </span>
//             {!last && <span className={`mx-2 h-px min-w-3 flex-1 sm:mx-3 ${done ? "bg-brand-600" : "bg-slate-200"}`} />}
//           </li>
//         );
//       })}
//     </ol>
//   );
// }

// function SectionTitle({ n, children }) {
//   return (
//     <h3 className="flex items-center gap-2 text-lg font-bold text-navy">
//       <span className="grid h-7 w-7 place-items-center rounded-full bg-brand-700 text-sm font-bold text-white">{n}</span>
//       {children}
//     </h3>
//   );
// }

// /** One field. `span` lets a field take more columns, e.g. "sm:col-span-2 xl:col-span-3" */
// function Field({ label, required, error, span = "", children }) {
//   return (
//     <label className={`block min-w-0 ${span}`}>
//       <span className="mb-1 block text-[15px] font-semibold text-navy">
//         {label}
//         {required && <span className="text-red-600"> *</span>}
//       </span>
//       {children}
//       {error && <span className="mt-1 block text-sm font-medium text-red-600">{error}</span>}
//     </label>
//   );
// }

// function Row({ label, value, wide }) {
//   if (!value) return null;
//   return (
//     <div className={wide ? "sm:col-span-2" : ""}>
//       <dt className="text-sm text-slate-500">{label}</dt>
//       <dd className="break-words font-semibold text-navy">{value}</dd>
//     </div>
//   );
// }

// /** Compact doctor strip (mobile / tablet, where the right side panel is hidden). */
// function DoctorMini({ doctor }) {
//   const registered = doctor.source !== "google";
//   return (
//     <div className="flex min-w-0 flex-col gap-3 rounded-xl border border-brand-100 bg-brand-50/60 p-3 sm:flex-row sm:items-center sm:p-4">
//       <div className="flex min-w-0 items-center gap-3 sm:flex-1">
//         <DoctorAvatar doctor={doctor} className="h-14 w-14 shrink-0" />
//         <div className="min-w-0">
//           <p className="break-words font-bold leading-snug text-navy">{doctor.name}</p>
//           <p className="text-sm font-semibold text-brand-700">{specialityName(doctor.speciality)}</p>
//           {(doctor.clinic || doctor.address) && (
//             <p className="mt-0.5 flex items-start gap-1.5 text-sm text-slate-600">
//               <MapPin size={15} className="mt-0.5 shrink-0 text-brand-700" />
//               <span className="break-words">{[doctor.clinic, doctor.address].filter(Boolean).join(", ")}</span>
//             </p>
//           )}
//         </div>
//       </div>
//       <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
//         {registered ? (
//           <>
//             {doctor.timings && (
//               <span className="inline-flex items-center gap-1.5 text-slate-700">
//                 <Clock3 size={16} className="text-brand-700" />
//                 {doctor.timings}
//               </span>
//             )}
//             {doctor.fee ? (
//               <span className="inline-flex items-center gap-1.5 font-bold text-navy">
//                 <Wallet size={16} className="text-brand-700" />
//                 Fee ₹{doctor.fee}
//               </span>
//             ) : null}
//           </>
//         ) : (
//           <span className="text-slate-500">Fee and timings are confirmed by the clinic.</span>
//         )}
//         <Link to={`/doctors/${doctor.id}`} className="font-semibold text-brand-700 hover:underline">
//           View profile
//         </Link>
//       </div>
//     </div>
//   );
// }

// /** Right side panel (desktop). Shows a hint until a doctor is selected. */
// function DoctorPanel({ doctor, modeLabel, date, slot }) {
//   if (!doctor) {
//     return (
//       <div className="flex h-full min-h-[320px] flex-col items-center justify-center rounded-2xl bg-gradient-to-b from-brand-50 to-white p-6 text-center">
//         <span className="grid h-28 w-28 place-items-center rounded-full bg-white/80 shadow-sm">
//           <CalendarCheck size={56} className="text-brand-700" />
//         </span>
//         <h2 className="mt-5 text-2xl font-extrabold text-navy">Doctor Details</h2>
//         <p className="mt-2 text-slate-600">Select a doctor to see clinic details, timings and fee here.</p>
//       </div>
//     );
//   }

//   const registered = doctor.source !== "google";

//   return (
//     <div className="rounded-2xl bg-gradient-to-b from-brand-50 to-white p-5">
//       <h2 className="text-xl font-extrabold text-navy">Doctor Details</h2>

//       <div className="mt-4 flex items-center gap-4">
//         <DoctorAvatar doctor={doctor} className="h-20 w-20" />
//         <div className="min-w-0">
//           <p className="break-words font-bold leading-snug text-navy">{doctor.name}</p>
//           <p className="font-semibold text-brand-700">{specialityName(doctor.speciality)}</p>
//           {(doctor.qualification || doctor.experience) && (
//             <p className="mt-0.5 text-sm text-slate-600">
//               {[doctor.qualification, doctor.experience ? `${doctor.experience} yrs exp` : ""].filter(Boolean).join(" · ")}
//             </p>
//           )}
//         </div>
//       </div>

//       <ul className="mt-4 grid gap-2.5 text-slate-700">
//         {doctor.clinic && (
//           <li className="flex items-start gap-2">
//             <Hospital size={18} className="mt-1 shrink-0 text-brand-700" />
//             <span className="break-words">{doctor.clinic}</span>
//           </li>
//         )}
//         {doctor.address && (
//           <li className="flex items-start gap-2">
//             <MapPin size={18} className="mt-1 shrink-0 text-brand-700" />
//             <span className="break-words">{doctor.address}</span>
//           </li>
//         )}
//         {registered ? (
//           <>
//             {doctor.timings && (
//               <li className="flex items-start gap-2">
//                 <Clock3 size={18} className="mt-1 shrink-0 text-brand-700" />
//                 {doctor.timings}
//               </li>
//             )}
//             {doctor.fee ? (
//               <li className="flex items-start gap-2 font-bold text-navy">
//                 <Wallet size={18} className="mt-1 shrink-0 text-brand-700" />
//                 Fee ₹{doctor.fee}
//               </li>
//             ) : null}
//           </>
//         ) : (
//           <>
//             {doctor.phone && (
//               <li className="flex items-start gap-2">
//                 <PhoneCall size={18} className="mt-1 shrink-0 text-brand-700" />
//                 <a href={`tel:${doctor.phone}`} className="font-semibold text-brand-800 hover:underline">{doctor.phone}</a>
//               </li>
//             )}
//             {(doctor.mapUrl || doctor.directionsUrl) && (
//               <li className="flex items-start gap-2">
//                 <ExternalLink size={18} className="mt-1 shrink-0 text-brand-700" />
//                 <a href={doctor.mapUrl || doctor.directionsUrl} target="_blank" rel="noreferrer" className="font-semibold text-brand-800 hover:underline">
//                   Open in Google Maps
//                 </a>
//               </li>
//             )}
//             <li className="text-sm text-slate-500">Fee and timings are confirmed by the clinic.</li>
//           </>
//         )}
//       </ul>

//       {(date || slot) && (
//         <div className="mt-4 rounded-xl border border-brand-100 bg-white p-3 text-sm">
//           <p className="font-bold text-navy">Your selection</p>
//           <p className="mt-1 text-slate-600">{modeLabel}</p>
//           <p className="font-semibold text-navy">{[prettyDate(date), slot].filter(Boolean).join(" · ")}</p>
//         </div>
//       )}

//       <Link to={`/doctors/${doctor.id}`} className="mt-4 inline-block font-semibold text-brand-700 hover:underline">
//         View full profile
//       </Link>
//     </div>
//   );
// }

// /* ---------- page ---------- */

// export default function Appointment() {
//   const [params, setParams] = useSearchParams();
//   const { doctors } = useLocationContext();
//   const { user } = useAuth();

//   const modeKey = params.get("mode") === "video" ? "video" : "in-person";
//   const mode = MODES[modeKey];
//   const isVideo = modeKey === "video";

//   const [step, setStep] = useState(1); // 1 details, 2 review, 3 done
//   const [form, setForm] = useState({
//     doctor: params.get("doctor") || "",
//     date: "",
//     slot: "",
//     consultFor: "Myself",
//     connect: CONNECT_VIA[0],
//     name: user?.name || "",
//     phone: user?.phone || "",
//     email: user?.email || "",
//     city: user?.city || "",
//     reason: "",
//   });
//   const [files, setFiles] = useState([]);
//   const [agree, setAgree] = useState(false);
//   const [errors, setErrors] = useState({});
//   const [booked, setBooked] = useState(null);

//   const topRef = useRef(null);
//   const firstRender = useRef(true);

//   const doctor = useMemo(() => doctors.find((d) => String(d.id) === String(form.doctor)), [doctors, form.doctor]);

//   // scroll to the top of the card when the step changes
//   useEffect(() => {
//     if (firstRender.current) {
//       firstRender.current = false;
//       return;
//     }
//     topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
//   }, [step]);

//   const update = (key) => (e) => {
//     const value = e.target.value;
//     setForm((current) => ({ ...current, [key]: value }));
//     setErrors((current) => ({ ...current, [key]: "" }));
//   };

//   // switching the tab keeps the chosen doctor and everything typed
//   const switchMode = (key) => {
//     const next = new URLSearchParams(params);
//     next.set("mode", key);
//     setParams(next, { replace: true });
//     setErrors({});
//   };

//   const validate = () => {
//     const next = {};
//     if (!form.doctor) next.doctor = "Please select a doctor.";
//     if (!form.date) next.date = "Please choose a date.";
//     if (!form.slot || !slotsFor(doctor?.id, form.date, SLOTS).includes(form.slot)) next.slot = "Please choose an available time.";
//     if (!form.name.trim()) next.name = "Please enter patient name.";
//     if (!/^[6-9]\d{9}$/.test(form.phone.trim())) next.phone = "Enter a valid 10 digit mobile number.";
//     if (!form.city.trim()) next.city = "Please enter your city.";
//     if (isVideo && !form.email.trim()) next.email = "Email is needed to share the video call details.";
//     else if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) next.email = "Enter a valid email address.";
//     if (!agree) next.agree = "Please accept the Terms & Conditions and Privacy Policy to continue.";
//     return next;
//   };

//   // step 1 -> step 2
//   const goReview = (e) => {
//     e.preventDefault();
//     const next = validate();
//     setErrors(next);
//     if (Object.keys(next).length) return;
//     setStep(2);
//   };

//   // step 2 -> step 3
//   const confirmBooking = () => {
//     // TODO: send to your backend, e.g. POST {VITE_API_BASE_URL}/api/appointments (send item.file for files)
//     const record = {
//       ...form,
//       mode: modeKey,
//       type: mode.type,
//       ref: `ND${Date.now().toString().slice(-6)}`,
//       doctorName: doctor?.name,
//       userId: user?.id,
//       files: files.map(({ file }) => ({ name: file.name, size: file.size })),
//       createdAt: new Date().toISOString(),
//     };
//     try {
//       const old = JSON.parse(localStorage.getItem("nd_appointments") || "[]");
//       localStorage.setItem("nd_appointments", JSON.stringify([record, ...old]));
//     } catch {
//       /* ignore storage errors */
//     }
//     setBooked(record);
//     setStep(3);
//   };

//   const control = "field py-2.5";
//   const wide = "sm:col-span-2 xl:col-span-3";

//   return (
//     <>
//       <PageBanner
//         compact
//         title="Book an Appointment"
//         subtitle="Choose a doctor, date and time. We will confirm your visit."
//         crumbs={[{ label: "Appointments" }]}
//       />

//       <section className="container-x py-5 sm:py-6 lg:py-8">
//         <div ref={topRef} className="card scroll-mt-32 p-4 sm:p-6 lg:p-7">
//           <Stepper step={step} />
//           <div className="mt-4 border-t border-slate-100" />

//           <div
//             className={`mt-5 grid gap-6 ${
//               step < 3 ? "lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_340px]" : ""
//             }`}
//           >
//             {/* ---------------- LEFT ---------------- */}
//             <div className="min-w-0">
//               {/* STEP 1: details */}
//               {step === 1 && (
//                 <form onSubmit={goReview} noValidate>
//                   <h2 className="text-2xl font-extrabold text-navy">Appointment Details</h2>
//                   <p className="mt-1 text-slate-600">Tell us a few details to book your visit.</p>

//                   <div className="mt-4 grid grid-cols-2 gap-1 rounded-xl bg-brand-50 p-1">
//                     {Object.entries(MODES).map(([key, item]) => {
//                       const Icon = item.icon;
//                       return (
//                         <button
//                           key={key}
//                           type="button"
//                           onClick={() => switchMode(key)}
//                           aria-pressed={modeKey === key}
//                           className={`inline-flex items-center justify-center gap-2 rounded-lg px-2 py-2.5 text-sm font-semibold transition sm:text-base ${
//                             modeKey === key ? "bg-brand-700 text-white shadow" : "text-brand-800 hover:bg-brand-100"
//                           }`}
//                         >
//                           <Icon size={18} className="shrink-0" />
//                           <span className="truncate">{item.label}</span>
//                         </button>
//                       );
//                     })}
//                   </div>

//                   {/* section 1 */}
//                   <div className="mt-6">
//                     <SectionTitle n={1}>{mode.section}</SectionTitle>
//                     <div className="mt-3 grid gap-x-4 gap-y-3.5 sm:grid-cols-2 xl:grid-cols-3">
//                       <Field label="Select doctor" required error={errors.doctor}>
//                         <select value={form.doctor} onChange={update("doctor")} className={control}>
//                           <option value="">Choose a doctor</option>
//                           {doctors.map((d) => (
//                             <option key={d.id} value={d.id}>
//                               {d.name} - {specialityName(d.speciality)}
//                               {d.area ? ` (${d.area}` : ""}
//                               {Number.isFinite(d.distance) ? `${d.area ? ", " : " ("}${d.distance.toFixed(1)} km)` : d.area ? ")" : ""}
//                             </option>
//                           ))}
//                         </select>
//                       </Field>

//                       <Field label={isVideo ? "Preferred date" : "Preferred appointment date"} required error={errors.date}>
//                         <input type="date" min={todayString()} value={form.date} onChange={update("date")} className={control} />
//                       </Field>

//                       <Field label={isVideo ? "Preferred time" : "Preferred appointment time"} required error={errors.slot}>
//                         <select value={form.slot} onChange={update("slot")} className={control}>
//                           <option value="">Select time</option>
//                           {slotsFor(doctor?.id, form.date, SLOTS).map((s) => (
//                             <option key={s} value={s}>{s}</option>
//                           ))}
//                         </select>
//                       </Field>

//                       {doctor && (
//                         <div className={`${wide} lg:hidden`}>
//                           <DoctorMini doctor={doctor} />
//                         </div>
//                       )}

//                       {isVideo && (
//                         <Field label="Connect me through" span={wide}>
//                           <select value={form.connect} onChange={update("connect")} className={control}>
//                             {CONNECT_VIA.map((item) => (
//                               <option key={item}>{item}</option>
//                             ))}
//                           </select>
//                         </Field>
//                       )}
//                     </div>
//                   </div>

//                   {/* section 2 */}
//                   <div className="mt-6 border-t border-slate-100 pt-5">
//                     <SectionTitle n={2}>Patient details</SectionTitle>
//                     <div className="mt-3 grid gap-x-4 gap-y-3.5 sm:grid-cols-2 xl:grid-cols-3">
//                       <Field label="Consultation for" required>
//                         <select value={form.consultFor} onChange={update("consultFor")} className={control}>
//                           {CONSULT_FOR.map((item) => (
//                             <option key={item}>{item}</option>
//                           ))}
//                         </select>
//                       </Field>

//                       <Field label="City" required error={errors.city}>
//                         <input value={form.city} onChange={update("city")} className={control} placeholder="Enter your city" autoComplete="address-level2" />
//                       </Field>

//                       <Field label="Patient name" required error={errors.name}>
//                         <input value={form.name} onChange={update("name")} className={control} placeholder="Full name" autoComplete="name" />
//                       </Field>

//                       <Field label="Mobile number" required error={errors.phone}>
//                         <input
//                           value={form.phone}
//                           onChange={update("phone")}
//                           inputMode="numeric"
//                           maxLength={10}
//                           className={control}
//                           placeholder="10 digit mobile number"
//                           autoComplete="tel"
//                         />
//                       </Field>

//                       <Field label={isVideo ? "Email" : "Email (optional)"} required={isVideo} error={errors.email} span="sm:col-span-1 xl:col-span-2">
//                         <input type="email" value={form.email} onChange={update("email")} className={control} placeholder="you@example.com" autoComplete="email" />
//                       </Field>

//                       <Field label={isVideo ? "Describe your problem (optional)" : "Reason for visit (optional)"} span={wide}>
//                         <textarea
//                           rows={3}
//                           value={form.reason}
//                           onChange={update("reason")}
//                           className={`${control} resize-none`}
//                           placeholder="Briefly describe your problem"
//                         />
//                       </Field>

//                       {isVideo && (
//                         <div className={wide}>
//                           <span className="mb-1 block text-[15px] font-semibold text-navy">Reports / images (optional)</span>
//                           <FileUploader files={files} setFiles={setFiles} />
//                         </div>
//                       )}
//                     </div>
//                   </div>

//                   {/* terms + button */}
//                   <div className="mt-5 flex flex-col gap-4 border-t border-slate-100 pt-4 md:flex-row md:items-center md:justify-between">
//                     <div>
//                       <label className="flex cursor-pointer items-start gap-3">
//                         <input
//                           type="checkbox"
//                           checked={agree}
//                           onChange={(e) => {
//                             setAgree(e.target.checked);
//                             setErrors((current) => ({ ...current, agree: "" }));
//                           }}
//                           className="mt-1 h-5 w-5 shrink-0 accent-brand-700"
//                         />
//                         <span className="text-slate-700">
//                           I agree to the{" "}
//                           <Link to="/terms" target="_blank" rel="noreferrer" className="font-semibold text-brand-700 underline">Terms &amp; Conditions</Link>{" "}
//                           and{" "}
//                           <Link to="/privacy" target="_blank" rel="noreferrer" className="font-semibold text-brand-700 underline">Privacy Policy</Link>.
//                         </span>
//                       </label>
//                       {errors.agree && <p className="mt-1.5 text-sm font-medium text-red-600">{errors.agree}</p>}
//                     </div>

//                     <button type="submit" className="btn-primary w-full shrink-0 md:w-auto">
//                       <CalendarCheck size={20} /> {mode.button} <ArrowRight size={20} />
//                     </button>
//                   </div>
//                 </form>
//               )}

//               {/* STEP 2: review */}
//               {step === 2 && (
//                 <div>
//                   <h2 className="text-2xl font-extrabold text-navy">Review &amp; Confirm</h2>
//                   <p className="mt-1 text-slate-600">Please check your details before submitting.</p>

//                   {doctor && (
//                     <div className="mt-4 lg:hidden">
//                       <DoctorMini doctor={doctor} />
//                     </div>
//                   )}

//                   <dl className="mt-4 grid gap-x-6 gap-y-4 rounded-xl border border-brand-100 bg-brand-50/40 p-4 sm:grid-cols-2 sm:p-5">
//                     <Row label="Request type" value={mode.label} />
//                     <Row label="Doctor" value={doctor ? `${doctor.name} (${specialityName(doctor.speciality)})` : ""} />
//                     <Row label="Date" value={prettyDate(form.date)} />
//                     <Row label="Time" value={form.slot} />
//                     {isVideo && <Row label="Connect through" value={form.connect} />}
//                     <Row label="Consultation for" value={form.consultFor} />
//                     <Row label="Patient name" value={form.name} />
//                     <Row label="Mobile number" value={form.phone} />
//                     <Row label="Email" value={form.email} />
//                     <Row label="City" value={form.city} />
//                     <Row label={isVideo ? "Problem" : "Reason for visit"} value={form.reason} wide />
//                     {files.length > 0 && <Row label="Reports / images" value={files.map(({ file }) => file.name).join(", ")} wide />}
//                   </dl>

//                   <div className="mt-5 flex flex-col gap-3 sm:flex-row">
//                     <button type="button" onClick={() => setStep(1)} className="btn-outline w-full sm:w-auto">
//                       <PencilLine size={19} /> Edit details
//                     </button>
//                     <button type="button" onClick={confirmBooking} className="btn-primary w-full sm:w-auto">
//                       <CheckCircle2 size={20} /> Submit Request
//                     </button>
//                   </div>
//                 </div>
//               )}

//               {/* STEP 3: done */}
//               {step === 3 && booked && (
//                 <div className="mx-auto max-w-2xl py-4 text-center">
//                   <CheckCircle2 size={56} className="mx-auto text-brand-600" />
//                   <h2 className="mt-4 text-2xl font-extrabold text-navy">
//                     {booked.mode === "video" ? "Teleconsultation requested" : "Your appointment request is received"}
//                   </h2>
//                   <p className="mt-2 text-slate-600">
//                     Reference number: <span className="font-bold text-navy">{booked.ref}</span>
//                   </p>

//                   <div className="mt-6 grid gap-1.5 rounded-xl bg-brand-50 p-5 text-left">
//                     <p><span className="font-semibold">Doctor:</span> {booked.doctorName}</p>
//                     <p>
//                       <span className="font-semibold">Type:</span> {booked.type}
//                       {booked.mode === "video" && ` · ${booked.connect}`}
//                     </p>
//                     <p><span className="font-semibold">Date &amp; time:</span> {prettyDate(booked.date)}, {booked.slot}</p>
//                     <p>
//                       <span className="font-semibold">Patient:</span> {booked.name} ({booked.phone}) · for {booked.consultFor.toLowerCase()}
//                     </p>
//                     <p><span className="font-semibold">City:</span> {booked.city}</p>
//                     {booked.files.length > 0 && <p><span className="font-semibold">Files:</span> {booked.files.length} attached</p>}
//                   </div>

//                   <div className="mt-6 flex flex-wrap justify-center gap-3">
//                     <Link to="/doctors" className="btn-outline">Find more doctors</Link>
//                     <Link to="/" className="btn-primary">Back to home</Link>
//                   </div>
//                 </div>
//               )}
//             </div>

//             {/* ---------------- RIGHT: selected doctor (desktop) ---------------- */}
//             {step < 3 && (
//               <aside className="hidden lg:sticky lg:top-36 lg:block lg:self-start">
//                 <DoctorPanel doctor={doctor} modeLabel={mode.label} date={form.date} slot={form.slot} />
//               </aside>
//             )}
//           </div>
//         </div>
//       </section>
//     </>
//   );
// }



