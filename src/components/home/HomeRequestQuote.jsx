import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, ChevronRight, FileUp, Stethoscope, Tag } from "lucide-react";
import photo from "../../assets/why/request-quote.jpg";

/**
 * HOME PAGE: Request a Quote section.
 * Hero (heading + button + photo) and the 3 step strip.
 */

// photo melts into the page on the left, right and top (no card / box look)
const FADE =
  "linear-gradient(to right, transparent 0%, #000 18%, #000 86%, transparent 100%), linear-gradient(to bottom, transparent 0%, #000 6%)";

const STEPS = [
  { icon: FileUp, title: "Share Your Requirement", text: "Tell us about your treatment." },
  { icon: Stethoscope, title: "Get Quotes from Doctors", text: "Receive personalized cost options." },
  { icon: CheckCircle2, title: "Choose & Proceed", text: "Pick the option that works for you." },
];

export default function HomeRequestQuote() {
  return (
    <section className="relative overflow-hidden bg-white pb-10 sm:pb-12 lg:pb-14">
      <div className="container-x relative">
        {/* ================= HERO ================= */}
        <div className="md:grid md:grid-cols-2 md:items-center md:gap-4">
          <div className="relative z-10 pt-8 sm:pt-10 md:pb-6 md:pt-6">
            <p className="inline-flex w-fit items-center gap-2 rounded-full border border-[#12a05a] bg-white px-4 py-2 text-sm font-bold text-[#0b9a5a] sm:text-base">
              <Tag size={18} /> Request a Quote
            </p>

            <h2 className="mt-5 text-[30px] font-extrabold leading-[1.2] text-navy sm:text-4xl sm:leading-[1.2] lg:text-[40px] lg:leading-[1.2] xl:text-[48px] xl:leading-[1.2]">
              <span className="block">
                Know the{" "}
                <span className="inline-block rounded-xl bg-[#d6efe8]/80 px-2.5">Treatment Cost</span>
              </span>
              <span className="mt-1 block">Before You Decide</span>
            </h2>

            <p className="mt-4 max-w-[34rem] text-[15px] leading-7 text-slate-600 sm:text-lg sm:leading-8">
              Share your requirement and get personalized cost quotes from verified doctors.
            </p>

            <Link
              to="/request-quote"
              className="mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-[#0b9a5a] px-8 py-3.5 text-base font-bold text-white shadow-[0_12px_22px_-10px_rgba(11,154,90,0.75)] transition hover:bg-[#088049] sm:mt-8 sm:py-4 sm:text-lg"
            >
              Request a Quote <ArrowRight size={20} />
            </Link>
          </div>

          {/* photo: full image (nothing cropped), soft edges */}
          <div className="relative mx-auto mt-6 w-full max-w-lg md:mt-0 md:max-w-none">
            {/* <span aria-hidden="true" className="absolute -left-[6%] bottom-0 hidden aspect-square w-[26%] rounded-full bg-[#eef9f5] md:block" /> */}
            <img
              src={photo}
              alt="Patient and doctor reviewing treatment options on a tablet"
              loading="lazy"
              decoding="async"
              style={{ WebkitMaskImage: FADE, maskImage: FADE, WebkitMaskComposite: "source-in", maskComposite: "intersect" }}
              className="relative block h-auto w-full select-none"
            />
            {/* bottom fade for mobile, where the photo sits above the steps card */}
            <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-white to-transparent md:hidden" />
          </div>
        </div>

        {/* ================= STEPS ================= */}
        <ol className="relative z-10 grid gap-1 rounded-3xl border border-slate-100 bg-white p-3 shadow-[0_18px_40px_-22px_rgba(15,40,90,0.35)] sm:p-4 md:grid-cols-[1fr_auto_1fr_auto_1fr] md:items-center md:gap-3 md:p-5 lg:px-6">
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <li key={title} className="contents">
              <div className="flex min-w-0 items-center gap-4 rounded-2xl p-2 sm:p-3">
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-[#e8faf0] text-[#0b9a5a] sm:h-16 sm:w-16 xl:h-[72px] xl:w-[72px]">
                  <Icon className="h-7 w-7 xl:h-8 xl:w-8" strokeWidth={1.8} />
                </span>
                <span className="min-w-0">
                  <span className="block text-base font-bold leading-snug text-navy sm:text-lg xl:text-xl">{title}</span>
                  <span className="mt-0.5 block text-sm leading-6 text-slate-500 sm:text-[15px]">{text}</span>
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <ChevronRight size={26} strokeWidth={1.6} className="hidden text-slate-400 md:block" aria-hidden="true" />
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}












// import { Link } from "react-router-dom";
// import {
//   ArrowRight,
//   FileText,
//   FolderOpen,
//   Mail,
//   Scale,
//   Stethoscope,
// } from "lucide-react";
// import { useQuote } from "../../context/QuoteContext";
// import { site } from "../../data/site";

// /**
//  * HOME PAGE: Request a Quote section.
//  * Left: Heading, description and Keep ready documents.
//  * Right: How it works, Request a Quote, Popular requests and Call us.
//  */

// const STEPS = [
//   {
//     icon: Stethoscope,
//     title: "Choose one or many doctors",
//     text: "Send your request to a particular doctor, or to several doctors at once.",
//   },
//   {
//     icon: FileText,
//     title: "Share your details",
//     text: "Patient details, the treatment or test you need, and your reports.",
//   },
//   {
//     icon: Scale,
//     title: "Compare quotes and choose",
//     text: "Each doctor replies with their own quote. You choose the one you prefer.",
//   },
// ];

// const DOCS = [
//   "Doctor's prescription or advice",
//   "Recent reports and scans",
//   "Earlier surgery or hospital records",
//   "Insurance details, if any",
// ];

// const POPULAR = [
//   "Knee replacement",
//   "Cataract surgery",
//   "Angiography",
//   "MRI brain",
//   "Hernia surgery",
//   "Gallbladder removal",
// ];

// export default function HomeRequestQuote() {
//   const { openQuote } = useQuote();

//   return (
//     <section className="bg-gradient-to-b from-[#eaf7f2] to-white py-12 sm:py-14">
//       <div className="container-x grid gap-8 lg:grid-cols-[minmax(0,380px)_1fr] lg:gap-10">

//         {/* LEFT: HEADING + KEEP READY */}
//         <div>
//           <p className="eyebrow">Request a quote</p>

//           <h2 className="mt-2 text-3xl font-extrabold leading-tight text-navy sm:text-4xl">
//             Know the cost before you decide
//           </h2>

//           <p className="mt-3 leading-7 text-slate-600">
//             Tell us what you need once. Doctors reply with their own quote
//             and you choose the one that suits you.
//           </p>

//           {/* KEEP READY */}
//           <div className="mt-2 rounded-2xl border border-[#d8eae1] bg-white p-5 shadow-card sm:p-6">
//             <h3 className="flex items-center gap-2 text-lg font-extrabold text-navy">
//               <FolderOpen size={21} className="text-[#00866a]" />
//               Keep ready
//             </h3>

//             <p className="mt-2 text-[16px] leading-6 text-slate-600">
//               Keep these documents handy to help doctors understand
//               your requirements and provide accurate quotes.
//             </p>

//             <ul className="mt-4 grid gap-3">
//               {DOCS.map((item) => (
//                 <li
//                   key={item}
//                   className="flex items-start gap-2.5 text-sm leading-6 text-slate-700  text-[16px] sm:text-[18px]"
//                 >
//                   <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#00866a]" />
//                   {item}
//                 </li>
//               ))}
//             </ul>

//             <Link
//               to="/request-quote"
//               className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#087b62] transition hover:text-[#002757]"
//             >
//               See everything you need
//               <ArrowRight size={16} />
//             </Link>
//           </div>
//         </div>

//         {/* RIGHT SIDE */}
//         <div className="grid min-w-0 gap-5">

//           {/* HOW IT WORKS + REQUEST A QUOTE */}
//           <div className="grid gap-5 md:grid-cols-[1.25fr_1fr]">

//             {/* HOW IT WORKS */}
//             <div className="rounded-2xl bg-white p-5 shadow-card sm:p-6">
//               <h3 className="text-lg font-extrabold text-navy">
//                 How it works
//               </h3>

//               <ol className="mt-4 grid gap-4">
//                 {STEPS.map(({ icon: Icon, title, text }, index) => (
//                   <li key={title} className="flex items-start gap-3">
//                     <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
//                       <Icon size={22} />

//                       <span className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-[#002757] text-[10px] font-bold text-white">
//                         {index + 1}
//                       </span>
//                     </span>

//                     <span>
//                       <span className="block font-bold leading-snug text-navy">
//                         {title}
//                       </span>

//                       <span className="block text-sm leading-6 text-slate-600">
//                         {text}
//                       </span>
//                     </span>
//                   </li>
//                 ))}
//               </ol>
//             </div>

//             {/* REQUEST A QUOTE CARD */}
//             <div className="relative flex flex-col overflow-hidden rounded-3xl bg-gradient-to-br from-[#002757] via-[#0b4a82] to-[#00866a] p-6 text-white shadow-soft">

//               {/* <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10" /> */}

//               {/* ICON BESIDE HEADING */}
//               <div className="relative flex items-center gap-3">
//                 <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/15">
//                   <FileText size={24} />
//                 </span>

//                 {/* <h3 className="text-2xl font-extrabold leading-tight text-white sm:text-3xl">
//                   Request a Quote
//                 </h3> */}
//               </div>
//               <h3 className="text-2xl mt-4 font-extrabold leading-tight text-white sm:text-4xl">
//                   Request a Quote
//                 </h3>

//               {/* DESCRIPTION */}
//               <p className="relative mt-4 text-[18px] leading-6 text-white/85">
//                 Free to request. Compare quotes from many doctors in one place.
//               </p>

//               {/* BUTTON */}
//               <Link
//                 to="/request-quote"
//                 className="relative mt-5 inline-flex w-fit items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-bold text-[#002757] transition hover:bg-[#e8f7ef]"
//               >
//                 Request a Quote
//                 <ArrowRight size={18} />
//               </Link>
//             </div>
//           </div>

//           {/* DISCLAIMER */}
//           <p className="text-xs font-semibold text-red-500">
//             *Quotes are given by each doctor and may vary by hospital and city.
//             Final cost is confirmed after consultation.
//           </p>

//           {/* POPULAR QUOTE REQUESTS */}
//           <div>
//             <p className="mb-2 text-sm font-bold text-navy">
//               Popular quote requests
//             </p>

//             <div className="flex flex-wrap gap-2">
//               {POPULAR.map((item) => (
//                 <button
//                   key={item}
//                   onClick={() => openQuote({ treatment: item })}
//                   className="rounded-full border border-brand-200 bg-white px-3.5 py-1.5 text-sm font-semibold text-brand-800 transition hover:border-brand-600 hover:bg-brand-50"
//                 >
//                   {item}
//                 </button>
//               ))}
//             </div>
//           </div>

//           {/* EMAIL US */}
// <div className="flex flex-col gap-4 rounded-2xl bg-gradient-to-r from-[#dcefe9] to-[#e6f3f7] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
//   <div>
//     <p className="text-lg font-bold text-navy sm:text-xl">
//       Have questions about quotes or appointments?
//     </p>

//     <p className="text-lg font-extrabold text-brand-700 sm:text-xl">
//       Email our team.
//     </p>

//     <p className="mt-1 text-sm font-semibold text-slate-600">
//       {site.email}
//     </p>
//   </div>

//   <a
//     href={`mailto:${site.email}`}
//     className="btn bg-[#ffd25f] text-[#002757] shadow hover:bg-[#f5c542]"
//   >
//     <Mail size={20} />
//     Email Us
//     <ArrowRight size={18} />
//   </a>
// </div>
//         </div>
//       </div>
//     </section>
//   );
// }


