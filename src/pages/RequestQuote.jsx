import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ChevronDown, Info, LockKeyhole } from "lucide-react";
import PageBanner from "../components/PageBanner";
import QuoteInfo from "../components/quote/QuoteInfo";
import { QuoteForm } from "../components/quote/QuoteWizard";
import { useAuth } from "../context/AuthContext";

/**
 * REQUEST A QUOTE PAGE
 * Left (35%) : what to fill, what is required, which documents to keep ready (QuoteInfo). Scrolls with the page.
 * Right (65%): the step by step form (QuoteForm). Sticky on desktop.
 * Below: saved drafts + tracking of sent requests
 */
export default function RequestQuote() {
  const { user, openAuth } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [formKey, setFormKey] = useState(0);

  // /request-quote?doctor=1,2&treatment=MRI&draft=DRAFT-123
  const options = useMemo(
    () => ({
      doctorIds: (params.get("doctor") || "").split(",").filter(Boolean),
      treatment: params.get("treatment") || "",
      draftId: params.get("draft") || "",
    }),
    [params]
  );

  const startNew = () => {
    setFormKey((value) => value + 1);
    navigate("/request-quote", { replace: true });
  };

  return (
    <>
      <PageBanner
        title="Request a Quote"
        subtitle="Choose one or many doctors, share what you need, and compare their quotes in one place."
        crumbs={[{ label: "Request a Quote" }]}
      />

      <section className="container-x py-8 lg:py-12">
        {/* phones and tablets: short note on top, tap to read everything */}
        <details className="group mb-5 rounded-2xl border border-brand-200 bg-brand-50/60 lg:hidden">
          <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 font-bold text-brand-800 [&::-webkit-details-marker]:hidden">
            <Info size={18} /> What do I need to fill and keep ready?
            <ChevronDown size={18} className="ml-auto transition group-open:rotate-180" />
          </summary>
          <div className="px-3 pb-4"><QuoteInfo /></div>
        </details>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-start xl:gap-10">
          {/* LEFT (35%): content, scrolls with the page */}
          <aside className="hidden lg:block" aria-label="Before you start">
            <QuoteInfo />
          </aside>

          {/* RIGHT (65%): form, sticky on desktop (stays in view while the left side scrolls) */}
          <div className="min-w-0 lg:pr-12 min-[1500px]:pr-0">
            {user && (
              <p className="mb-3 text-right text-sm font-semibold">
                <Link to="/profile?tab=drafts" className="text-brand-700 hover:underline">My drafts</Link>
                <Link to="/profile?tab=quotes" className="ml-4 text-brand-700 hover:underline">My quote requests</Link>
              </p>
            )}
            {user ? (
              <QuoteForm key={`${formKey}-${params.toString()}`} options={options} onNew={startNew} />
            ) : (
              <div className="rounded-3xl border border-slate-100 bg-white p-8 text-center shadow-card sm:p-10">
                <LockKeyhole size={40} className="mx-auto text-brand-700" />
                <h2 className="mt-3 text-2xl font-extrabold text-navy">Login to request a quote</h2>
                <p className="mx-auto mt-2 max-w-md text-slate-600">
                  Read what is needed on the left, then login to fill the form. Your progress is saved as a draft automatically.
                </p>
                <button onClick={() => openAuth({ tab: "login", role: "patient", notice: "Please login to request a quote." })} className="btn-primary mt-5">
                  Login / Sign up
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

    </>
  );
}















// import { useCallback, useEffect, useRef, useState } from "react";
// import { useSearchParams } from "react-router-dom";
// import { ClipboardList, FileText, ListChecks, LockKeyhole, Plus, Stethoscope } from "lucide-react";
// import PageBanner from "../components/PageBanner";
// import QuoteRequestCard from "../components/quote/QuoteRequestCard";
// import DraftList from "../components/quote/DraftList";
// import { useAuth } from "../context/AuthContext";
// import { useQuote } from "../context/QuoteContext";
// import { loadDrafts, loadQuoteRequests, requestStatus } from "../utils/quoteStore";

// const STEPS = [
//   { icon: Stethoscope, title: "Choose doctor & share details", text: "Pick one or many doctors, then tell us about the patient and the treatment needed." },
//   { icon: FileText, title: "Doctors send their quotes", text: "Each doctor replies with their own price. Any number of quotes can come in." },
//   { icon: ListChecks, title: "Compare, track & decide", text: "See every quote in one place and accept the one that suits you." },
// ];

// const FILTERS = [
//   { id: "all", label: "All" },
//   { id: "awaiting", label: "Waiting" },
//   { id: "quoted", label: "Quotes received" },
//   { id: "closed", label: "Closed" },
// ];

// export default function RequestQuote() {
//   const { user, openAuth } = useAuth();
//   const { openQuote, open } = useQuote();
//   const [params] = useSearchParams();
//   const [requests, setRequests] = useState([]);
//   const [drafts, setDrafts] = useState([]);
//   const [filter, setFilter] = useState("all");
//   const trackRef = useRef(null);

//   const reload = useCallback(() => {
//     setRequests(user ? loadQuoteRequests(user.id) : []);
//     setDrafts(user ? loadDrafts(user.id) : []);
//   }, [user]);
//   useEffect(reload, [reload]);

//   // refresh the lists every time the form popup closes
//   const wasOpen = useRef(false);
//   useEffect(() => {
//     if (wasOpen.current && !open) {
//       reload();
//       setTimeout(() => trackRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
//     }
//     wasOpen.current = open;
//   }, [open, reload]);

//   // /request-quote?doctor=<id>  -> opens the form with that doctor already selected
//   const doctorParam = params.get("doctor");
//   useEffect(() => {
//     if (doctorParam) openQuote({ doctorIds: [doctorParam] });
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [doctorParam]);

//   const shown = requests.filter((request) => {
//     const status = requestStatus(request);
//     if (filter === "all") return true;
//     if (filter === "closed") return status === "accepted" || status === "cancelled";
//     return status === filter;
//   });

//   return (
//     <>
//       <PageBanner
//         title="Request a Quote"
//         subtitle="Choose doctors, share the treatment you need, and compare their quotes in one place."
//         crumbs={[{ label: "Request a Quote" }]}
//       />

//       <section className="container-x py-8 lg:py-12">
//         <div className="grid gap-4 md:grid-cols-3">
//           {STEPS.map(({ icon: Icon, title, text }, index) => (
//             <div key={title} className="card flex gap-4 p-5">
//               <span className="relative grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
//                 <Icon size={24} />
//                 <span className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-brand-700 text-xs font-bold text-white">{index + 1}</span>
//               </span>
//               <div>
//                 <h3 className="text-lg font-bold leading-snug text-navy">{title}</h3>
//                 <p className="mt-1 text-slate-600">{text}</p>
//               </div>
//             </div>
//           ))}
//         </div>

//         <div className="mt-6 flex justify-center">
//           <button onClick={() => openQuote()} className="btn-primary w-full px-8 py-3.5 text-lg sm:w-auto">
//             <Plus size={22} /> Request a new quote
//           </button>
//         </div>
//       </section>

//       {/* saved drafts */}
//       {user && drafts.length > 0 && (
//         <section className="container-x pb-8">
//           <p className="eyebrow">My drafts</p>
//           <h2 className="section-title mt-1">Saved drafts</h2>
//           <p className="mt-1 text-slate-600">Resume any saved quotation. Status stays as Draft until you submit.</p>
//           <div className="mt-4">
//             <DraftList drafts={drafts} onResume={(draftId) => openQuote({ draftId })} onChange={reload} />
//           </div>
//         </section>
//       )}

//       {/* tracking */}
//       <section ref={trackRef} className="scroll-mt-28 bg-slate-50 py-10 lg:py-14">
//         <div className="container-x">
//           <div className="flex flex-wrap items-end justify-between gap-3">
//             <div>
//               <p className="eyebrow">Track</p>
//               <h2 className="section-title mt-1">My quote requests</h2>
//             </div>
//             {user && requests.length > 0 && (
//               <div className="flex flex-wrap gap-2">
//                 {FILTERS.map((item) => (
//                   <button
//                     key={item.id}
//                     onClick={() => setFilter(item.id)}
//                     className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold transition ${
//                       filter === item.id ? "border-brand-700 bg-brand-700 text-white" : "border-slate-200 bg-white text-slate-700 hover:border-brand-500"
//                     }`}
//                   >
//                     {item.label}
//                   </button>
//                 ))}
//               </div>
//             )}
//           </div>

//           <div className="mt-6 grid gap-4">
//             {!user ? (
//               <div className="card mx-auto max-w-xl p-8 text-center">
//                 <LockKeyhole size={38} className="mx-auto text-brand-700" />
//                 <h3 className="mt-3 text-xl font-bold">Login to see your requests</h3>
//                 <p className="mt-1 text-slate-600">Your quote requests and the quotes you receive are shown here.</p>
//                 <button onClick={() => openAuth({ tab: "login", role: "patient", notice: "Please login to see your quote requests." })} className="btn-primary mt-4">Login</button>
//               </div>
//             ) : requests.length === 0 ? (
//               <div className="card mx-auto max-w-xl p-8 text-center">
//                 <ClipboardList size={38} className="mx-auto text-brand-700" />
//                 <h3 className="mt-3 text-xl font-bold">No quote requests yet</h3>
//                 <p className="mt-1 text-slate-600">Send your first request and track every doctor's quote here.</p>
//                 <button onClick={() => openQuote()} className="btn-primary mt-4">Request a quote</button>
//               </div>
//             ) : shown.length === 0 ? (
//               <p className="text-slate-600">No requests in this filter.</p>
//             ) : (
//               shown.map((request, index) => <QuoteRequestCard key={request.ref} request={request} defaultOpen={index === 0} onChange={reload} />)
//             )}
//           </div>
//         </div>
//       </section>
//     </>
//   );
// }
