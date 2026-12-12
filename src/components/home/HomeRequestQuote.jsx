import { Link } from "react-router-dom";
import { ArrowRight, FileText, FolderOpen, PhoneCall, Scale, Stethoscope } from "lucide-react";
import { useQuote } from "../../context/QuoteContext";
import { site } from "../../data/site";

/**
 * HOME PAGE: Request a Quote section.
 * Every button goes to the /request-quote page (info on the left, form on the right).
 * Edit STEPS / DOCS / POPULAR to change the content.
 */
const STEPS = [
  { icon: Stethoscope, title: "Choose one or many doctors", text: "Send your request to a particular doctor, or to several doctors at once." },
  { icon: FileText, title: "Share your details", text: "Patient details, the treatment or test you need, and your reports." },
  { icon: Scale, title: "Compare quotes and choose", text: "Each doctor replies with their own quote. You choose the one you prefer." },
];

const DOCS = ["Doctor's prescription or advice", "Recent reports and scans", "Earlier surgery or hospital records", "Insurance details, if any"];

const POPULAR = ["Knee replacement", "Cataract surgery", "Angiography", "MRI brain", "Hernia surgery", "Gallbladder removal"];

export default function HomeRequestQuote() {
  const { openQuote } = useQuote();

  return (
    <section className="bg-gradient-to-b from-[#eaf7f2] to-white py-12 sm:py-14">
      <div className="container-x grid gap-8 lg:grid-cols-[minmax(0,380px)_1fr] lg:gap-10">
        {/* left: heading + promo card */}
        <div>
          <p className="eyebrow">Request a quote</p>
          <h2 className="mt-2 text-3xl font-extrabold leading-tight text-navy sm:text-4xl">Know the cost before you decide</h2>
          <p className="mt-3 leading-7 text-slate-600">
            Tell us what you need once. Doctors reply with their own quote and you choose the one that suits you.
          </p>

          <div className="relative mt-6 overflow-hidden rounded-3xl bg-gradient-to-br from-[#002757] via-[#0b4a82] to-[#00866a] p-6 text-white shadow-soft">
            <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10" />
            <span className="relative grid h-12 w-12 place-items-center rounded-2xl bg-white/15"><FileText size={24} /></span>
            <p className="relative mt-4 text-3xl font-extrabold leading-tight text-white sm:text-4xl">Request<br />a Quote</p>
            <p className="relative mt-2 text-white/85">Free to request. Compare quotes from many doctors in one place.</p>
            <Link
              to="/request-quote"
              className="relative mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-3 font-bold text-[#002757] transition hover:bg-brand-50"
            >
              Request a Quote <ArrowRight size={18} />
            </Link>
          </div>
        </div>

        {/* right: how it works + documents + popular + call */}
        <div className="grid min-w-0 gap-5">
          <div className="grid gap-5 md:grid-cols-[1.25fr_1fr]">
            <div className="rounded-2xl bg-white p-5 shadow-card sm:p-6">
              <h3 className="text-lg font-extrabold text-navy">How it works</h3>
              <ol className="mt-4 grid gap-4">
                {STEPS.map(({ icon: Icon, title, text }, index) => (
                  <li key={title} className="flex items-start gap-3">
                    <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
                      <Icon size={22} />
                      <span className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-[#002757] text-[10px] font-bold text-white">{index + 1}</span>
                    </span>
                    <span>
                      <span className="block font-bold leading-snug text-navy">{title}</span>
                      <span className="block text-sm leading-6 text-slate-600">{text}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-2xl bg-white p-5 shadow-card sm:p-6">
              <h3 className="flex items-center gap-2 text-lg font-extrabold text-navy"><FolderOpen size={20} className="text-brand-700" /> Keep ready</h3>
              <ul className="mt-4 grid gap-2.5">
                {DOCS.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm leading-6 text-slate-700">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" /> {item}
                  </li>
                ))}
              </ul>
              <Link to="/request-quote" className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-brand-700 hover:underline">
                See everything you need <ArrowRight size={15} />
              </Link>
            </div>
          </div>

          <p className="text-xs font-semibold text-red-500">*Quotes are given by each doctor and may vary by hospital and city. Final cost is confirmed after consultation.</p>

          <div>
            <p className="mb-2 text-sm font-bold text-navy">Popular quote requests</p>
            <div className="flex flex-wrap gap-2">
              {POPULAR.map((item) => (
                <button key={item} onClick={() => openQuote({ treatment: item })} className="rounded-full border border-brand-200 bg-white px-3.5 py-1.5 text-sm font-semibold text-brand-800 transition hover:border-brand-600 hover:bg-brand-50">
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-4 rounded-2xl bg-gradient-to-r from-[#dcefe9] to-[#e6f3f7] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <p className="text-lg font-bold text-navy sm:text-xl">Have questions about quotes or appointments?</p>
              <p className="text-lg font-extrabold text-brand-700 sm:text-xl">Speak to our team.</p>
            </div>
            <a href={site.phoneHref} className="btn bg-[#ffd25f] text-[#002757] shadow hover:bg-[#f5c542]">
              <PhoneCall size={20} /> Call us
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}










// import { Check, Minus, PhoneCall, ArrowRight, FileText } from "lucide-react";
// import { useQuote } from "../../context/QuoteContext";
// import { site } from "../../data/site";

// /**
//  * HOME PAGE section: "Why pay more, when you can compare?"  (layout like the Aarthi price table)
//  * No prices are invented. The tables compare HOW you get a price. Edit TABLES / POPULAR below to change the content.
//  * Want real price rows later? Change a row to { label: "MRI Brain", walkIn: "₹6,875", nearby: "₹3,650" }.
//  */
// const TABLES = [
//   {
//     title: "Surgery",
//     rows: [
//       { label: "Cost known before visit", walkIn: false, nearby: true },
//       { label: "Compare many doctors", walkIn: false, nearby: true },
//       { label: "Quote in writing", walkIn: false, nearby: true },
//       { label: "Pressure to book", walkIn: "Often", nearby: "None" },
//     ],
//     treatment: "Knee replacement",
//   },
//   {
//     title: "Tests & scans",
//     rows: [
//       { label: "Price shared upfront", walkIn: false, nearby: true },
//       { label: "Compare before booking", walkIn: false, nearby: true },
//       { label: "Send reports with request", walkIn: false, nearby: true },
//       { label: "Track every reply", walkIn: false, nearby: true },
//     ],
//     treatment: "MRI brain",
//   },
// ];

// const POPULAR = ["Knee replacement", "Cataract surgery", "Angiography", "MRI brain", "Hernia surgery", "Gallbladder removal"];

// function Cell({ value }) {
//   if (value === true) return <Check size={18} className="mx-auto text-brand-600" aria-label="Yes" />;
//   if (value === false) return <Minus size={18} className="mx-auto text-slate-300" aria-label="No" />;
//   return <span className="text-xs font-semibold sm:text-sm">{value}</span>;
// }

// export default function HomeRequestQuote() {
//   const { openQuote } = useQuote();

//   return (
//     <section className="bg-gradient-to-b from-[#eaf7f2] to-white py-12 sm:py-14">
//       <div className="container-x">
//         <div className="grid gap-8 lg:grid-cols-[minmax(0,380px)_1fr] lg:gap-10">
//           {/* left: heading + promo card */}
//           <div>
//             <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-600">Request a quote</p>
//             <h2 className="mt-2 text-3xl font-extrabold leading-tight text-navy sm:text-4xl">Why pay more, when you can compare?</h2>
//             <p className="mt-3 leading-7 text-slate-600">
//               Tell us what you need once. Doctors reply with their own quote, and you choose the one that suits you.
//             </p>

//             <div className="relative mt-6 overflow-hidden rounded-3xl bg-gradient-to-br from-[#002757] via-[#0b4a82] to-[#00866a] p-6 text-white shadow-soft">
//               {/* <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10" /> */}
//               {/* <div className="pointer-events-none absolute -bottom-12 right-10 h-32 w-32 rounded-full bg-[#54d6a5]/20" /> */}
//               {/* <span className="relative grid h-12 w-12 place-items-center rounded-2xl bg-white/15"><FileText size={24} /></span>
//               <p className="relative mt-4 text-3xl font-extrabold leading-tight text-white sm:text-4xl">Request<br />a Quote</p> */}
//               <div className="relative flex items-center gap-3">
//   <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/15">
//     <FileText size={24} />
//   </span>

//   <p className="text-2xl font-extrabold leading-tight text-white sm:text-3xl">
//     Request a Quote
//   </p>
// </div>
//               <p className="relative mt-2 text-white/85">Free to request. Compare quotes from many doctors in one place.</p>
//               <div className="relative mt-5 inline-flex rounded-full bg-[#ffd25f] px-4 py-1.5 text-sm font-bold text-[#002757]">Better price. Better decision.</div>
//               <button
//                 onClick={() => openQuote()}
//                 className="relative mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-3 font-bold text-[#002757] transition hover:bg-brand-50"
//               >
//                 Request a Quote <ArrowRight size={18} />
//               </button>
//             </div>
//           </div>

//           {/* right: tables + call banner */}
//           <div className="min-w-0">
//             <div className="grid gap-4 md:grid-cols-2">
//               {TABLES.map((table) => (
//                 <div key={table.title} className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-card">
//                   <div className="grid grid-cols-[1.4fr_1fr_1fr] items-center gap-1 bg-[#00866a] px-3 py-3 text-center text-xs font-bold text-white sm:text-sm">
//                     <span className="text-left">{table.title}</span>
//                     <span>Walk-in</span>
//                     <span>NearBy</span>
//                   </div>
//                   <div className="flex-1">
//                     {table.rows.map((row, index) => (
//                       <div key={row.label} className={`grid grid-cols-[1.4fr_1fr_1fr] items-center gap-1 px-3 py-2.5 text-center text-xs sm:text-[13px] ${index % 2 === 0 ? "bg-slate-50" : "bg-white"}`}>
//                         <span className="text-left font-medium text-slate-700">{row.label}</span>
//                         <span className="text-red-500"><Cell value={row.walkIn} /></span>
//                         <span className="text-brand-700"><Cell value={row.nearby} /></span>
//                       </div>
//                     ))}
//                   </div>
//                   <button onClick={() => openQuote({ treatment: table.treatment })} className="px-3 py-3 text-left text-sm font-bold text-brand-700 underline decoration-dashed underline-offset-4 hover:text-brand-900">
//                     Get a quote now
//                   </button>
//                 </div>
//               ))}
//             </div>

//             <p className="mt-3 text-xs font-semibold text-red-500">*Quotes are given by each doctor and may vary by hospital and city. Final cost is confirmed after consultation.</p>

//             {/* popular requests */}
//             <div className="mt-5">
//               <p className="mb-2 text-sm font-bold text-navy">Popular quote requests</p>
//               <div className="flex flex-wrap gap-2">
//                 {POPULAR.map((item) => (
//                   <button key={item} onClick={() => openQuote({ treatment: item })} className="rounded-full border border-brand-200 bg-white px-3.5 py-1.5 text-sm font-semibold text-brand-800 transition hover:border-brand-600 hover:bg-brand-50">
//                     {item}
//                   </button>
//                 ))}
//               </div>
//             </div>

//             {/* call banner */}
//             <div className="mt-6 flex flex-col gap-4 rounded-2xl bg-gradient-to-r from-[#dcefe9] to-[#e6f3f7] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
//               <div>
//                 <p className="text-lg font-bold text-navy sm:text-xl">Have questions about quotes or appointments?</p>
//                 <p className="text-lg font-extrabold text-brand-700 sm:text-xl">Speak to our team.</p>
//               </div>
//               <a href={site.phoneHref} className="btn bg-[#ffd25f] text-[#002757] shadow hover:bg-[#f5c542]">
//                 <PhoneCall size={20} /> Call us
//               </a>
//             </div>
//           </div>
//         </div>
//       </div>
//     </section>
//   );
// }
