import { Link } from "react-router-dom";
import { CalendarDays, Stethoscope, Video, X } from "lucide-react";
import { formatDay, updateAppointment } from "../../utils/quoteStore";
import DoctorReply from "./DoctorReply";
import { Badge, Empty, Tracker } from "./shared";

/* ---------------- appointments ---------------- */
const appointmentState = (item) => {
  if (item.cancelled) return { key: "cancelled", label: "Cancelled", cls: "bg-slate-100 text-slate-600 border-slate-200", active: 0 };
  const day = new Date(`${item.date}T00:00:00`);
  const today = new Date(new Date().toDateString());
  if (Number.isNaN(day.getTime())) return { key: "booked", label: "Booked", cls: "bg-brand-50 text-brand-800 border-brand-200", active: 0 };
  if (day < today) return { key: "completed", label: "Completed", cls: "bg-sky-50 text-sky-800 border-sky-200", active: 2 };
  if (day.getTime() === today.getTime()) return { key: "today", label: "Today", cls: "bg-amber-50 text-amber-800 border-amber-200", active: 1 };
  return { key: "booked", label: "Upcoming", cls: "bg-brand-50 text-brand-800 border-brand-200", active: 0 };
};

export default function Appointments({ items, reload }) {
  if (!items.length)
    return <Empty icon={CalendarDays} title="No appointments yet" text="Book a visit or video consultation and track it here." action={<Link to="/appointment" className="btn-primary mt-4">Book appointment</Link>} />;

  return (
    <div className="grid gap-4">
      {items.map((item) => {
        const state = appointmentState(item);
        const video = item.mode === "video";
        return (
          <article key={item.ref} className="card p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2"><b className="text-navy">{item.ref}</b><Badge cls={state.cls}>{state.label}</Badge></p>
                <p className="mt-1 break-words text-lg font-bold text-navy">{item.doctorName || "Doctor"}</p>
                <p className="flex items-center gap-1.5 text-sm text-slate-600">
                  {video ? <Video size={15} /> : <Stethoscope size={15} />} {item.type || (video ? "Video consultation" : "In-person visit")}
                </p>
              </div>
              <div className="text-right text-sm text-slate-600">
                <p className="font-semibold text-navy">{item.date ? formatDay(item.date) : "-"}</p>
                <p>{item.slot}</p>
              </div>
            </div>

            <DoctorReply item={item} />
            <div className="mt-4"><Tracker steps={["Booked", "Visit day", "Completed"]} active={state.active} cancelled={state.key === "cancelled"} /></div>

            <div className="mt-4 grid gap-1 rounded-xl bg-slate-50 p-3 text-sm text-slate-600 sm:grid-cols-2">
              <span>For: {item.consultFor || "Myself"} · {item.name}</span>
              {item.city && <span>City: {item.city}</span>}
              {item.reason && <span className="sm:col-span-2">Reason: {item.reason}</span>}
            </div>

            {state.key !== "cancelled" && state.key !== "completed" && (
              <button
                onClick={() => { updateAppointment(item.ref, { cancelled: true }); reload(); }}
                className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-red-600 hover:underline"
              >
                <X size={16} /> Cancel appointment
              </button>
            )}
          </article>
        );
      })}
    </div>
  );
}












// import { Link } from "react-router-dom";
// import { CalendarDays, Stethoscope, Video, X } from "lucide-react";
// import { formatDay, updateAppointment } from "../../utils/quoteStore";
// import { Badge, Empty, Tracker } from "./shared";

// /* ---------------- appointments ---------------- */
// const appointmentState = (item) => {
//   if (item.cancelled) return { key: "cancelled", label: "Cancelled", cls: "bg-slate-100 text-slate-600 border-slate-200", active: 0 };
//   const day = new Date(`${item.date}T00:00:00`);
//   const today = new Date(new Date().toDateString());
//   if (Number.isNaN(day.getTime())) return { key: "booked", label: "Booked", cls: "bg-brand-50 text-brand-800 border-brand-200", active: 0 };
//   if (day < today) return { key: "completed", label: "Completed", cls: "bg-sky-50 text-sky-800 border-sky-200", active: 2 };
//   if (day.getTime() === today.getTime()) return { key: "today", label: "Today", cls: "bg-amber-50 text-amber-800 border-amber-200", active: 1 };
//   return { key: "booked", label: "Upcoming", cls: "bg-brand-50 text-brand-800 border-brand-200", active: 0 };
// };

// export default function Appointments({ items, reload }) {
//   if (!items.length)
//     return <Empty icon={CalendarDays} title="No appointments yet" text="Book a visit or video consultation and track it here." action={<Link to="/appointment" className="btn-primary mt-4">Book appointment</Link>} />;

//   return (
//     <div className="grid gap-4">
//       {items.map((item) => {
//         const state = appointmentState(item);
//         const video = item.mode === "video";
//         return (
//           <article key={item.ref} className="card p-4 sm:p-5">
//             <div className="flex flex-wrap items-start justify-between gap-2">
//               <div className="min-w-0">
//                 <p className="flex flex-wrap items-center gap-2"><b className="text-navy">{item.ref}</b><Badge cls={state.cls}>{state.label}</Badge></p>
//                 <p className="mt-1 break-words text-lg font-bold text-navy">{item.doctorName || "Doctor"}</p>
//                 <p className="flex items-center gap-1.5 text-sm text-slate-600">
//                   {video ? <Video size={15} /> : <Stethoscope size={15} />} {item.type || (video ? "Video consultation" : "In-person visit")}
//                 </p>
//               </div>
//               <div className="text-right text-sm text-slate-600">
//                 <p className="font-semibold text-navy">{item.date ? formatDay(item.date) : "-"}</p>
//                 <p>{item.slot}</p>
//               </div>
//             </div>

//             <div className="mt-4"><Tracker steps={["Booked", "Visit day", "Completed"]} active={state.active} cancelled={state.key === "cancelled"} /></div>

//             <div className="mt-4 grid gap-1 rounded-xl bg-slate-50 p-3 text-sm text-slate-600 sm:grid-cols-2">
//               <span>For: {item.consultFor || "Myself"} · {item.name}</span>
//               {item.city && <span>City: {item.city}</span>}
//               {item.reason && <span className="sm:col-span-2">Reason: {item.reason}</span>}
//             </div>

//             {state.key !== "cancelled" && state.key !== "completed" && (
//               <button
//                 onClick={() => { updateAppointment(item.ref, { cancelled: true }); reload(); }}
//                 className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-red-600 hover:underline"
//               >
//                 <X size={16} /> Cancel appointment
//               </button>
//             )}
//           </article>
//         );
//       })}
//     </div>
//   );
// }
