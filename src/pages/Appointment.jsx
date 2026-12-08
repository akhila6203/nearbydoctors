import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CalendarCheck, CheckCircle2, Hospital, MapPin, Video } from "lucide-react";
import PageBanner from "../components/PageBanner";
import DoctorAvatar from "../components/DoctorAvatar";
import { specialityName } from "../components/DoctorCard";
import { useLocationContext } from "../context/LocationContext";

const slots = ["09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM", "12:00 PM", "04:00 PM", "04:30 PM", "05:00 PM", "05:30 PM", "06:00 PM", "06:30 PM", "07:00 PM"];

const todayString = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

export default function Appointment() {
  const [params] = useSearchParams();
  const { doctors } = useLocationContext();
  const initialMode = params.get("mode") === "video"
  ? "Video consultation"
  : "Clinic visit";

const [form, setForm] = useState({
  doctor: params.get("doctor") || "",
  mode: initialMode,
  date: "",
  slot: "",
  name: "",
  phone: "",
  email: "",
  reason: ""
});
  // const [form, setForm] = useState({ doctor: params.get("doctor") || "", mode: "Clinic visit", date: "", slot: "", name: "", phone: "", email: "", reason: "" });
  const [errors, setErrors] = useState({});
  const [booked, setBooked] = useState(null);

  const doctor = useMemo(() => doctors.find((d) => String(d.id) === String(form.doctor)), [doctors, form.doctor]);
  const update = (key) => (e) => { setForm({ ...form, [key]: e.target.value }); setErrors({ ...errors, [key]: "" }); };

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    if (!form.doctor) next.doctor = "Please select a doctor.";
    if (!form.date) next.date = "Please choose a date.";
    if (!form.slot) next.slot = "Please choose a time slot.";
    if (!form.name.trim()) next.name = "Please enter patient name.";
    if (!/^[6-9]\d{9}$/.test(form.phone.trim())) next.phone = "Enter a valid 10 digit mobile number.";
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) next.email = "Enter a valid email address.";
    setErrors(next);
    if (Object.keys(next).length) return;

    // TODO: send to your backend, e.g. POST {VITE_API_BASE_URL}/api/appointments
    const record = { ...form, ref: `ND${Date.now().toString().slice(-6)}`, doctorName: doctor?.name, createdAt: new Date().toISOString() };
    try {
      const old = JSON.parse(localStorage.getItem("nd_appointments") || "[]");
      localStorage.setItem("nd_appointments", JSON.stringify([record, ...old]));
    } catch { /* ignore storage errors */ }
    setBooked(record);
  };

  if (booked) {
    return (
      <>
        <PageBanner title="Appointment Booked" crumbs={[{ label: "Appointments" }]} />
        <section className="container-x py-14">
          <div className="card mx-auto max-w-2xl p-8 text-center">
            <CheckCircle2 size={56} className="mx-auto text-brand-600" />
            <h2 className="mt-4 text-2xl font-extrabold">Your appointment request is received</h2>
            <p className="mt-2 text-slate-600">Reference number: <span className="font-bold text-navy">{booked.ref}</span></p>
            <div className="mt-6 rounded-xl bg-brand-50 p-5 text-left">
              <p><span className="font-semibold">Doctor:</span> {booked.doctorName}</p>
              <p className="mt-1"><span className="font-semibold">Date & time:</span> {booked.date}, {booked.slot}</p>
              <p className="mt-1"><span className="font-semibold">Type:</span> {booked.mode}</p>
              <p className="mt-1"><span className="font-semibold">Patient:</span> {booked.name} ({booked.phone})</p>
            </div>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link to="/doctors" className="btn-outline">Find more doctors</Link>
              <Link to="/" className="btn-primary">Back to home</Link>
            </div>
          </div>
        </section>
      </>
    );
  }

  const FieldError = ({ k }) => (errors[k] ? <p className="mt-1 font-medium text-red-600">{errors[k]}</p> : null);

  return (
    <>
      <PageBanner title="Book an Appointment" subtitle="Choose a doctor, date and time. We will confirm your visit." crumbs={[{ label: "Appointments" }]} />
      <section className="container-x py-12">
        <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
          <form onSubmit={submit} noValidate className="card grid gap-5 p-6 sm:grid-cols-2 sm:p-8">
            <div className="sm:col-span-2">
              <label htmlFor="doctor" className="font-semibold text-navy">Select doctor *</label>
              <select id="doctor" value={form.doctor} onChange={update("doctor")} className="field mt-2">
                <option value="">Choose a doctor</option>
                  {doctors.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} - {specialityName(d.speciality)}
                        {d.area ? ` (${d.area}` : ""}
                        {Number.isFinite(d.distance)
                          ? `${d.area ? ", " : " ("}${d.distance.toFixed(1)} km)`
                          : d.area
                            ? ")"
                            : ""}
                      </option>
                    ))}
                {/* {doctors.map((d) => <option key={d.id} value={d.id}>{d.name} - {specialityName(d.speciality)} ({d.area}, {d.distance.toFixed(1)} km)</option>)} */}
              </select>
              <FieldError k="doctor" />
            </div>

            <div className="sm:col-span-2">
              <p className="font-semibold text-navy">Appointment type</p>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                {[["Clinic visit", Hospital], ["Video consultation", Video]].map(([label, Icon]) => (
                  <label key={label} className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 ${form.mode === label ? "border-brand-600 bg-brand-50" : "border-slate-200"}`}>
                    <input type="radio" name="mode" checked={form.mode === label} onChange={() => setForm({ ...form, mode: label })} className="h-5 w-5 accent-brand-700" />
                    <Icon size={20} className="text-brand-700" />{label}
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="date" className="font-semibold text-navy">Date *</label>
              <input id="date" type="date" min={todayString()} value={form.date} onChange={update("date")} className="field mt-2" />
              <FieldError k="date" />
            </div>
            <div>
              <label htmlFor="slot" className="font-semibold text-navy">Time slot *</label>
              <select id="slot" value={form.slot} onChange={update("slot")} className="field mt-2">
                <option value="">Select time</option>
                {slots.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <FieldError k="slot" />
            </div>

            <div>
              <label htmlFor="name" className="font-semibold text-navy">Patient name *</label>
              <input id="name" value={form.name} onChange={update("name")} className="field mt-2" placeholder="Full name" autoComplete="name" />
              <FieldError k="name" />
            </div>
            <div>
              <label htmlFor="phone" className="font-semibold text-navy">Mobile number *</label>
              <input id="phone" value={form.phone} onChange={update("phone")} inputMode="numeric" maxLength={10} className="field mt-2" placeholder="10 digit mobile number" autoComplete="tel" />
              <FieldError k="phone" />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="email" className="font-semibold text-navy">Email (optional)</label>
              <input id="email" type="email" value={form.email} onChange={update("email")} className="field mt-2" placeholder="you@example.com" autoComplete="email" />
              <FieldError k="email" />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="reason" className="font-semibold text-navy">Reason for visit (optional)</label>
              <textarea id="reason" rows={4} value={form.reason} onChange={update("reason")} className="field mt-2" placeholder="Briefly describe your problem" />
            </div>
            <div className="sm:col-span-2"><button type="submit" className="btn-primary w-full sm:w-auto"><CalendarCheck size={20} /> Confirm Appointment</button></div>
          </form>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="card p-6">
              <h2 className="text-xl font-bold">Doctor details</h2>
              {doctor ? (
                <>
                  <div className="mt-4 flex items-center gap-4">
                    <DoctorAvatar doctor={doctor} className="h-20 w-20" />
                    <div><p className="font-bold text-navy">{doctor.name}</p><p className="font-semibold text-brand-700">{specialityName(doctor.speciality)}</p></div>
                  </div>
                  <ul className="mt-4 grid gap-2 text-slate-600">
                    <li className="flex items-start gap-2"><Hospital size={19} className="mt-1 shrink-0 text-brand-700" />{doctor.clinic}</li>
                    <li className="flex items-start gap-2"><MapPin size={19} className="mt-1 shrink-0 text-brand-700" />{doctor.address}</li>
                    <li>Timings: {doctor.timings}</li>
                    <li className="font-bold text-navy">Fee: ₹{doctor.fee}</li>
                  </ul>
                  <Link to={`/doctors/${doctor.id}`} className="mt-4 inline-block font-semibold text-brand-700 hover:underline">View full profile</Link>
                </>
              ) : (
                <p className="mt-3 text-slate-600">Select a doctor to see clinic details, timings and fee here.</p>
              )}
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
