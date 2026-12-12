import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { CalendarDays, ClipboardList, FilePenLine, FileText, Plus, UserRound } from "lucide-react";
import PageBanner from "../components/PageBanner";
import Appointments from "../components/profile/Appointments";
import DraftList from "../components/profile/DraftList";
import LoginGate from "../components/profile/LoginGate";
import Opinions from "../components/profile/Opinions";
import Overview from "../components/profile/Overview";
import QuoteRequestCard from "../components/profile/QuoteRequestCard";
import { Empty } from "../components/profile/shared";
import { useAuth } from "../context/AuthContext";
import { useQuote } from "../context/QuoteContext";
import { loadAppointments, loadDrafts, loadQuoteRequests, loadSecondOpinions } from "../utils/quoteStore";

const TABS = [
  { id: "overview", label: "My Profile", icon: UserRound },
  { id: "appointments", label: "Appointments", icon: CalendarDays },
  { id: "quotes", label: "Quotes", icon: ClipboardList },
  { id: "opinions", label: "Second Opinions", icon: FileText },
  { id: "drafts", label: "Drafts", icon: FilePenLine },
];

/* ---------------- page ---------------- */
function ProfileBody() {
  const { user } = useAuth();
  const { openQuote, open } = useQuote();
  const [params, setParams] = useSearchParams();
  const tab = TABS.some((t) => t.id === params.get("tab")) ? params.get("tab") : "overview";
  const [tick, setTick] = useState(0);
  const reload = useCallback(() => setTick((n) => n + 1), []);

  // refresh after the quote popup closes
  useEffect(() => { if (!open) reload(); }, [open, reload]);

  const data = useMemo(
    () => ({
      appointments: loadAppointments(user.id),
      quotes: loadQuoteRequests(user.id),
      opinions: loadSecondOpinions(user.id),
      drafts: loadDrafts(user.id),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user.id, tick]
  );
  const counts = { appointments: data.appointments.length, quotes: data.quotes.length, opinions: data.opinions.length, drafts: data.drafts.length };
  const go = (id) => setParams({ tab: id }, { replace: true });

  return (
    <div className="grid gap-5 lg:grid-cols-[260px_1fr] lg:gap-8">
      {/* tabs: sideways scroll on phones, sidebar on desktop */}
      <nav aria-label="Profile sections" className="scrollbar-hide -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0 lg:sticky lg:top-28 lg:block lg:space-y-1 lg:self-start lg:overflow-visible lg:rounded-2xl lg:border lg:border-slate-100 lg:bg-white lg:p-2 lg:shadow-card">
        {TABS.map(({ id, label, icon: Icon }) => {
          const count = counts[id];
          const active = tab === id;
          return (
            <button
              key={id}
              onClick={() => go(id)}
              aria-current={active ? "page" : undefined}
              className={`flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full border px-4 py-2.5 text-sm font-semibold transition lg:w-full lg:rounded-xl lg:border-0 ${
                active ? "border-brand-700 bg-brand-700 text-white" : "border-slate-200 bg-white text-navy hover:bg-brand-50"
              }`}
            >
              <Icon size={18} /> {label}
              {count > 0 && (
                <span className={`ml-auto grid min-w-[22px] place-items-center rounded-full px-1.5 text-xs font-bold ${active ? "bg-white/25 text-white" : "bg-brand-50 text-brand-800"}`}>{count}</span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="min-w-0">
        {tab === "overview" && <Overview counts={counts} go={go} />}

        {tab === "appointments" && (
          <>
            <Heading title="My appointments" action={<Link to="/appointment" className="btn-primary px-4 py-2 text-sm"><Plus size={16} /> Book new</Link>} />
            <Appointments items={data.appointments} reload={reload} />
          </>
        )}

        {tab === "quotes" && (
          <>
            <Heading title="My quote requests" action={<button onClick={() => openQuote()} className="btn-primary px-4 py-2 text-sm"><Plus size={16} /> Request a quote</button>} />
            {data.quotes.length ? (
              <div className="grid gap-4">
                {data.quotes.map((request, index) => <QuoteRequestCard key={request.ref} request={request} defaultOpen={index === 0} onChange={reload} />)}
              </div>
            ) : (
              <Empty icon={ClipboardList} title="No quote requests yet" text="Send your first request and track every doctor's quote here." action={<button onClick={() => openQuote()} className="btn-primary mt-4">Request a quote</button>} />
            )}
          </>
        )}

        {tab === "opinions" && (
          <>
            <Heading title="My second opinions" action={<Link to="/second-opinion" className="btn-primary px-4 py-2 text-sm"><Plus size={16} /> New request</Link>} />
            <Opinions items={data.opinions} />
          </>
        )}

        {tab === "drafts" && (
          <>
            <Heading title="Saved drafts" />
            <p className="-mt-2 mb-4 text-sm text-slate-600">Unfinished quotations. Status stays as Draft until you submit.</p>
            {data.drafts.length ? (
              <DraftList drafts={data.drafts} onResume={(draftId) => openQuote({ draftId })} onChange={reload} />
            ) : (
              <Empty icon={FilePenLine} title="No saved drafts" text="Anything you start in Request a Quote is saved here automatically." action={<button onClick={() => openQuote()} className="btn-primary mt-4">Start a quote</button>} />
            )}
          </>
        )}
      </div>
    </div>
  );
}

const Heading = ({ title, action }) => (
  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
    <h2 className="text-xl font-extrabold text-navy sm:text-2xl">{title}</h2>
    {action}
  </div>
);

function Account() {
  const { user } = useAuth();
  return user?.role === "doctor" ? <Navigate to="/doctor" replace /> : <ProfileBody />;
}

export default function Profile() {
  return (
    <>
      <PageBanner title="My Account" subtitle="Your profile, appointments, quotes and second opinions in one place." crumbs={[{ label: "My Account" }]} />
      <section className="container-x py-8 lg:py-12">
        <LoginGate title="Login to see your account" message="Please login to see your profile, appointments and quotes.">
          <Account />
        </LoginGate>
      </section>
    </>
  );
}








// import { useCallback, useEffect, useMemo, useState } from "react";
// import { Link, Navigate, useSearchParams } from "react-router-dom";
// import {
//   CalendarDays, ClipboardList, FilePenLine, FileText, 
//   Plus, Stethoscope, UserRound, Video, X,
// } from "lucide-react";
// import PageBanner from "../components/PageBanner";
// import PatientDetails from "../components/profile/PatientDetails";
// import LoginGate from "../components/LoginGate";
// import QuoteRequestCard from "../components/quote/QuoteRequestCard";
// import DraftList from "../components/quote/DraftList";
// import { useAuth } from "../context/AuthContext";
// import { useQuote } from "../context/QuoteContext";
// import {
//   formatDay, loadAppointments, loadDrafts, loadQuoteRequests, loadSecondOpinions, updateAppointment,
// } from "../utils/quoteStore";

// const TABS = [
//   { id: "overview", label: "My Profile", icon: UserRound },
//   { id: "appointments", label: "Appointments", icon: CalendarDays },
//   { id: "quotes", label: "Quotes", icon: ClipboardList },
//   { id: "opinions", label: "Second Opinions", icon: FileText },
//   { id: "drafts", label: "Drafts", icon: FilePenLine },
// ];

// /** Generic horizontal tracker: steps[] + index of the active step (cancelled = grey). */
// function Tracker({ steps, active, cancelled }) {
//   return (
//     <ol className="grid gap-1" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
//       {steps.map((label, index) => {
//         const reached = !cancelled && index <= active;
//         return (
//           <li key={label} className="text-center">
//             <div className="flex items-center">
//               <span className={`h-0.5 flex-1 ${index === 0 ? "bg-transparent" : reached ? "bg-brand-600" : "bg-slate-200"}`} />
//               <span className={`grid h-7 w-7 place-items-center rounded-full text-xs font-bold ${reached ? "bg-brand-700 text-white" : "bg-slate-200 text-slate-500"}`}>{index + 1}</span>
//               <span className={`h-0.5 flex-1 ${index === steps.length - 1 ? "bg-transparent" : !cancelled && index < active ? "bg-brand-600" : "bg-slate-200"}`} />
//             </div>
//             <span className={`mt-1 block text-[11px] leading-tight sm:text-xs ${reached ? "font-semibold text-brand-800" : "text-slate-500"}`}>{label}</span>
//           </li>
//         );
//       })}
//     </ol>
//   );
// }

// const Empty = ({ icon: Icon, title, text, action }) => (
//   <div className="card mx-auto max-w-xl p-8 text-center">
//     <Icon size={38} className="mx-auto text-brand-700" />
//     <h3 className="mt-3 text-xl font-bold">{title}</h3>
//     <p className="mt-1 text-slate-600">{text}</p>
//     {action}
//   </div>
// );

// const Badge = ({ cls, children }) => <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${cls}`}>{children}</span>;

// /* ---------------- overview ---------------- */
// function Overview({ counts, go }) {
//   const summary = [
//     { id: "appointments", label: "Appointments", value: counts.appointments, icon: CalendarDays },
//     { id: "quotes", label: "Quotes", value: counts.quotes, icon: ClipboardList },
//     { id: "opinions", label: "Second opinions", value: counts.opinions, icon: FileText },
//     { id: "drafts", label: "Drafts", value: counts.drafts, icon: FilePenLine },
//   ];

//   return (
//     <div className="grid gap-5">
//       <PatientDetails />

//       <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
//         {summary.map(({ id, label, value, icon: Icon }) => (
//           <button key={id} onClick={() => go(id)} className="card flex items-center gap-3 p-4 text-left transition hover:border-brand-300 hover:shadow-soft">
//             <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700"><Icon size={22} /></span>
//             <span>
//               <span className="block text-2xl font-extrabold leading-none text-navy">{value}</span>
//               <span className="text-sm text-slate-600">{label}</span>
//             </span>
//           </button>
//         ))}
//       </div>
//     </div>
//   );
// }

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

// function Appointments({ items, reload }) {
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

// /* ---------------- second opinions ---------------- */
// const OPINION_STEPS = ["Submitted", "In review", "Opinion ready"];
// function Opinions({ items }) {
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

// /* ---------------- page ---------------- */
// function ProfileBody() {
//   const { user } = useAuth();
//   const { openQuote, open } = useQuote();
//   const [params, setParams] = useSearchParams();
//   const tab = TABS.some((t) => t.id === params.get("tab")) ? params.get("tab") : "overview";
//   const [tick, setTick] = useState(0);
//   const reload = useCallback(() => setTick((n) => n + 1), []);

//   // refresh after the quote popup closes
//   useEffect(() => { if (!open) reload(); }, [open, reload]);

//   const data = useMemo(
//     () => ({
//       appointments: loadAppointments(user.id),
//       quotes: loadQuoteRequests(user.id),
//       opinions: loadSecondOpinions(user.id),
//       drafts: loadDrafts(user.id),
//     }),
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//     [user.id, tick]
//   );
//   const counts = { appointments: data.appointments.length, quotes: data.quotes.length, opinions: data.opinions.length, drafts: data.drafts.length };
//   const go = (id) => setParams({ tab: id }, { replace: true });

//   return (
//     <div className="grid gap-5 lg:grid-cols-[260px_1fr] lg:gap-8">
//       {/* tabs: sideways scroll on phones, sidebar on desktop */}
//       <nav aria-label="Profile sections" className="scrollbar-hide -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0 lg:sticky lg:top-28 lg:block lg:space-y-1 lg:self-start lg:overflow-visible lg:rounded-2xl lg:border lg:border-slate-100 lg:bg-white lg:p-2 lg:shadow-card">
//         {TABS.map(({ id, label, icon: Icon }) => {
//           const count = counts[id];
//           const active = tab === id;
//           return (
//             <button
//               key={id}
//               onClick={() => go(id)}
//               aria-current={active ? "page" : undefined}
//               className={`flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full border px-4 py-2.5 text-sm font-semibold transition lg:w-full lg:rounded-xl lg:border-0 ${
//                 active ? "border-brand-700 bg-brand-700 text-white" : "border-slate-200 bg-white text-navy hover:bg-brand-50"
//               }`}
//             >
//               <Icon size={18} /> {label}
//               {count > 0 && (
//                 <span className={`ml-auto grid min-w-[22px] place-items-center rounded-full px-1.5 text-xs font-bold ${active ? "bg-white/25 text-white" : "bg-brand-50 text-brand-800"}`}>{count}</span>
//               )}
//             </button>
//           );
//         })}
//       </nav>

//       <div className="min-w-0">
//         {tab === "overview" && <Overview counts={counts} go={go} />}

//         {tab === "appointments" && (
//           <>
//             <Heading title="My appointments" action={<Link to="/appointment" className="btn-primary px-4 py-2 text-sm"><Plus size={16} /> Book new</Link>} />
//             <Appointments items={data.appointments} reload={reload} />
//           </>
//         )}

//         {tab === "quotes" && (
//           <>
//             <Heading title="My quote requests" action={<button onClick={() => openQuote()} className="btn-primary px-4 py-2 text-sm"><Plus size={16} /> Request a quote</button>} />
//             {data.quotes.length ? (
//               <div className="grid gap-4">
//                 {data.quotes.map((request, index) => <QuoteRequestCard key={request.ref} request={request} defaultOpen={index === 0} onChange={reload} />)}
//               </div>
//             ) : (
//               <Empty icon={ClipboardList} title="No quote requests yet" text="Send your first request and track every doctor's quote here." action={<button onClick={() => openQuote()} className="btn-primary mt-4">Request a quote</button>} />
//             )}
//           </>
//         )}

//         {tab === "opinions" && (
//           <>
//             <Heading title="My second opinions" action={<Link to="/second-opinion" className="btn-primary px-4 py-2 text-sm"><Plus size={16} /> New request</Link>} />
//             <Opinions items={data.opinions} />
//           </>
//         )}

//         {tab === "drafts" && (
//           <>
//             <Heading title="Saved drafts" />
//             <p className="-mt-2 mb-4 text-sm text-slate-600">Unfinished quotations. Status stays as Draft until you submit.</p>
//             {data.drafts.length ? (
//               <DraftList drafts={data.drafts} onResume={(draftId) => openQuote({ draftId })} onChange={reload} />
//             ) : (
//               <Empty icon={FilePenLine} title="No saved drafts" text="Anything you start in Request a Quote is saved here automatically." action={<button onClick={() => openQuote()} className="btn-primary mt-4">Start a quote</button>} />
//             )}
//           </>
//         )}
//       </div>
//     </div>
//   );
// }

// const Heading = ({ title, action }) => (
//   <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
//     <h2 className="text-xl font-extrabold text-navy sm:text-2xl">{title}</h2>
//     {action}
//   </div>
// );

// function Account() {
//   const { user } = useAuth();
//   return user?.role === "doctor" ? <Navigate to="/doctor" replace /> : <ProfileBody />;
// }

// export default function Profile() {
//   return (
//     <>
//       <PageBanner title="My Account" subtitle="Your profile, appointments, quotes and second opinions in one place." crumbs={[{ label: "My Account" }]} />
//       <section className="container-x py-8 lg:py-12">
//         <LoginGate title="Login to see your account" message="Please login to see your profile, appointments and quotes.">
//           <Account />
//         </LoginGate>
//       </section>
//     </>
//   );
// }





