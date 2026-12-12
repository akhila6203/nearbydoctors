import { useState } from "react";
import { BadgeCheck, CalendarDays, ChevronDown, Trophy, UserRound, X } from "lucide-react";
import { formatDay, money, quotedCount, requestStatus, updateQuoteRequest } from "../../utils/quoteStore";

/** One quote request with its tracking (used on the Request a Quote page AND in the profile "My Quotes" tab). */

export const STATUS = {
  awaiting: { label: "Waiting for quotes", cls: "bg-amber-50 text-amber-800 border-amber-200" },
  quoted: { label: "Quotes received", cls: "bg-brand-50 text-brand-800 border-brand-200" },
  accepted: { label: "Doctor chosen", cls: "bg-sky-50 text-sky-800 border-sky-200" },
  cancelled: { label: "Cancelled", cls: "bg-slate-100 text-slate-600 border-slate-200" },
};

/** Request sent -> Doctors reviewing -> Quotes received -> Decision made */
export function Progress({ status }) {
  const labels = ["Request sent", "Doctors reviewing", "Quotes received", "Doctor chosen"];
  const active = status === "accepted" ? 3 : status === "quoted" ? 2 : 1;
  return (
    <ol className="grid grid-cols-4 gap-1">
      {labels.map((label, index) => (
        <li key={label} className="text-center">
          <div className="flex items-center">
            <span className={`h-0.5 flex-1 ${index === 0 ? "bg-transparent" : index <= active ? "bg-brand-600" : "bg-slate-200"}`} />
            <span className={`grid h-7 w-7 place-items-center rounded-full text-xs font-bold ${index <= active ? "bg-brand-700 text-white" : "bg-slate-200 text-slate-500"}`}>{index + 1}</span>
            <span className={`h-0.5 flex-1 ${index === labels.length - 1 ? "bg-transparent" : index < active ? "bg-brand-600" : "bg-slate-200"}`} />
          </div>
          <span className={`mt-1 block text-[11px] leading-tight sm:text-xs ${index <= active ? "font-semibold text-brand-800" : "text-slate-500"}`}>{label}</span>
        </li>
      ))}
    </ol>
  );
}

