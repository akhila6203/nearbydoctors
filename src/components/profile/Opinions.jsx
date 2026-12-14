import { Link } from "react-router-dom";
import { CalendarDays, FileText } from "lucide-react";
import { formatDay } from "../../utils/quoteStore";
import DoctorReply from "./DoctorReply";
import { Badge, Empty, Tracker } from "./shared";

/* ---------------- second opinions ---------------- */
const OPINION_STEPS = ["Submitted", "In review", "Opinion ready"];
export default function Opinions({ items }) {
  if (!items.length)
    return <Empty icon={FileText} title="No second opinions yet" text="Upload your reports and get an independent specialist opinion." action={<Link to="/second-opinion" className="btn-primary mt-4">Get a second opinion</Link>} />;

  return (
    <div className="grid gap-4">
      {items.map((item) => {
        const active = Math.max(0, OPINION_STEPS.findIndex((s) => s.toLowerCase() === String(item.status || "").toLowerCase()));
        return (
          <article key={item.ref} className="card p-4 sm:p-5">
            <p className="flex flex-wrap items-center gap-2">
              <b className="text-navy">{item.ref}</b>
              <Badge cls="bg-brand-50 text-brand-800 border-brand-200">{item.status || "Submitted"}</Badge>
              <span className="flex items-center gap-1 text-sm text-slate-500"><CalendarDays size={15} /> {formatDay(item.createdAt)}</span>
            </p>
            <p className="mt-1 break-words text-lg font-bold text-navy">{item.service}</p>
            <DoctorReply item={item} />
            <div className="mt-4"><Tracker steps={OPINION_STEPS} active={active} /></div>
            <div className="mt-4 grid gap-1 rounded-xl bg-slate-50 p-3 text-sm text-slate-600 sm:grid-cols-2">
              <span>Patient: {item.name}{item.age ? `, ${item.age}` : ""}</span>
              <span>{item.files?.length || 0} file(s) · {item.mode}</span>
              {item.condition && <span className="break-words sm:col-span-2">Condition: {item.condition}</span>}
              {item.question && <span className="break-words sm:col-span-2">Question: {item.question}</span>}
            </div>
          </article>
        );
      })}
    </div>
  );
}










// import { Link } from "react-router-dom";
// import { CalendarDays, FileText } from "lucide-react";
// import { formatDay } from "../../utils/quoteStore";
// import { Badge, Empty, Tracker } from "./shared";

// /* ---------------- second opinions ---------------- */
// const OPINION_STEPS = ["Submitted", "In review", "Opinion ready"];
// export default function Opinions({ items }) {
//   if (!items.length)
//     return <Empty icon={FileText} title="No second opinions yet" text="Upload your reports and get an independent specialist opinion." action={<Link to="/second-opinion" className="btn-primary mt-4">Get a second opinion</Link>} />;

//   return (
//     <div className="grid gap-4">
//       {items.map((item) => {
//         const active = Math.max(0, OPINION_STEPS.findIndex((s) => s.toLowerCase() === String(item.status || "").toLowerCase()));
//         return (
//           <article key={item.ref} className="card p-4 sm:p-5">
//             <p className="flex flex-wrap items-center gap-2">
//               <b className="text-navy">{item.ref}</b>
//               <Badge cls="bg-brand-50 text-brand-800 border-brand-200">{item.status || "Submitted"}</Badge>
//               <span className="flex items-center gap-1 text-sm text-slate-500"><CalendarDays size={15} /> {formatDay(item.createdAt)}</span>
//             </p>
//             <p className="mt-1 break-words text-lg font-bold text-navy">{item.service}</p>
//             <div className="mt-4"><Tracker steps={OPINION_STEPS} active={active} /></div>
//             <div className="mt-4 grid gap-1 rounded-xl bg-slate-50 p-3 text-sm text-slate-600 sm:grid-cols-2">
//               <span>Patient: {item.name}{item.age ? `, ${item.age}` : ""}</span>
//               <span>{item.files?.length || 0} file(s) · {item.mode}</span>
//               {item.condition && <span className="break-words sm:col-span-2">Condition: {item.condition}</span>}
//               {item.question && <span className="break-words sm:col-span-2">Question: {item.question}</span>}
//             </div>
//           </article>
//         );
//       })}
//     </div>
//   );
// }
