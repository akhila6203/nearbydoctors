import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { loadAll, saveDay } from "../../utils/availability";

const SLOTS = ["09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM", "12:00 PM", "04:00 PM", "04:30 PM", "05:00 PM", "05:30 PM", "06:00 PM"];
const keyOf = (d) => d.toLocaleDateString("en-CA");

export default function Calendar() {
  const id = String(useAuth().user.id);
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [date, setDate] = useState(keyOf(new Date()));
  const [picked, setPicked] = useState(() => loadAll()[id]?.[keyOf(new Date())] ?? SLOTS);
  const [message, setMessage] = useState("");
  const days = loadAll()[id] || {};
  const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const move = (n) => setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1));
  const choose = (key) => { setDate(key); setPicked(days[key] ?? SLOTS); setMessage(""); };
  const save = (slots, text) => setMessage(saveDay(id, date, slots) ? text : "Could not save. Browser storage is full or blocked.");

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <div className="card p-4">
        <div className="mb-3 flex items-center justify-between">
          <button onClick={() => move(-1)} className="btn-outline px-3 py-1.5">Prev</button>
          <b className="text-navy">{month.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</b>
          <button onClick={() => move(1)} className="btn-outline px-3 py-1.5">Next</button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-sm">
          {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => <b key={d} className="text-slate-500">{d}</b>)}
          {Array.from({ length: month.getDay() }, (_, i) => <span key={`e${i}`} />)}
          {Array.from({ length: count }, (_, i) => {
            const key = keyOf(new Date(month.getFullYear(), month.getMonth(), i + 1));
            const off = days[key]?.length === 0;
            return (
              <button key={key} disabled={key < keyOf(new Date())} onClick={() => choose(key)}
                className={`rounded-lg py-2 font-semibold disabled:opacity-30 ${key === date ? "bg-brand-700 text-white" : off ? "bg-red-50 text-red-700" : days[key] ? "bg-brand-50 text-brand-800" : "hover:bg-slate-100"}`}>
                {i + 1}
              </button>
            );
          })}
        </div>
      </div>

      <div className="card p-4">
        <h2 className="mb-3 font-bold text-navy">Available slots on {date}</h2>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {SLOTS.map((slot) => (
            <button key={slot} aria-pressed={picked.includes(slot)}
              onClick={() => setPicked(SLOTS.filter((s) => (s === slot ? !picked.includes(s) : picked.includes(s))))}
              className={`rounded-lg border py-2 text-sm font-semibold ${picked.includes(slot) ? "border-brand-700 bg-brand-700 text-white" : "border-slate-200 text-slate-600"}`}>
              {slot}
            </button>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button onClick={() => save(picked, "Saved.")} className="btn-primary px-5 py-2">Save</button>
          <button onClick={() => { setPicked([]); save([], "Marked as day off."); }} className="btn-outline px-5 py-2">Day off</button>
          <button onClick={() => { setPicked(SLOTS); save(undefined, "Reset to default slots."); }} className="btn-outline px-5 py-2">Delete custom slots</button>
        </div>
        {message && <p role="status" className="mt-3 text-sm font-semibold text-brand-800">{message}</p>}
      </div>
    </div>
  );
}
