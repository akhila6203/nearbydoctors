import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  Stethoscope,
  Upload,
  UserRound,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { specialities } from "../data/specialities";

const LOGO = "/images/nearby-doctors-logo.png";
const LANGUAGES = ["English", "Telugu", "Hindi", "Urdu", "Tamil", "Kannada", "Malayalam"];

/** Doctor registration steps. Add / remove a name here to change the number of steps (steps 0-3 below). */
const DOCTOR_STEPS = ["Account", "Professional", "Clinic", "Profile"];

const EMPTY_FORM = {
  name: "",
  phone: "",
  email: "",
  password: "",
  confirm: "",
  gender: "",
  // patient
  age: "",
  city: "",
  bloodGroup: "",
  // doctor
  speciality: "",
  qualification: "",
  experience: "",
  registrationNo: "",
  clinic: "",
  address: "",
  area: "",
  pincode: "",
  fee: "",
  timings: "",
  about: "",
  languages: [],
  photo: "",
  services: "",
  landmark: "",
  state: "",
  days: [],
  from: "10:00",
  to: "19:00",
  teleconsult: false,
};

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const to12h = (value) => {
  const [h, m] = String(value || "00:00").split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
};

/** Mon, Tue, Wed · 10:00 AM - 7:00 PM  (empty when no day is chosen -> default timings are used) */
const buildTimings = (form) =>
  form.days.length
    ? `${form.days.length === 7 ? "Every day" : DAYS.filter((d) => form.days.includes(d)).join(", ")} · ${to12h(form.from)} - ${to12h(form.to)}`
    : "";

const EMAIL_RE = /^\S+@\S+\.\S+$/;
const PHONE_RE = /^[6-9]\d{9}$/;

function Field({ label, error, required, children, className = "" }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-[15px] font-semibold text-navy">
        {label} {required && <span className="text-red-600">*</span>}
      </span>
      {children}
      {error && <span className="mt-1 block text-sm text-red-600">{error}</span>}
    </label>
  );
}

function SectionTitle({ children }) {
  return (
    <p className="border-b border-slate-100 pb-1 pt-1 text-[15px] font-bold uppercase tracking-wide text-sky-700">
      {children}
    </p>
  );
}

/** Numbered progress bar for the doctor registration steps. */
function Stepper({ steps, current }) {
  return (
    <ol className="mb-6 flex items-center">
      {steps.map((label, index) => {
        const done = index < current;
        const active = index === current;
        return (
          <li key={label} className="flex flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center gap-1">
              <span
                className={`grid h-9 w-9 place-items-center rounded-full border-2 text-sm font-bold transition ${
                  done
                    ? "border-brand-700 bg-brand-700 text-white"
                    : active
                    ? "border-sky-600 bg-sky-600 text-white"
                    : "border-slate-200 bg-white text-slate-400"
                }`}
              >
                {done ? <Check size={18} /> : index + 1}
              </span>
              <span
                className={`hidden text-xs font-semibold sm:block ${
                  active ? "text-sky-700" : done ? "text-brand-700" : "text-slate-400"
                }`}
              >
                {label}
              </span>
            </div>
            {index < steps.length - 1 && (
              <span className={`mx-2 mb-5 h-0.5 flex-1 rounded ${done ? "bg-brand-700" : "bg-slate-200"}`} />
            )}
          </li>
        );
      })}
    </ol>
  );
}