export default function QuoteRequestCard({ request, defaultOpen = false, onChange }) {
  const [open, setOpen] = useState(defaultOpen);
  const status = requestStatus(request);
  const badge = STATUS[status];
  const quoted = Object.entries(request.quotes || {}).filter(([, quote]) => quote.status !== "awaiting" && quote.status !== "declined");
  const lowest = Math.min(...quoted.filter(([, quote]) => quote.amount).map(([, quote]) => quote.amount));
  const d = request.details;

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
    onChange?.();
  };
  const act = (key, patch) => {
    setQuote(key, patch);
    onChange?.();
  };

  // choose ONE doctor: the others stay visible as "Not chosen" and can be chosen instead later
  const choose = (key) => {
    updateQuoteRequest(request.ref, (current) => ({
      ...current,
      quotes: Object.fromEntries(
        Object.entries(current.quotes).map(([doctorKey, quote]) => {
          if (doctorKey === key) return [doctorKey, { ...quote, status: "accepted", passed: false }];
          if (quote.status === "accepted") return [doctorKey, { ...quote, status: "quoted", passed: true }];
          return [doctorKey, quote.status === "quoted" ? { ...quote, passed: true } : quote];
        })
      ),
    }));
    onChange?.();
  };
  const unchoose = (key) => {
    updateQuoteRequest(request.ref, (current) => ({
      ...current,
      quotes: Object.fromEntries(
        Object.entries(current.quotes).map(([doctorKey, quote]) => [doctorKey, { ...quote, passed: false, status: doctorKey === key ? "quoted" : quote.status }])
      ),
    }));
    onChange?.();
  };
  const amounts = quoted.map(([, quote]) => quote.amount).filter(Boolean);
  const highest = amounts.length ? Math.max(...amounts) : 0;
  const cancel = () => {
    updateQuoteRequest(request.ref, (current) => ({ ...current, cancelled: true }));
    onChange?.();
  };

  const info = [
    d?.quotationFor && ["Quotation for", `${d.quotationFor}${d.person?.age ? ` · ${d.person.age} yrs` : ""}${d.person?.gender ? ` · ${d.person.gender}` : ""}`],
    d?.treatment?.timeline && ["Needed", d.treatment.timeline],
    d?.current?.onTreatment && ["Current treatment", d.current.onTreatment === "Yes" ? d.current.medicines?.join(", ") || "Yes" : "No"],
    d?.health?.conditions?.length ? ["Conditions", d.health.conditions.join(", ")] : null,
    d?.vitals?.bmi && ["BMI", d.vitals.bmi],
  ].filter(Boolean);

  return (
    <article className="card overflow-hidden">
      <button onClick={() => setOpen((v) => !v)} className="flex w-full items-start gap-3 p-4 text-left sm:p-5" aria-expanded={open}>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2">
            <b className="text-navy">{request.ref}</b>
            <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge.cls}`}>{badge.label}</span>
            <span className="flex items-center gap-1 text-sm text-slate-500"><CalendarDays size={15} /> {formatDay(request.createdAt)}</span>
          </span>
          <span className="mt-2 flex flex-wrap gap-1.5">
            {request.items.slice(0, 3).map((item) => (
              <span key={item} className="rounded-full bg-brand-50 px-2.5 py-0.5 text-sm font-medium text-brand-800">{item}</span>
            ))}
            {request.items.length > 3 && <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-sm text-slate-600">+{request.items.length - 3} more</span>}
          </span>
          <span className="mt-2 block text-sm text-slate-600">{request.doctors.length} doctor(s) · {quotedCount(request)} quote(s) received</span>
        </span>
        <ChevronDown size={22} className={`mt-1 shrink-0 text-slate-500 transition ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="grid gap-5 border-t border-slate-100 p-4 sm:p-5">
          {status !== "cancelled" && <Progress status={status} />}

          <div className="grid gap-1.5 rounded-xl bg-slate-50 p-3 text-sm text-slate-600 sm:grid-cols-2">
            <span className="flex items-center gap-2"><UserRound size={16} /> {request.patient.name}</span>
            <span className="break-words">{request.patient.phone}{request.patient.email && ` · ${request.patient.email}`}</span>
            {info.map(([label, value]) => (
              <span key={label} className="break-words sm:col-span-2"><b className="text-navy">{label}:</b> {value}</span>
            ))}
            {request.date && <span>Preferred date: {formatDay(request.date)}</span>}
            {request.files?.length > 0 && <span>{request.files.length} file(s) attached</span>}
            {request.notes && <span className="sm:col-span-2">Notes: {request.notes}</span>}
          </div>

          <div>
            <h4 className="font-bold text-navy">Doctors & quotes</h4>
            {amounts.length > 1 && (
              <p className="mt-1 rounded-lg bg-brand-50 px-3 py-2 text-sm text-brand-800">
                {amounts.length} quotes received · lowest <b>{money(lowest)}</b> · highest <b>{money(highest)}</b>. Choose the doctor you prefer.
              </p>
            )}
            <ul className="mt-3 grid gap-3">
              {[...request.doctors]
                .sort((a, b) => (request.quotes[a.key]?.amount || Infinity) - (request.quotes[b.key]?.amount || Infinity))
                .map((doctor) => {
                const quote = request.quotes[doctor.key] || { status: "awaiting" };
                const isLowest = quote.amount && quote.amount === lowest && quoted.length > 1;
                return (
                  <li key={doctor.key} className={`rounded-xl border p-3 sm:p-4 ${quote.status === "accepted" ? "border-sky-300 bg-sky-50" : "border-slate-200"}`}>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="break-words font-semibold text-navy">{doctor.name}</p>
                        {doctor.speciality && <p className="text-sm text-slate-500">{doctor.speciality}</p>}
                      </div>
                      {quote.status === "awaiting" && <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">Waiting for quote</span>}
                      {quote.status === "declined" && <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">Declined by you</span>}
                      {quote.status === "accepted" && <span className="inline-flex items-center gap-1 rounded-full bg-sky-600 px-2.5 py-0.5 text-xs font-semibold text-white"><BadgeCheck size={14} /> Chosen</span>}
                      {quote.status === "quoted" && quote.passed && <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">Not chosen</span>}
                      {isLowest && quote.status !== "accepted" && <span className="inline-flex items-center gap-1 rounded-full bg-brand-700 px-2.5 py-0.5 text-xs font-semibold text-white"><Trophy size={13} /> Lowest</span>}
                    </div>

                    {quote.amount && quote.status !== "declined" && (
                      <div className="mt-3">
                        <p className="text-2xl font-extrabold text-brand-800">{money(quote.amount)}</p>
                        {quote.note && <p className="mt-1 text-sm text-slate-600">{quote.note}</p>}
                        <p className="mt-1 text-xs text-slate-500">
                          Received {formatDay(quote.quotedAt)}{quote.validTill && ` · valid till ${formatDay(quote.validTill)}`}{quote.sample && " · sample preview"}
                        </p>
                      </div>
                    )}

                    <div className="mt-3 flex flex-wrap gap-2">
                      {quote.status === "quoted" && status !== "cancelled" && (
                        <>
                          <button onClick={() => choose(doctor.key)} className="btn-primary px-4 py-2 text-sm">
                            {quote.passed ? "Choose this doctor instead" : "Choose this doctor"}
                          </button>
                          {!quote.passed && <button onClick={() => act(doctor.key, { status: "declined" })} className="btn-outline px-4 py-2 text-sm">Decline</button>}
                        </>
                      )}
                      {quote.status === "accepted" && status !== "cancelled" && (
                        <button onClick={() => unchoose(doctor.key)} className="text-sm font-semibold text-sky-700 hover:underline">Change my choice</button>
                      )}
                      {quote.status === "awaiting" && status !== "cancelled" && (
                        <button onClick={() => sampleQuote(doctor.key)} className="text-sm font-semibold text-sky-700 hover:underline">Preview: show a sample quote</button>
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









// import { useState } from "react";
// import { BadgeCheck, CalendarDays, ChevronDown, Trophy, UserRound, X } from "lucide-react";
// import { formatDay, money, quotedCount, requestStatus, updateQuoteRequest } from "../../utils/quoteStore";

// /** One quote request with its tracking (used on the Request a Quote page AND in the profile "My Quotes" tab). */

// export const STATUS = {
//   awaiting: { label: "Waiting for quotes", cls: "bg-amber-50 text-amber-800 border-amber-200" },
//   quoted: { label: "Quotes received", cls: "bg-brand-50 text-brand-800 border-brand-200" },
//   accepted: { label: "Quote accepted", cls: "bg-sky-50 text-sky-800 border-sky-200" },
//   cancelled: { label: "Cancelled", cls: "bg-slate-100 text-slate-600 border-slate-200" },
// };

// /** Request sent -> Doctors reviewing -> Quotes received -> Decision made */
// export function Progress({ status }) {
//   const labels = ["Request sent", "Doctors reviewing", "Quotes received", "Decision made"];
//   const active = status === "accepted" ? 3 : status === "quoted" ? 2 : 1;
//   return (
//     <ol className="grid grid-cols-4 gap-1">
//       {labels.map((label, index) => (
//         <li key={label} className="text-center">
//           <div className="flex items-center">
//             <span className={`h-0.5 flex-1 ${index === 0 ? "bg-transparent" : index <= active ? "bg-brand-600" : "bg-slate-200"}`} />
//             <span className={`grid h-7 w-7 place-items-center rounded-full text-xs font-bold ${index <= active ? "bg-brand-700 text-white" : "bg-slate-200 text-slate-500"}`}>{index + 1}</span>
//             <span className={`h-0.5 flex-1 ${index === labels.length - 1 ? "bg-transparent" : index < active ? "bg-brand-600" : "bg-slate-200"}`} />
//           </div>
//           <span className={`mt-1 block text-[11px] leading-tight sm:text-xs ${index <= active ? "font-semibold text-brand-800" : "text-slate-500"}`}>{label}</span>
//         </li>
//       ))}
//     </ol>
//   );
// }

// export default function QuoteRequestCard({ request, defaultOpen = false, onChange }) {
//   const [open, setOpen] = useState(defaultOpen);
//   const status = requestStatus(request);
//   const badge = STATUS[status];
//   const quoted = Object.entries(request.quotes || {}).filter(([, quote]) => quote.status !== "awaiting" && quote.status !== "declined");
//   const lowest = Math.min(...quoted.filter(([, quote]) => quote.amount).map(([, quote]) => quote.amount));
//   const d = request.details;

//   const setQuote = (key, patch) =>
//     updateQuoteRequest(request.ref, (current) => ({ ...current, quotes: { ...current.quotes, [key]: { ...current.quotes[key], ...patch } } }));

//   // Preview only: pretends a doctor replied so you can see the quote UI. Remove when a backend exists.
//   const sampleQuote = (key) => {
//     const amount = Math.round((20000 + Math.random() * 130000) / 500) * 500;
//     setQuote(key, {
//       status: "quoted",
//       amount,
//       note: "Sample quote: includes surgeon fee and hospital stay. Final amount after in-person consultation.",
//       validTill: new Date(Date.now() + 14 * 86400000).toISOString(),
//       quotedAt: new Date().toISOString(),
//       sample: true,
//     });
//     onChange?.();
//   };
//   const act = (key, patch) => {
//     setQuote(key, patch);
//     onChange?.();
//   };
//   const cancel = () => {
//     updateQuoteRequest(request.ref, (current) => ({ ...current, cancelled: true }));
//     onChange?.();
//   };

//   const info = [
//     d?.quotationFor && ["Quotation for", `${d.quotationFor}${d.person?.age ? ` · ${d.person.age} yrs` : ""}${d.person?.gender ? ` · ${d.person.gender}` : ""}`],
//     d?.treatment?.timeline && ["Needed", d.treatment.timeline],
//     d?.current?.onTreatment && ["Current treatment", d.current.onTreatment === "Yes" ? d.current.medicines?.join(", ") || "Yes" : "No"],
//     d?.health?.conditions?.length ? ["Conditions", d.health.conditions.join(", ")] : null,
//     d?.vitals?.bmi && ["BMI", d.vitals.bmi],
//   ].filter(Boolean);

//   return (
//     <article className="card overflow-hidden">
//       <button onClick={() => setOpen((v) => !v)} className="flex w-full items-start gap-3 p-4 text-left sm:p-5" aria-expanded={open}>
//         <span className="min-w-0 flex-1">
//           <span className="flex flex-wrap items-center gap-2">
//             <b className="text-navy">{request.ref}</b>
//             <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge.cls}`}>{badge.label}</span>
//             <span className="flex items-center gap-1 text-sm text-slate-500"><CalendarDays size={15} /> {formatDay(request.createdAt)}</span>
//           </span>
//           <span className="mt-2 flex flex-wrap gap-1.5">
//             {request.items.slice(0, 3).map((item) => (
//               <span key={item} className="rounded-full bg-brand-50 px-2.5 py-0.5 text-sm font-medium text-brand-800">{item}</span>
//             ))}
//             {request.items.length > 3 && <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-sm text-slate-600">+{request.items.length - 3} more</span>}
//           </span>
//           <span className="mt-2 block text-sm text-slate-600">{request.doctors.length} doctor(s) · {quotedCount(request)} quote(s) received</span>
//         </span>
//         <ChevronDown size={22} className={`mt-1 shrink-0 text-slate-500 transition ${open ? "rotate-180" : ""}`} />
//       </button>

//       {open && (
//         <div className="grid gap-5 border-t border-slate-100 p-4 sm:p-5">
//           {status !== "cancelled" && <Progress status={status} />}

//           <div className="grid gap-1.5 rounded-xl bg-slate-50 p-3 text-sm text-slate-600 sm:grid-cols-2">
//             <span className="flex items-center gap-2"><UserRound size={16} /> {request.patient.name}</span>
//             <span className="break-words">{request.patient.phone}{request.patient.email && ` · ${request.patient.email}`}</span>
//             {info.map(([label, value]) => (
//               <span key={label} className="break-words sm:col-span-2"><b className="text-navy">{label}:</b> {value}</span>
//             ))}
//             {request.date && <span>Preferred date: {formatDay(request.date)}</span>}
//             {request.files?.length > 0 && <span>{request.files.length} file(s) attached</span>}
//             {request.notes && <span className="sm:col-span-2">Notes: {request.notes}</span>}
//           </div>

//           <div>
//             <h4 className="font-bold text-navy">Doctors & quotes</h4>
//             <ul className="mt-3 grid gap-3">
//               {request.doctors.map((doctor) => {
//                 const quote = request.quotes[doctor.key] || { status: "awaiting" };
//                 const isLowest = quote.amount && quote.amount === lowest && quoted.length > 1;
//                 return (
//                   <li key={doctor.key} className={`rounded-xl border p-3 sm:p-4 ${quote.status === "accepted" ? "border-sky-300 bg-sky-50" : "border-slate-200"}`}>
//                     <div className="flex flex-wrap items-start justify-between gap-2">
//                       <div className="min-w-0">
//                         <p className="break-words font-semibold text-navy">{doctor.name}</p>
//                         {doctor.speciality && <p className="text-sm text-slate-500">{doctor.speciality}</p>}
//                       </div>
//                       {quote.status === "awaiting" && <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">Waiting for quote</span>}
//                       {quote.status === "declined" && <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">Declined by you</span>}
//                       {quote.status === "accepted" && <span className="inline-flex items-center gap-1 rounded-full bg-sky-600 px-2.5 py-0.5 text-xs font-semibold text-white"><BadgeCheck size={14} /> Accepted</span>}
//                       {isLowest && quote.status !== "accepted" && <span className="inline-flex items-center gap-1 rounded-full bg-brand-700 px-2.5 py-0.5 text-xs font-semibold text-white"><Trophy size={13} /> Lowest</span>}
//                     </div>

//                     {quote.amount && quote.status !== "declined" && (
//                       <div className="mt-3">
//                         <p className="text-2xl font-extrabold text-brand-800">{money(quote.amount)}</p>
//                         {quote.note && <p className="mt-1 text-sm text-slate-600">{quote.note}</p>}
//                         <p className="mt-1 text-xs text-slate-500">
//                           Received {formatDay(quote.quotedAt)}{quote.validTill && ` · valid till ${formatDay(quote.validTill)}`}{quote.sample && " · sample preview"}
//                         </p>
//                       </div>
//                     )}

//                     <div className="mt-3 flex flex-wrap gap-2">
//                       {quote.status === "quoted" && status !== "cancelled" && (
//                         <>
//                           <button onClick={() => act(doctor.key, { status: "accepted" })} className="btn-primary px-4 py-2 text-sm">Accept quote</button>
//                           <button onClick={() => act(doctor.key, { status: "declined" })} className="btn-outline px-4 py-2 text-sm">Decline</button>
//                         </>
//                       )}
//                       {quote.status === "awaiting" && status !== "cancelled" && (
//                         <button onClick={() => sampleQuote(doctor.key)} className="text-sm font-semibold text-sky-700 hover:underline">Preview: show a sample quote</button>
//                       )}
//                     </div>
//                   </li>
//                 );
//               })}
//             </ul>
//           </div>

//           {status !== "cancelled" && status !== "accepted" && (
//             <button onClick={cancel} className="inline-flex w-fit items-center gap-1 text-sm font-semibold text-red-600 hover:underline">
//               <X size={16} /> Cancel this request
//             </button>
//           )}
//         </div>
//       )}
//     </article>
//   );
// }
