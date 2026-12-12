import { CalendarDays, ClipboardList, FilePenLine, FileText } from "lucide-react";
import PatientDetails from "./PatientDetails";

/* ---------------- overview ---------------- */
export default function Overview({ counts, go }) {
  const summary = [
    { id: "appointments", label: "Appointments", value: counts.appointments, icon: CalendarDays },
    { id: "quotes", label: "Quotes", value: counts.quotes, icon: ClipboardList },
    { id: "opinions", label: "Second opinions", value: counts.opinions, icon: FileText },
    { id: "drafts", label: "Drafts", value: counts.drafts, icon: FilePenLine },
  ];

  return (
    <div className="grid gap-5">
      <PatientDetails />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {summary.map(({ id, label, value, icon: Icon }) => (
          <button key={id} onClick={() => go(id)} className="card flex items-center gap-3 p-4 text-left transition hover:border-brand-300 hover:shadow-soft">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700"><Icon size={22} /></span>
            <span>
              <span className="block text-2xl font-extrabold leading-none text-navy">{value}</span>
              <span className="text-sm text-slate-600">{label}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