/** Shrinks a chosen photo so it fits comfortably in localStorage. */
function resizePhoto(file, size = 360) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read the photo."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("This file is not a valid image."));
      img.onload = () => {
        const scale = Math.min(1, size / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.75));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export default function AuthPopup() {
  const { auth, closeAuth, register, login } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState("patient");
  const [tab, setTab] = useState("login"); // "login" | "signup"
  const [step, setStep] = useState(0); // doctor signup step
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(""); // shown on the login tab right after registering

  // whenever the popup is opened, take role/tab from the caller (header, gate, etc.)
  useEffect(() => {
    if (!auth.open) return;
    setRole(auth.role);
    setTab(auth.tab);
    setStep(0);
    setForm(EMPTY_FORM);
    setErrors({});
    setServerError("");
    setSuccess("");
  }, [auth.open, auth.role, auth.tab]);

  useEffect(() => {
    if (!auth.open) return undefined;
    const onKey = (event) => event.key === "Escape" && closeAuth();
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [auth.open, closeAuth]);

  if (!auth.open) return null;

  const isSignup = tab === "signup";
  const isDoctor = role === "doctor";
  const lastStep = DOCTOR_STEPS.length - 1;
  const onLastStep = !isDoctor || step === lastStep;

  const resetFeedback = () => {
    setErrors({});
    setServerError("");
    setSuccess("");
  };

  const chooseRole = (next) => {
    if (next === role) return;
    setRole(next);
    setStep(0);
    setForm(EMPTY_FORM); // clear typed email / password so they don't show under the other role
    setShowPassword(false);
    resetFeedback();
  };

  const chooseTab = (next) => {
    setTab(next);
    setStep(0);
    setForm(EMPTY_FORM); // login <-> register tabs also start with empty fields
    setShowPassword(false);
    resetFeedback();
  };

  const update = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }));
    setErrors((current) => ({ ...current, [key]: "" }));
  };

  const toggleLanguage = (language) => {
    setForm((current) => ({
      ...current,
      languages: current.languages.includes(language)
        ? current.languages.filter((item) => item !== language)
        : [...current.languages, language],
    }));
    setErrors((current) => ({ ...current, languages: "" }));
  };

  const toggleDay = (day) => {
    setForm((current) => ({
      ...current,
      days: current.days.includes(day) ? current.days.filter((d) => d !== day) : [...current.days, day],
    }));
    setErrors((current) => ({ ...current, time: "" }));
  };

  const onPhoto = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const photo = await resizePhoto(file);
      setForm((current) => ({ ...current, photo }));
    } catch (error) {
      setServerError(error.message);
    }
  };

  /* ---------------- validation ---------------- */

  const checkAccount = (next) => {
    if (!form.name.trim()) next.name = "Enter your full name.";
    if (!EMAIL_RE.test(form.email.trim())) next.email = "Enter a valid email address.";
    if (!PHONE_RE.test(form.phone.trim())) next.phone = "Enter a valid 10 digit mobile number.";
    if (!form.gender) next.gender = "Select gender.";
    if (form.password.length < 6) next.password = "Password must be at least 6 characters.";
    if (form.confirm !== form.password) next.confirm = "Passwords do not match.";
  };

  const checkProfessional = (next) => {
    if (!form.speciality) next.speciality = "Select your speciality.";
    if (!form.qualification.trim()) next.qualification = "Enter your qualification.";
    if (form.experience === "" || Number(form.experience) < 0 || Number(form.experience) > 70)
      next.experience = "Enter years of experience.";
    if (form.fee === "" || Number(form.fee) < 0) next.fee = "Enter consultation fee.";
    if (!form.registrationNo.trim()) next.registrationNo = "Enter your medical registration number.";
    if (!form.languages.length) next.languages = "Select at least one language.";
  };

  const checkClinic = (next) => {
    if (!form.clinic.trim()) next.clinic = "Enter clinic / hospital name.";
    if (!form.address.trim()) next.address = "Enter the clinic address.";
    if (!form.area.trim()) next.area = "Enter the area / locality.";
    if (!form.city.trim()) next.city = "Enter the city.";
    if (!/^\d{6}$/.test(form.pincode.trim())) next.pincode = "Enter a 6 digit pincode.";
  };

  const validate = () => {
    const next = {};

    if (!isSignup) {
      if (!EMAIL_RE.test(form.email.trim())) next.email = "Enter your registered email address.";
      if (!form.password) next.password = "Enter your password.";
      return next;
    }

    if (!isDoctor) {
      checkAccount(next);
      const age = Number(form.age);
      if (!age || age < 1 || age > 120) next.age = "Enter a valid age.";
      if (!form.city.trim()) next.city = "Enter your city.";
      return next;
    }

    // doctor: validate only the step the person is on
    if (step === 0) checkAccount(next);
    if (step === 1) checkProfessional(next);
    if (step === 2) checkClinic(next);
    if (step === 3 && form.days.length && form.from >= form.to) next.time = "Closing time must be after opening time.";
    return next;
  };

  /* ---------------- submit ---------------- */

  const goBack = () => {
    setErrors({});
    setServerError("");
    setStep((current) => Math.max(0, current - 1));
  };

  const submit = async (event) => {
    event.preventDefault();
    setServerError("");

    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;

    // doctor: go to the next step until the last one
    if (isSignup && isDoctor && step < lastStep) {
      setStep((current) => current + 1);
      return;
    }

    setBusy(true);
    try {
      if (!isSignup) {
        const result = login(role, form.email, form.password);
        if (!result.ok) {
          setServerError(result.error);
          return;
        }
        closeAuth();
        // doctor -> own profile page opens right after login
        if (result.user.role === "doctor") navigate(`/doctors/${result.user.id}`);
        return;
      }

      const payload = {
        ...form,
        timings: buildTimings(form),
        services: form.services.split(",").map((item) => item.trim()).filter(Boolean),
      };
      const result = await register(role, payload);
      if (!result.ok) {
        setServerError(result.error);
        return;
      }

      // registration done -> show the Login tab (email already filled in)
      setForm({ ...EMPTY_FORM, email: result.user.email });
      setStep(0);
      setTab("login");
      setErrors({});
      setSuccess("Registration successful! Please login with your email and password.");
    } finally {
      setBusy(false);
    }
  };

  const input = (key, props = {}) => (
    <input value={form[key]} onChange={update(key)} className="field" {...props} />
  );

  const passwordInput = (key, placeholder, autoComplete) => (
    <div className="relative">
      <input
        value={form[key]}
        onChange={update(key)}
        type={showPassword ? "text" : "password"}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className="field pr-12"
      />
      <button
        type="button"
        onClick={() => setShowPassword((v) => !v)}
        aria-label={showPassword ? "Hide password" : "Show password"}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-brand-700"
      >
        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
      </button>
    </div>
  );

  const heading = isSignup ? "Create your account" : "Welcome back";
  const subheading =
    auth.notice ||
    (isSignup
      ? isDoctor
        ? "Register your practice in a few quick steps."
        : "Register to book appointments and request second opinions."
      : "Login with your email and password. New here? Register first.");

  const submitLabel = !isSignup
    ? `Login as ${isDoctor ? "Doctor" : "Patient"}`
    : onLastStep
    ? `Register as ${isDoctor ? "Doctor" : "Patient"}`
    : "Continue";

  return (
    <div className="fixed inset-0 z-[90]">
      <button
        aria-label="Close login popup"
        onClick={closeAuth}
        className="absolute inset-0 h-full w-full cursor-default bg-navy/50"
      />

      {/* POPUP WIDTH: change max-w-[600px] to make it wider / narrower (original was max-w-md) */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Login or sign up"
        className="popup-right absolute right-0 top-0 flex h-full w-full max-w-[600px] flex-col bg-white shadow-soft"
      >
        {/* header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3 sm:px-8">
          <img src={LOGO} alt="NearBy Doctors" className="h-11 w-auto object-contain" />
          <button
            onClick={closeAuth}
            aria-label="Close"
            className="grid h-10 w-10 place-items-center rounded-full text-brand-700 hover:bg-brand-50"
          >
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">

              {/* title banner */}
              <div className="bg-gradient-to-r from-navy to-sky-600 px-5 py-6 text-white sm:px-8">
                <h2 className="text-2xl font-extrabold text-white sm:text-3xl">{heading}</h2>
                <p className="mt-1 max-w-xl text-white/85">{subheading}</p>
              </div>

              <div className="px-5 py-6 sm:px-8">
                {/* role switch */}
                <div className="grid grid-cols-2 gap-1 rounded-full bg-brand-50 p-1">
                  {[
                    { id: "patient", label: "Patient", icon: UserRound },
                    { id: "doctor", label: "Doctor", icon: Stethoscope },
                  ].map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => chooseRole(id)}
                      className={`inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 font-semibold transition ${
                        role === id ? "bg-brand-700 text-white shadow" : "text-brand-800 hover:bg-brand-100"
                      }`}
                    >
                      <Icon size={19} /> {label}
                    </button>
                  ))}
                </div>

                {/* login / register tabs */}
                <div className="mt-4 flex border-b border-slate-200">
                  {[
                    { id: "login", label: "Login" },
                    { id: "signup", label: "Register" },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => chooseTab(item.id)}
                      className={`flex-1 border-b-2 py-3 font-bold transition ${
                        tab === item.id
                          ? "border-sky-600 text-sky-700"
                          : "border-transparent text-slate-500 hover:text-sky-700"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <form onSubmit={submit} className="mt-6 grid gap-4" noValidate>
                  {isSignup && isDoctor && <Stepper steps={DOCTOR_STEPS} current={step} />}

                  {success && (
                    <div className="flex items-start gap-2 rounded-xl border border-brand-200 bg-brand-50 p-3 text-sm font-medium text-brand-800">
                      <CheckCircle2 size={19} className="mt-0.5 shrink-0 text-brand-700" /> {success}
                    </div>
                  )}

                  {serverError && (
                    <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                      {serverError}
                    </div>
                  )}

                  {/* ---------- LOGIN: email + password ---------- */}
                  {!isSignup && (
                    <>
                      <Field label="Email address" required error={errors.email}>
                        {input("email", { type: "email", placeholder: "you@example.com", autoComplete: "email" })}
                      </Field>
                      <Field label="Password" required error={errors.password}>
                        {passwordInput("password", "Your password", "current-password")}
                      </Field>
                    </>
                  )}

                  {/* ---------- REGISTER step 1 (patients: this is the whole form) ---------- */}
                  {isSignup && step === 0 && (
                    <>
                      <SectionTitle>{isDoctor ? "Account details" : "Your details"}</SectionTitle>
                      <Field label="Full name" required error={errors.name}>
                        {input("name", { placeholder: isDoctor ? "Dr. full name" : "Your full name", autoComplete: "name" })}
                      </Field>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="Email address" required error={errors.email}>
                          {input("email", { type: "email", placeholder: "you@example.com", autoComplete: "email" })}
                        </Field>
                        <Field label="Mobile number" required error={errors.phone}>
                          {input("phone", { placeholder: "10 digit number", inputMode: "numeric", maxLength: 10, autoComplete: "tel" })}
                        </Field>
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="Gender" required error={errors.gender}>
                          <select value={form.gender} onChange={update("gender")} className="field">
                            <option value="">Select</option>
                            <option>Female</option>
                            <option>Male</option>
                            <option>Other</option>
                          </select>
                        </Field>
                        {!isDoctor && (
                          <Field label="Age" required error={errors.age}>
                            {input("age", { type: "number", min: 1, max: 120, placeholder: "Years" })}
                          </Field>
                        )}
                      </div>
                      {!isDoctor && (
                        <div className="grid gap-4 sm:grid-cols-2">
                          <Field label="City" required error={errors.city}>
                            {input("city", { placeholder: "Hyderabad" })}
                          </Field>
                          <Field label="Blood group (optional)">
                            <select value={form.bloodGroup} onChange={update("bloodGroup")} className="field">
                              <option value="">Select</option>
                              {BLOOD_GROUPS.map((group) => (
                                <option key={group}>{group}</option>
                              ))}
                            </select>
                          </Field>
                        </div>
                      )}

                      <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="Password" required error={errors.password}>
                          {passwordInput("password", "Minimum 6 characters", "new-password")}
                        </Field>
                        <Field label="Confirm password" required error={errors.confirm}>
                          {passwordInput("confirm", "Re-enter password", "new-password")}
                        </Field>
                      </div>
                    </>
                  )}

                  {/* ---------- DOCTOR step 2: professional ---------- */}
                  {isSignup && isDoctor && step === 1 && (
                    <>
                      <SectionTitle>Professional details</SectionTitle>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="Speciality" required error={errors.speciality}>
                          <select value={form.speciality} onChange={update("speciality")} className="field">
                            <option value="">Select speciality</option>
                            {specialities.map((s) => (
                              <option key={s.slug} value={s.slug}>{s.name}</option>
                            ))}
                          </select>
                        </Field>
                        <Field label="Qualification" required error={errors.qualification}>
                          {input("qualification", { placeholder: "MBBS, MD (Cardiology)" })}
                        </Field>
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="Experience (years)" required error={errors.experience}>
                          {input("experience", { type: "number", min: 0, max: 70, placeholder: "10" })}
                        </Field>
                        <Field label="Consultation fee (₹)" required error={errors.fee}>
                          {input("fee", { type: "number", min: 0, placeholder: "500" })}
                        </Field>
                      </div>
                      <Field label="Medical registration no." required error={errors.registrationNo}>
                        {input("registrationNo", { placeholder: "e.g. TSMC / APMC number" })}
                      </Field>
                      <Field label="Services / treatments (optional)">
                        {input("services", { placeholder: "Root canal, Scaling, Braces (separate with commas)" })}
                      </Field>
                      <div>
                        <span className="mb-1.5 block text-[15px] font-semibold text-navy">
                          Languages spoken <span className="text-red-600">*</span>
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {LANGUAGES.map((language) => {
                            const on = form.languages.includes(language);
                            return (
                              <button
                                key={language}
                                type="button"
                                onClick={() => toggleLanguage(language)}
                                className={`rounded-full border px-3.5 py-1.5 font-medium transition ${
                                  on
                                    ? "border-brand-700 bg-brand-700 text-white"
                                    : "border-slate-200 bg-white text-slate-700 hover:border-brand-500"
                                }`}
                              >
                                {language}
                              </button>
                            );
                          })}
                        </div>
                        {errors.languages && <span className="mt-1 block text-sm text-red-600">{errors.languages}</span>}
                      </div>
                    </>
                  )}

                  {/* ---------- DOCTOR step 3: clinic ---------- */}
                  {isSignup && isDoctor && step === 2 && (
                    <>
                      <SectionTitle>Clinic location</SectionTitle>
                      <Field label="Clinic / hospital name" required error={errors.clinic}>
                        {input("clinic", { placeholder: "Clinic name" })}
                      </Field>
                      <Field label="Address" required error={errors.address}>
                        {input("address", { placeholder: "Door no., street" })}
                      </Field>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="Area / locality" required error={errors.area}>
                          {input("area", { placeholder: "Banjara Hills" })}
                        </Field>
                        <Field label="City" required error={errors.city}>
                          {input("city", { placeholder: "Hyderabad" })}
                        </Field>
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="Pincode" required error={errors.pincode}>
                          {input("pincode", { inputMode: "numeric", maxLength: 6, placeholder: "500034" })}
                        </Field>
                        <Field label="State (optional)">
                          {input("state", { placeholder: "Telangana" })}
                        </Field>
                      </div>
                      <Field label="Landmark (optional)">
                        {input("landmark", { placeholder: "Near bus stand" })}
                      </Field>
                    </>
                  )}

                  {/* ---------- DOCTOR step 4: profile ---------- */}
                  {isSignup && isDoctor && step === 3 && (
                    <>
                      <SectionTitle>Availability & profile</SectionTitle>
                      <div>
                        <span className="mb-1.5 block text-[15px] font-semibold text-navy">Available days (optional)</span>
                        <div className="flex flex-wrap gap-2">
                          {DAYS.map((day) => {
                            const on = form.days.includes(day);
                            return (
                              <button
                                key={day}
                                type="button"
                                onClick={() => toggleDay(day)}
                                className={`rounded-full border px-4 py-1.5 font-medium transition ${
                                  on
                                    ? "border-brand-700 bg-brand-700 text-white"
                                    : "border-slate-200 bg-white text-slate-700 hover:border-brand-500"
                                }`}
                              >
                                {day}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="Opening time">
                          {input("from", { type: "time" })}
                        </Field>
                        <Field label="Closing time" error={errors.time}>
                          {input("to", { type: "time" })}
                        </Field>
                      </div>
                      <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 font-semibold text-navy">
                        <input
                          type="checkbox"
                          checked={form.teleconsult}
                          onChange={(event) => setForm((current) => ({ ...current, teleconsult: event.target.checked }))}
                          className="h-5 w-5 accent-brand-700"
                        />
                        I also offer video / tele consultation
                      </label>
                      <Field label="About you (optional)">
                        <textarea
                          value={form.about}
                          onChange={update("about")}
                          rows={4}
                          className="field resize-none"
                          placeholder="Short introduction for patients"
                        />
                      </Field>
                      <div>
                        <span className="mb-1.5 block text-[15px] font-semibold text-navy">Profile photo (optional)</span>
                        <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-sky-400 bg-sky-50 px-4 py-3 text-sky-800 hover:bg-sky-100">
                          {form.photo ? (
                            <img src={form.photo} alt="Preview" className="h-14 w-14 rounded-lg object-cover" />
                          ) : (
                            <Upload size={22} />
                          )}
                          <span className="font-semibold">{form.photo ? "Change photo" : "Upload photo"}</span>
                          <input type="file" accept="image/*" onChange={onPhoto} className="sr-only" />
                        </label>
                      </div>
                    </>
                  )}

                  {/* ---------- buttons ---------- */}
                  <div className="mt-2 flex gap-3">
                    {isSignup && isDoctor && step > 0 && (
                      <button type="button" onClick={goBack} className="btn-outline">
                        <ArrowLeft size={19} /> Back
                      </button>
                    )}
                    <button type="submit" disabled={busy} className="btn-primary flex-1 disabled:opacity-60">
                      {busy ? (
                        <>
                          <Loader2 size={20} className="animate-spin" /> Please wait...
                        </>
                      ) : (
                        <>
                          {!isSignup && <LockKeyhole size={19} />}
                          {submitLabel}
                          {isSignup && !onLastStep && <ArrowRight size={19} />}
                        </>
                      )}
                    </button>
                  </div>

                  <p className="text-center text-slate-600">
                    {isSignup ? "Already have an account?" : "New to NearBy Doctors?"}{" "}
                    <button
                      type="button"
                      onClick={() => chooseTab(isSignup ? "login" : "signup")}
                      className="font-bold text-sky-700 underline"
                    >
                      {isSignup ? "Login" : "Register"}
                    </button>
                  </p>
                </form>
              </div>
        </div>
      </aside>
    </div>
  );
}












// import { useEffect, useState } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import {
//   ArrowLeft,
//   ArrowRight,
//   Check,
//   CheckCircle2,
//   Eye,
//   EyeOff,
//   Loader2,
//   LockKeyhole,
//   Stethoscope,
//   Upload,
//   UserRound,
//   X,
// } from "lucide-react";
// import { useAuth } from "../context/AuthContext";
// import { specialities } from "../data/specialities";

// const LOGO = "/images/nearby-doctors-logo.png";
// const LANGUAGES = ["English", "Telugu", "Hindi", "Urdu", "Tamil", "Kannada", "Malayalam"];

// /** Doctor registration steps. Add / remove a name here to change the number of steps (steps 0-3 below). */
// const DOCTOR_STEPS = ["Account", "Professional", "Clinic", "Profile"];

// const EMPTY_FORM = {
//   name: "",
//   phone: "",
//   email: "",
//   password: "",
//   confirm: "",
//   gender: "",
//   // patient
//   age: "",
//   city: "",
//   bloodGroup: "",
//   // doctor
//   speciality: "",
//   qualification: "",
//   experience: "",
//   registrationNo: "",
//   clinic: "",
//   address: "",
//   area: "",
//   pincode: "",
//   fee: "",
//   timings: "",
//   about: "",
//   languages: [],
//   photo: "",
//   services: "",
//   landmark: "",
//   state: "",
//   days: [],
//   from: "10:00",
//   to: "19:00",
//   teleconsult: false,
// };

// const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
// const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

// const to12h = (value) => {
//   const [h, m] = String(value || "00:00").split(":").map(Number);
//   return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
// };

// /** Mon, Tue, Wed · 10:00 AM - 7:00 PM  (empty when no day is chosen -> default timings are used) */
// const buildTimings = (form) =>
//   form.days.length
//     ? `${form.days.length === 7 ? "Every day" : DAYS.filter((d) => form.days.includes(d)).join(", ")} · ${to12h(form.from)} - ${to12h(form.to)}`
//     : "";

// const EMAIL_RE = /^\S+@\S+\.\S+$/;
// const PHONE_RE = /^[6-9]\d{9}$/;

// function Field({ label, error, required, children, className = "" }) {
//   return (
//     <label className={`block ${className}`}>
//       <span className="mb-1.5 block text-[15px] font-semibold text-navy">
//         {label} {required && <span className="text-red-600">*</span>}
//       </span>
//       {children}
//       {error && <span className="mt-1 block text-sm text-red-600">{error}</span>}
//     </label>
//   );
// }

// function SectionTitle({ children }) {
//   return (
//     <p className="border-b border-slate-100 pb-1 pt-1 text-[15px] font-bold uppercase tracking-wide text-sky-700">
//       {children}
//     </p>
//   );
// }

// /** Numbered progress bar for the doctor registration steps. */
// function Stepper({ steps, current }) {
//   return (
//     <ol className="mb-6 flex items-center">
//       {steps.map((label, index) => {
//         const done = index < current;
//         const active = index === current;
//         return (
//           <li key={label} className="flex flex-1 items-center last:flex-none">
//             <div className="flex flex-col items-center gap-1">
//               <span
//                 className={`grid h-9 w-9 place-items-center rounded-full border-2 text-sm font-bold transition ${
//                   done
//                     ? "border-brand-700 bg-brand-700 text-white"
//                     : active
//                     ? "border-sky-600 bg-sky-600 text-white"
//                     : "border-slate-200 bg-white text-slate-400"
//                 }`}
//               >
//                 {done ? <Check size={18} /> : index + 1}
//               </span>
//               <span
//                 className={`hidden text-xs font-semibold sm:block ${
//                   active ? "text-sky-700" : done ? "text-brand-700" : "text-slate-400"
//                 }`}
//               >
//                 {label}
//               </span>
//             </div>
//             {index < steps.length - 1 && (
//               <span className={`mx-2 mb-5 h-0.5 flex-1 rounded ${done ? "bg-brand-700" : "bg-slate-200"}`} />
//             )}
//           </li>
//         );
//       })}
//     </ol>
//   );
// }

// /** Shrinks a chosen photo so it fits comfortably in localStorage. */
// function resizePhoto(file, size = 360) {
//   return new Promise((resolve, reject) => {
//     const reader = new FileReader();
//     reader.onerror = () => reject(new Error("Could not read the photo."));
//     reader.onload = () => {
//       const img = new Image();
//       img.onerror = () => reject(new Error("This file is not a valid image."));
//       img.onload = () => {
//         const scale = Math.min(1, size / Math.max(img.width, img.height));
//         const canvas = document.createElement("canvas");
//         canvas.width = Math.round(img.width * scale);
//         canvas.height = Math.round(img.height * scale);
//         canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
//         resolve(canvas.toDataURL("image/jpeg", 0.75));
//       };
//       img.src = reader.result;
//     };
//     reader.readAsDataURL(file);
//   });
// }

// export default function AuthPopup() {
//   const { auth, closeAuth, register, login } = useAuth();
//   const navigate = useNavigate();

//   const [role, setRole] = useState("patient");
//   const [tab, setTab] = useState("login"); // "login" | "signup"
//   const [step, setStep] = useState(0); // doctor signup step
//   const [form, setForm] = useState(EMPTY_FORM);
//   const [errors, setErrors] = useState({});
//   const [serverError, setServerError] = useState("");
//   const [showPassword, setShowPassword] = useState(false);
//   const [busy, setBusy] = useState(false);
//   const [done, setDone] = useState(null);

//   // whenever the popup is opened, take role/tab from the caller (header, gate, etc.)
//   useEffect(() => {
//     if (!auth.open) return;
//     setRole(auth.role);
//     setTab(auth.tab);
//     setStep(0);
//     setForm(EMPTY_FORM);
//     setErrors({});
//     setServerError("");
//     setDone(null);
//   }, [auth.open, auth.role, auth.tab]);

//   useEffect(() => {
//     if (!auth.open) return undefined;
//     const onKey = (event) => event.key === "Escape" && closeAuth();
//     document.addEventListener("keydown", onKey);
//     const previous = document.body.style.overflow;
//     document.body.style.overflow = "hidden";
//     return () => {
//       document.removeEventListener("keydown", onKey);
//       document.body.style.overflow = previous;
//     };
//   }, [auth.open, closeAuth]);

//   if (!auth.open) return null;

//   const isSignup = tab === "signup";
//   const isDoctor = role === "doctor";
//   const lastStep = DOCTOR_STEPS.length - 1;
//   const onLastStep = !isDoctor || step === lastStep;

//   const resetFeedback = () => {
//     setErrors({});
//     setServerError("");
//   };

//   const chooseRole = (next) => {
//     setRole(next);
//     setStep(0);
//     resetFeedback();
//   };

//   const chooseTab = (next) => {
//     setTab(next);
//     setStep(0);
//     resetFeedback();
//   };

//   const update = (key) => (event) => {
//     setForm((current) => ({ ...current, [key]: event.target.value }));
//     setErrors((current) => ({ ...current, [key]: "" }));
//   };

//   const toggleLanguage = (language) => {
//     setForm((current) => ({
//       ...current,
//       languages: current.languages.includes(language)
//         ? current.languages.filter((item) => item !== language)
//         : [...current.languages, language],
//     }));
//     setErrors((current) => ({ ...current, languages: "" }));
//   };

//   const toggleDay = (day) => {
//     setForm((current) => ({
//       ...current,
//       days: current.days.includes(day) ? current.days.filter((d) => d !== day) : [...current.days, day],
//     }));
//     setErrors((current) => ({ ...current, time: "" }));
//   };

//   const onPhoto = async (event) => {
//     const file = event.target.files?.[0];
//     if (!file) return;
//     try {
//       const photo = await resizePhoto(file);
//       setForm((current) => ({ ...current, photo }));
//     } catch (error) {
//       setServerError(error.message);
//     }
//   };

//   /* ---------------- validation ---------------- */

//   const checkAccount = (next) => {
//     if (!form.name.trim()) next.name = "Enter your full name.";
//     if (!EMAIL_RE.test(form.email.trim())) next.email = "Enter a valid email address.";
//     if (!PHONE_RE.test(form.phone.trim())) next.phone = "Enter a valid 10 digit mobile number.";
//     if (!form.gender) next.gender = "Select gender.";
//     if (form.password.length < 6) next.password = "Password must be at least 6 characters.";
//     if (form.confirm !== form.password) next.confirm = "Passwords do not match.";
//   };

//   const checkProfessional = (next) => {
//     if (!form.speciality) next.speciality = "Select your speciality.";
//     if (!form.qualification.trim()) next.qualification = "Enter your qualification.";
//     if (form.experience === "" || Number(form.experience) < 0 || Number(form.experience) > 70)
//       next.experience = "Enter years of experience.";
//     if (form.fee === "" || Number(form.fee) < 0) next.fee = "Enter consultation fee.";
//     if (!form.registrationNo.trim()) next.registrationNo = "Enter your medical registration number.";
//     if (!form.languages.length) next.languages = "Select at least one language.";
//   };

//   const checkClinic = (next) => {
//     if (!form.clinic.trim()) next.clinic = "Enter clinic / hospital name.";
//     if (!form.address.trim()) next.address = "Enter the clinic address.";
//     if (!form.area.trim()) next.area = "Enter the area / locality.";
//     if (!form.city.trim()) next.city = "Enter the city.";
//     if (!/^\d{6}$/.test(form.pincode.trim())) next.pincode = "Enter a 6 digit pincode.";
//   };

//   const validate = () => {
//     const next = {};

//     if (!isSignup) {
//       if (!EMAIL_RE.test(form.email.trim())) next.email = "Enter your registered email address.";
//       if (!form.password) next.password = "Enter your password.";
//       return next;
//     }

//     if (!isDoctor) {
//       checkAccount(next);
//       const age = Number(form.age);
//       if (!age || age < 1 || age > 120) next.age = "Enter a valid age.";
//       if (!form.city.trim()) next.city = "Enter your city.";
//       return next;
//     }

//     // doctor: validate only the step the person is on
//     if (step === 0) checkAccount(next);
//     if (step === 1) checkProfessional(next);
//     if (step === 2) checkClinic(next);
//     if (step === 3 && form.days.length && form.from >= form.to) next.time = "Closing time must be after opening time.";
//     return next;
//   };

//   /* ---------------- submit ---------------- */

//   const goBack = () => {
//     setErrors({});
//     setServerError("");
//     setStep((current) => Math.max(0, current - 1));
//   };

//   const submit = async (event) => {
//     event.preventDefault();
//     setServerError("");

//     const found = validate();
//     setErrors(found);
//     if (Object.keys(found).length) return;

//     // doctor: go to the next step until the last one
//     if (isSignup && isDoctor && step < lastStep) {
//       setStep((current) => current + 1);
//       return;
//     }

//     setBusy(true);
//     try {
//       if (!isSignup) {
//         const result = login(role, form.email, form.password);
//         if (!result.ok) {
//           setServerError(result.error);
//           return;
//         }
//         closeAuth();
//         return;
//       }

//       const payload = {
//         ...form,
//         timings: buildTimings(form),
//         services: form.services.split(",").map((item) => item.trim()).filter(Boolean),
//       };
//       const result = await register(role, payload);
//       if (!result.ok) {
//         setServerError(result.error);
//         return;
//       }

//       if (role === "doctor") {
//         setDone({ role, id: result.user.id, located: Number.isFinite(result.user.lat) });
//       } else {
//         closeAuth();
//       }
//     } finally {
//       setBusy(false);
//     }
//   };

//   const input = (key, props = {}) => (
//     <input value={form[key]} onChange={update(key)} className="field" {...props} />
//   );

//   const passwordInput = (key, placeholder, autoComplete) => (
//     <div className="relative">
//       <input
//         value={form[key]}
//         onChange={update(key)}
//         type={showPassword ? "text" : "password"}
//         placeholder={placeholder}
//         autoComplete={autoComplete}
//         className="field pr-12"
//       />
//       <button
//         type="button"
//         onClick={() => setShowPassword((v) => !v)}
//         aria-label={showPassword ? "Hide password" : "Show password"}
//         className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-brand-700"
//       >
//         {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
//       </button>
//     </div>
//   );

//   const heading = isSignup ? "Create your account" : "Welcome back";
//   const subheading =
//     auth.notice ||
//     (isSignup
//       ? isDoctor
//         ? "Register your practice in a few quick steps."
//         : "Register to book appointments and request second opinions."
//       : "Login with your email and password. New here? Register first.");

//   const submitLabel = !isSignup
//     ? `Login as ${isDoctor ? "Doctor" : "Patient"}`
//     : onLastStep
//     ? `Register as ${isDoctor ? "Doctor" : "Patient"}`
//     : "Continue";

//   return (
//     <div className="fixed inset-0 z-[90]">
//       <button
//         aria-label="Close login popup"
//         onClick={closeAuth}
//         className="absolute inset-0 h-full w-full cursor-default bg-navy/50"
//       />

//       {/* POPUP WIDTH: change max-w-[780px] to make it wider / narrower (old value was max-w-md) */}
//       <aside
//         role="dialog"
//         aria-modal="true"
//         aria-label="Login or sign up"
//         className="popup-right absolute right-0 top-0 flex h-full w-full max-w-[600px] flex-col bg-white shadow-soft"
//       >
//         {/* header */}
//         <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3 sm:px-8">
//           <img src={LOGO} alt="NearBy Doctors" className="h-11 w-auto object-contain" />
//           <button
//             onClick={closeAuth}
//             aria-label="Close"
//             className="grid h-10 w-10 place-items-center rounded-full text-brand-700 hover:bg-brand-50"
//           >
//             <X size={24} />
//           </button>
//         </div>

//         <div className="flex-1 overflow-y-auto">
//           {done ? (
//             <div className="mx-auto max-w-lg px-5 py-14 text-center sm:px-8">
//               <CheckCircle2 size={64} className="mx-auto text-brand-600" />
//               <h2 className="mt-4 text-2xl font-extrabold">Registration successful</h2>
//               <p className="mt-2 text-slate-600">
//                 Your doctor profile is now visible in <b>Find a Doctor</b>
//                 {done.located
//                   ? " near your clinic location."
//                   : ". We could not find your exact map position, so it is listed without distance."}
//               </p>
//               <div className="mt-6 grid gap-3">
//                 <button
//                   onClick={() => {
//                     closeAuth();
//                     navigate(`/doctors/${done.id}`);
//                   }}
//                   className="btn-primary w-full"
//                 >
//                   View my profile
//                 </button>
//                 <Link to="/doctors" onClick={closeAuth} className="btn-outline w-full">
//                   Go to Find a Doctor
//                 </Link>
//               </div>
//             </div>
//           ) : (
//             <>
//               {/* title banner */}
//               <div className="bg-gradient-to-r from-navy to-sky-600 px-5 py-6 text-white sm:px-8">
//                 <h2 className="text-2xl font-extrabold text-white sm:text-3xl">{heading}</h2>
//                 <p className="mt-1 max-w-xl text-white/85">{subheading}</p>
//               </div>

//               <div className="px-5 py-6 sm:px-8">
//                 {/* role switch */}
//                 <div className="grid grid-cols-2 gap-1 rounded-full bg-brand-50 p-1">
//                   {[
//                     { id: "patient", label: "Patient", icon: UserRound },
//                     { id: "doctor", label: "Doctor", icon: Stethoscope },
//                   ].map(({ id, label, icon: Icon }) => (
//                     <button
//                       key={id}
//                       type="button"
//                       onClick={() => chooseRole(id)}
//                       className={`inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 font-semibold transition ${
//                         role === id ? "bg-brand-700 text-white shadow" : "text-brand-800 hover:bg-brand-100"
//                       }`}
//                     >
//                       <Icon size={19} /> {label}
//                     </button>
//                   ))}
//                 </div>

//                 {/* login / register tabs */}
//                 <div className="mt-4 flex border-b border-slate-200">
//                   {[
//                     { id: "login", label: "Login" },
//                     { id: "signup", label: "Register" },
//                   ].map((item) => (
//                     <button
//                       key={item.id}
//                       type="button"
//                       onClick={() => chooseTab(item.id)}
//                       className={`flex-1 border-b-2 py-3 font-bold transition ${
//                         tab === item.id
//                           ? "border-sky-600 text-sky-700"
//                           : "border-transparent text-slate-500 hover:text-sky-700"
//                       }`}
//                     >
//                       {item.label}
//                     </button>
//                   ))}
//                 </div>

//                 <form onSubmit={submit} className="mt-6 grid gap-4" noValidate>
//                   {isSignup && isDoctor && <Stepper steps={DOCTOR_STEPS} current={step} />}

//                   {serverError && (
//                     <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
//                       {serverError}
//                     </div>
//                   )}

//                   {/* ---------- LOGIN: email + password ---------- */}
//                   {!isSignup && (
//                     <>
//                       <Field label="Email address" required error={errors.email}>
//                         {input("email", { type: "email", placeholder: "you@example.com", autoComplete: "email" })}
//                       </Field>
//                       <Field label="Password" required error={errors.password}>
//                         {passwordInput("password", "Your password", "current-password")}
//                       </Field>
//                     </>
//                   )}

//                   {/* ---------- REGISTER step 1 (patients: this is the whole form) ---------- */}
//                   {isSignup && step === 0 && (
//                     <>
//                       <SectionTitle>{isDoctor ? "Account details" : "Your details"}</SectionTitle>
//                       <Field label="Full name" required error={errors.name}>
//                         {input("name", { placeholder: isDoctor ? "Dr. full name" : "Your full name", autoComplete: "name" })}
//                       </Field>
//                       <div className="grid gap-4 sm:grid-cols-2">
//                         <Field label="Email address" required error={errors.email}>
//                           {input("email", { type: "email", placeholder: "you@example.com", autoComplete: "email" })}
//                         </Field>
//                         <Field label="Mobile number" required error={errors.phone}>
//                           {input("phone", { placeholder: "10 digit number", inputMode: "numeric", maxLength: 10, autoComplete: "tel" })}
//                         </Field>
//                       </div>
//                       <div className="grid gap-4 sm:grid-cols-2">
//                         <Field label="Gender" required error={errors.gender}>
//                           <select value={form.gender} onChange={update("gender")} className="field">
//                             <option value="">Select</option>
//                             <option>Female</option>
//                             <option>Male</option>
//                             <option>Other</option>
//                           </select>
//                         </Field>
//                         {!isDoctor && (
//                           <Field label="Age" required error={errors.age}>
//                             {input("age", { type: "number", min: 1, max: 120, placeholder: "Years" })}
//                           </Field>
//                         )}
//                       </div>
//                       {!isDoctor && (
//                         <div className="grid gap-4 sm:grid-cols-2">
//                           <Field label="City" required error={errors.city}>
//                             {input("city", { placeholder: "Hyderabad" })}
//                           </Field>
//                           <Field label="Blood group (optional)">
//                             <select value={form.bloodGroup} onChange={update("bloodGroup")} className="field">
//                               <option value="">Select</option>
//                               {BLOOD_GROUPS.map((group) => (
//                                 <option key={group}>{group}</option>
//                               ))}
//                             </select>
//                           </Field>
//                         </div>
//                       )}

//                       <div className="grid gap-4 sm:grid-cols-2">
//                         <Field label="Password" required error={errors.password}>
//                           {passwordInput("password", "Minimum 6 characters", "new-password")}
//                         </Field>
//                         <Field label="Confirm password" required error={errors.confirm}>
//                           {passwordInput("confirm", "Re-enter password", "new-password")}
//                         </Field>
//                       </div>
//                     </>
//                   )}

//                   {/* ---------- DOCTOR step 2: professional ---------- */}
//                   {isSignup && isDoctor && step === 1 && (
//                     <>
//                       <SectionTitle>Professional details</SectionTitle>
//                       <div className="grid gap-4 sm:grid-cols-2">
//                         <Field label="Speciality" required error={errors.speciality}>
//                           <select value={form.speciality} onChange={update("speciality")} className="field">
//                             <option value="">Select speciality</option>
//                             {specialities.map((s) => (
//                               <option key={s.slug} value={s.slug}>{s.name}</option>
//                             ))}
//                           </select>
//                         </Field>
//                         <Field label="Qualification" required error={errors.qualification}>
//                           {input("qualification", { placeholder: "MBBS, MD (Cardiology)" })}
//                         </Field>
//                       </div>
//                       <div className="grid gap-4 sm:grid-cols-2">
//                         <Field label="Experience (years)" required error={errors.experience}>
//                           {input("experience", { type: "number", min: 0, max: 70, placeholder: "10" })}
//                         </Field>
//                         <Field label="Consultation fee (₹)" required error={errors.fee}>
//                           {input("fee", { type: "number", min: 0, placeholder: "500" })}
//                         </Field>
//                       </div>
//                       <Field label="Medical registration no." required error={errors.registrationNo}>
//                         {input("registrationNo", { placeholder: "e.g. TSMC / APMC number" })}
//                       </Field>
//                       <Field label="Services / treatments (optional)">
//                         {input("services", { placeholder: "Root canal, Scaling, Braces (separate with commas)" })}
//                       </Field>
//                       <div>
//                         <span className="mb-1.5 block text-[15px] font-semibold text-navy">
//                           Languages spoken <span className="text-red-600">*</span>
//                         </span>
//                         <div className="flex flex-wrap gap-2">
//                           {LANGUAGES.map((language) => {
//                             const on = form.languages.includes(language);
//                             return (
//                               <button
//                                 key={language}
//                                 type="button"
//                                 onClick={() => toggleLanguage(language)}
//                                 className={`rounded-full border px-3.5 py-1.5 font-medium transition ${
//                                   on
//                                     ? "border-brand-700 bg-brand-700 text-white"
//                                     : "border-slate-200 bg-white text-slate-700 hover:border-brand-500"
//                                 }`}
//                               >
//                                 {language}
//                               </button>
//                             );
//                           })}
//                         </div>
//                         {errors.languages && <span className="mt-1 block text-sm text-red-600">{errors.languages}</span>}
//                       </div>
//                     </>
//                   )}

//                   {/* ---------- DOCTOR step 3: clinic ---------- */}
//                   {isSignup && isDoctor && step === 2 && (
//                     <>
//                       <SectionTitle>Clinic location</SectionTitle>
//                       <Field label="Clinic / hospital name" required error={errors.clinic}>
//                         {input("clinic", { placeholder: "Clinic name" })}
//                       </Field>
//                       <Field label="Address" required error={errors.address}>
//                         {input("address", { placeholder: "Door no., street" })}
//                       </Field>
//                       <div className="grid gap-4 sm:grid-cols-2">
//                         <Field label="Area / locality" required error={errors.area}>
//                           {input("area", { placeholder: "Banjara Hills" })}
//                         </Field>
//                         <Field label="City" required error={errors.city}>
//                           {input("city", { placeholder: "Hyderabad" })}
//                         </Field>
//                       </div>
//                       <div className="grid gap-4 sm:grid-cols-2">
//                         <Field label="Pincode" required error={errors.pincode}>
//                           {input("pincode", { inputMode: "numeric", maxLength: 6, placeholder: "500034" })}
//                         </Field>
//                         <Field label="State (optional)">
//                           {input("state", { placeholder: "Telangana" })}
//                         </Field>
//                       </div>
//                       <Field label="Landmark (optional)">
//                         {input("landmark", { placeholder: "Near bus stand" })}
//                       </Field>
//                     </>
//                   )}

//                   {/* ---------- DOCTOR step 4: profile ---------- */}
//                   {isSignup && isDoctor && step === 3 && (
//                     <>
//                       <SectionTitle>Availability & profile</SectionTitle>
//                       <div>
//                         <span className="mb-1.5 block text-[15px] font-semibold text-navy">Available days (optional)</span>
//                         <div className="flex flex-wrap gap-2">
//                           {DAYS.map((day) => {
//                             const on = form.days.includes(day);
//                             return (
//                               <button
//                                 key={day}
//                                 type="button"
//                                 onClick={() => toggleDay(day)}
//                                 className={`rounded-full border px-4 py-1.5 font-medium transition ${
//                                   on
//                                     ? "border-brand-700 bg-brand-700 text-white"
//                                     : "border-slate-200 bg-white text-slate-700 hover:border-brand-500"
//                                 }`}
//                               >
//                                 {day}
//                               </button>
//                             );
//                           })}
//                         </div>
//                       </div>
//                       <div className="grid gap-4 sm:grid-cols-2">
//                         <Field label="Opening time">
//                           {input("from", { type: "time" })}
//                         </Field>
//                         <Field label="Closing time" error={errors.time}>
//                           {input("to", { type: "time" })}
//                         </Field>
//                       </div>
//                       <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 font-semibold text-navy">
//                         <input
//                           type="checkbox"
//                           checked={form.teleconsult}
//                           onChange={(event) => setForm((current) => ({ ...current, teleconsult: event.target.checked }))}
//                           className="h-5 w-5 accent-brand-700"
//                         />
//                         I also offer video / tele consultation
//                       </label>
//                       <Field label="About you (optional)">
//                         <textarea
//                           value={form.about}
//                           onChange={update("about")}
//                           rows={4}
//                           className="field resize-none"
//                           placeholder="Short introduction for patients"
//                         />
//                       </Field>
//                       <div>
//                         <span className="mb-1.5 block text-[15px] font-semibold text-navy">Profile photo (optional)</span>
//                         <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-sky-400 bg-sky-50 px-4 py-3 text-sky-800 hover:bg-sky-100">
//                           {form.photo ? (
//                             <img src={form.photo} alt="Preview" className="h-14 w-14 rounded-lg object-cover" />
//                           ) : (
//                             <Upload size={22} />
//                           )}
//                           <span className="font-semibold">{form.photo ? "Change photo" : "Upload photo"}</span>
//                           <input type="file" accept="image/*" onChange={onPhoto} className="sr-only" />
//                         </label>
//                       </div>
//                     </>
//                   )}

//                   {/* ---------- buttons ---------- */}
//                   <div className="mt-2 flex gap-3">
//                     {isSignup && isDoctor && step > 0 && (
//                       <button type="button" onClick={goBack} className="btn-outline">
//                         <ArrowLeft size={19} /> Back
//                       </button>
//                     )}
//                     <button type="submit" disabled={busy} className="btn-primary flex-1 disabled:opacity-60">
//                       {busy ? (
//                         <>
//                           <Loader2 size={20} className="animate-spin" /> Please wait...
//                         </>
//                       ) : (
//                         <>
//                           {!isSignup && <LockKeyhole size={19} />}
//                           {submitLabel}
//                           {isSignup && !onLastStep && <ArrowRight size={19} />}
//                         </>
//                       )}
//                     </button>
//                   </div>

//                   <p className="text-center text-slate-600">
//                     {isSignup ? "Already have an account?" : "New to NearBy Doctors?"}{" "}
//                     <button
//                       type="button"
//                       onClick={() => chooseTab(isSignup ? "login" : "signup")}
//                       className="font-bold text-sky-700 underline"
//                     >
//                       {isSignup ? "Login" : "Register"}
//                     </button>
//                   </p>
//                 </form>
//               </div>
//             </>
//           )}
//         </div>
//       </aside>
//     </div>
//   );
// }


