import { Link } from "react-router-dom";
import { ArrowRight, Check, FileUp, Play, ShieldCheck, Users } from "lucide-react";
import { medicalSpecialities } from "../../data/secondOpinion";
import photo from "../../assets/why/second-opinion.jpg";

/** HOME PAGE section: Second Opinion. "From" prices come from src/data/secondOpinion.js */

// soft fade on the photo edges so it melts into the card background
const FADE = "linear-gradient(to right, transparent 0%, #000 22%), linear-gradient(to bottom, #000 78%, transparent 100%)";

const iconProps = { width: 30, height: 30, viewBox: "0 0 24 24", fill: "none", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };

const HeartPulse = () => (
  <svg {...iconProps} stroke="#f43f5e">
    <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
    <path d="M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27" />
  </svg>
);
const Bone = () => (
  <svg {...iconProps} stroke="#1d8ff0">
    <path d="M17 10c.7-.7 1.69 0 2.5 0a2.5 2.5 0 1 0 0-5 .5.5 0 0 1-.5-.5 2.5 2.5 0 1 0-5 0c0 .81.7 1.8 0 2.5l-7 7c-.7.7-1.69 0-2.5 0a2.5 2.5 0 0 0 0 5c.28 0 .5.22.5.5a2.5 2.5 0 1 0 5 0c0-.81-.7-1.8 0-2.5Z" />
  </svg>
);
const Ribbon = () => (
  <svg {...iconProps} stroke="#a855f7">
    <path d="M12 2.5a4.2 4.2 0 0 0-4.2 4.2c0 3.4 3.4 5.6 4.2 8 .8-2.4 4.2-4.6 4.2-8A4.2 4.2 0 0 0 12 2.5Z" />
    <path d="m12 14.7-4.2 6.8M12 14.7l4.2 6.8" />
  </svg>
);
const Brain = () => (
  <svg {...iconProps} stroke="#27a4f2">
    <path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z" />
    <path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z" />
    <path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4" />
    <path d="M17.599 6.5a3 3 0 0 0 .399-1.375M6.003 5.125A3 3 0 0 0 6.401 6.5M3.477 10.896a4 4 0 0 1 .585-.396M19.938 10.5a4 4 0 0 1 .585.396M6 18a4 4 0 0 1-1.967-.516M19.967 17.484A4 4 0 0 1 18 18" />
  </svg>
);

// the 4 cards on the right (slug must exist in data/secondOpinion.js)
const FEATURED = [
  { slug: "cardiology", text: "Heart and circulation conditions.", icon: HeartPulse, tile: "bg-[#ffe9ee]" },
  { slug: "orthopaedics", text: "Bone, joint and spine problems.", icon: Bone, tile: "bg-[#e0efff]" },
  { slug: "oncology", text: "Cancer diagnosis, reports and treatment.", icon: Ribbon, tile: "bg-[#f1e6ff]" },
  { slug: "neurology", text: "Brain, spine and nerve conditions.", icon: Brain, tile: "bg-[#e2f2ff]" },
];

const STEPS = [
  { title: "Upload Your Reports", icon: <FileUp size={22} strokeWidth={2} />, tile: "bg-[#dff6e8] text-[#12a05a]" },
  { title: "Get Expert Review", icon: <Users size={22} strokeWidth={2} />, tile: "bg-[#dff6e8] text-[#12a05a]" },
  { title: "Receive a Clear Opinion", icon: <Check size={22} strokeWidth={3} />, tile: "bg-[#12a05a] text-white" },
];

export default function HomeSecondOpinion() {
  const services = FEATURED.map((f) => ({ ...f, item: medicalSpecialities.find((s) => s.slug === f.slug) })).filter((f) => f.item);

  return (
    <section className="container-x py-10 sm:py-12 lg:py-14">
      <div className="overflow-hidden rounded-[28px] border border-white bg-gradient-to-br from-[#f0faf6] via-[#f8fbfd] to-[#f3f3fd] shadow-[0_20px_50px_-24px_rgba(15,40,90,0.3)]">
        <div className="grid gap-8 p-5 sm:p-8 xl:grid-cols-[1.12fr_1fr] xl:gap-0 xl:p-10">
          {/* ================= LEFT ================= */}
          <div className="relative flex min-w-0 flex-col xl:pr-10">
            <p className="inline-flex w-fit items-center gap-2 rounded-full border border-[#12a05a] bg-white px-4 py-1.5 text-sm font-bold text-[#12a05a] sm:text-base">
              <ShieldCheck size={18} /> Second Opinion
            </p>

            <h2 className="relative z-10 mt-5 text-[28px] font-extrabold leading-[1.2] text-navy sm:text-4xl sm:leading-[1.2] md:max-w-[58%] xl:text-[42px] xl:leading-[1.2]">
              <span className="block">Not sure about your diagnosis or</span>
              <span className="-ml-2 mt-1.5 inline-block rounded-xl bg-[#d3f4e5] px-2 py-0.5 sm:mt-2">treatment plan?</span>
            </h2>

            <p className="relative z-10 mt-5 text-[15px] leading-7 text-slate-600 sm:text-base md:max-w-[55%] xl:text-[17px]">
              Get an independent expert opinion on your reports and treatment options, especially before surgery or a long treatment.
            </p>

            {/* photo: stacked on mobile, behind the text on the right from tablet up */}
            <img
              src={photo}
              alt="Patient and doctor reviewing a report on a tablet"
              loading="lazy"
              decoding="async"
              style={{ WebkitMaskImage: FADE, maskImage: FADE, WebkitMaskComposite: "source-in", maskComposite: "intersect" }}
              className="mx-auto mt-5 w-full max-w-[420px] select-none md:absolute md:right-0 md:top-0 md:mt-0 md:w-[46%] md:max-w-none xl:w-[52%]"
            />

            {/* steps */}
            <ol className="mt-6 grid gap-3 rounded-2xl bg-white p-3 shadow-[0_8px_24px_-16px_rgba(15,40,90,0.3)] sm:grid-cols-[1fr_auto_1fr_auto_1fr] sm:items-center sm:gap-2 sm:p-4 md:mt-8">
              {STEPS.map((step, i) => (
                <li key={step.title} className="contents">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl sm:h-12 sm:w-12 ${step.tile}`}>{step.icon}</span>
                    <span className="text-[15px] font-bold leading-tight text-navy sm:text-base">{step.title}</span>
                  </div>
                  {i < STEPS.length - 1 && <ArrowRight size={18} className="hidden text-slate-400 sm:block" aria-hidden="true" />}
                </li>
              ))}
            </ol>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row xl:mt-auto xl:pt-8">
              <Link
                to="/second-opinion"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0b9a5a] px-7 py-3.5 text-base font-bold text-white shadow-[0_10px_20px_-10px_rgba(11,154,90,0.7)] transition hover:bg-[#088049]"
              >
                Get a Second Opinion <ArrowRight size={18} />
              </Link>
              <Link
                to="/second-opinion/all"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#0b9a5a] bg-white/70 px-7 py-3.5 text-base font-bold text-navy transition hover:bg-white"
              >
                <span className="grid h-5 w-5 place-items-center rounded-full bg-[#0b9a5a] text-white">
                  <Play size={10} fill="currentColor" className="ml-px" />
                </span>
                How It Works
              </Link>
            </div>
          </div>

          {/* ================= RIGHT ================= */}
          <div className="min-w-0 border-t border-slate-200/70 pt-6 xl:border-l xl:border-t-0 xl:pl-10 xl:pt-0">
            <h3 className="text-2xl font-extrabold text-navy sm:text-[28px]">Choose a Specialty for Second Opinion</h3>
            <p className="mt-2 text-[15px] text-slate-600 sm:text-base">Get expert advice from leading specialists in key medical areas.</p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {services.map(({ slug, text, icon: Icon, tile, item }) => (
                <Link
                  key={slug}
                  to={`/second-opinion/${slug}`}
                  className="group flex gap-4 rounded-2xl bg-white p-4 shadow-[0_10px_28px_-16px_rgba(15,40,90,0.35)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-14px_rgba(15,40,90,0.4)] sm:flex-col sm:p-5 xl:flex-row xl:p-4"
                >
                  <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl sm:h-16 sm:w-16 ${tile}`}>
                    <Icon />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="text-lg font-bold text-navy">{item.name}</span>
                    <span className="mt-1 text-[15px] leading-6 text-slate-500">{text}</span>
                    <span className="mt-4 flex items-center justify-between gap-2">
                      {item.price > 0 ? (
                        <span className="font-bold text-[#0b9a5a]">From ₹{item.price.toLocaleString("en-IN")}</span>
                      ) : (
                        <span />
                      )}
                      <span className="grid h-9 w-9 place-items-center rounded-full bg-[#dff6e8] text-[#0b9a5a] transition group-hover:bg-[#0b9a5a] group-hover:text-white">
                        <ArrowRight size={18} strokeWidth={2.5} />
                      </span>
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}







// import { Link } from "react-router-dom";
// import { ArrowRight, Check, FileUp, Play, ShieldCheck, Users } from "lucide-react";
// import { medicalSpecialities } from "../../data/secondOpinion";
// import photo from "../../assets/why/second-opinion.jpg";

// /** HOME PAGE section: Second Opinion. "From" prices come from src/data/secondOpinion.js */

// // soft fade on the photo edges so it melts into the card background
// const FADE = "linear-gradient(to right, transparent 0%, #000 22%), linear-gradient(to bottom, #000 78%, transparent 100%)";

// const iconProps = { width: 30, height: 30, viewBox: "0 0 24 24", fill: "none", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };

// const HeartPulse = () => (
//   <svg {...iconProps} stroke="#f43f5e">
//     <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
//     <path d="M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27" />
//   </svg>
// );
// const Bone = () => (
//   <svg {...iconProps} stroke="#1d8ff0">
//     <path d="M17 10c.7-.7 1.69 0 2.5 0a2.5 2.5 0 1 0 0-5 .5.5 0 0 1-.5-.5 2.5 2.5 0 1 0-5 0c0 .81.7 1.8 0 2.5l-7 7c-.7.7-1.69 0-2.5 0a2.5 2.5 0 0 0 0 5c.28 0 .5.22.5.5a2.5 2.5 0 1 0 5 0c0-.81-.7-1.8 0-2.5Z" />
//   </svg>
// );
// const Ribbon = () => (
//   <svg {...iconProps} stroke="#a855f7">
//     <path d="M12 2.5a4.2 4.2 0 0 0-4.2 4.2c0 3.4 3.4 5.6 4.2 8 .8-2.4 4.2-4.6 4.2-8A4.2 4.2 0 0 0 12 2.5Z" />
//     <path d="m12 14.7-4.2 6.8M12 14.7l4.2 6.8" />
//   </svg>
// );
// const Brain = () => (
//   <svg {...iconProps} stroke="#27a4f2">
//     <path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z" />
//     <path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z" />
//     <path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4" />
//     <path d="M17.599 6.5a3 3 0 0 0 .399-1.375M6.003 5.125A3 3 0 0 0 6.401 6.5M3.477 10.896a4 4 0 0 1 .585-.396M19.938 10.5a4 4 0 0 1 .585.396M6 18a4 4 0 0 1-1.967-.516M19.967 17.484A4 4 0 0 1 18 18" />
//   </svg>
// );

// // the 4 cards on the right (slug must exist in data/secondOpinion.js)
// const FEATURED = [
//   { slug: "cardiology", text: "Heart and circulation conditions.", icon: HeartPulse, tile: "bg-[#ffe9ee]" },
//   { slug: "orthopaedics", text: "Bone, joint and spine problems.", icon: Bone, tile: "bg-[#e0efff]" },
//   { slug: "oncology", text: "Cancer diagnosis, reports and treatment.", icon: Ribbon, tile: "bg-[#f1e6ff]" },
//   { slug: "neurology", text: "Brain, spine and nerve conditions.", icon: Brain, tile: "bg-[#e2f2ff]" },
// ];

// const STEPS = [
//   { title: "Upload Your Reports", icon: <FileUp size={22} strokeWidth={2} />, tile: "bg-[#dff6e8] text-[#12a05a]" },
//   { title: "Get Expert Review", icon: <Users size={22} strokeWidth={2} />, tile: "bg-[#dff6e8] text-[#12a05a]" },
//   { title: "Receive a Clear Opinion", icon: <Check size={22} strokeWidth={3} />, tile: "bg-[#12a05a] text-white" },
// ];

// export default function HomeSecondOpinion() {
//   const services = FEATURED.map((f) => ({ ...f, item: medicalSpecialities.find((s) => s.slug === f.slug) })).filter((f) => f.item);

//   return (
//     <section className="container-x py-10 sm:py-12 lg:py-14">
//       <div className="overflow-hidden rounded-[28px] border border-white bg-gradient-to-br from-[#f0faf6] via-[#f8fbfd] to-[#f3f3fd] shadow-[0_20px_50px_-24px_rgba(15,40,90,0.3)]">
//         <div className="grid gap-8 p-5 sm:p-8 xl:grid-cols-[1.12fr_1fr] xl:gap-0 xl:p-10">
//           {/* ================= LEFT ================= */}
//           <div className="relative flex min-w-0 flex-col xl:pr-10">
//             <p className="inline-flex w-fit items-center gap-2 rounded-full border border-[#12a05a] bg-white px-4 py-1.5 text-sm font-bold text-[#12a05a] sm:text-base">
//               <ShieldCheck size={18} /> Second Opinion
//             </p>

//             <h2 className="relative z-10 mt-5 text-[28px] font-extrabold leading-[1.2] text-navy sm:text-4xl md:max-w-[58%] xl:text-[42px]">
//               <span className="block">Not sure about your diagnosis or</span>
//               <span className="-ml-2 mt-1.5 inline-block rounded-xl bg-[#d3f4e5] px-2 py-0.5 sm:mt-2">treatment plan?</span>
//             </h2>

//             <p className="relative z-10 mt-5 text-[15px] leading-7 text-slate-600 sm:text-base md:max-w-[55%] xl:text-[17px]">
//               Get an independent expert opinion on your reports and treatment options, especially before surgery or a long treatment.
//             </p>

//             {/* photo: stacked on mobile, behind the text on the right from tablet up */}
//             <img
//               src={photo}
//               alt="Patient and doctor reviewing a report on a tablet"
//               loading="lazy"
//               decoding="async"
//               style={{ WebkitMaskImage: FADE, maskImage: FADE, WebkitMaskComposite: "source-in", maskComposite: "intersect" }}
//               className="mx-auto mt-5 w-full max-w-[420px] select-none md:absolute md:right-0 md:top-0 md:mt-0 md:w-[46%] md:max-w-none xl:w-[52%]"
//             />

//             {/* steps */}
//             <ol className="mt-6 grid gap-3 rounded-2xl bg-white p-3 shadow-[0_8px_24px_-16px_rgba(15,40,90,0.3)] sm:grid-cols-[1fr_auto_1fr_auto_1fr] sm:items-center sm:gap-2 sm:p-4 md:mt-8">
//               {STEPS.map((step, i) => (
//                 <li key={step.title} className="contents">
//                   <div className="flex min-w-0 items-center gap-3">
//                     <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl sm:h-12 sm:w-12 ${step.tile}`}>{step.icon}</span>
//                     <span className="text-[15px] font-bold leading-tight text-navy sm:text-base">{step.title}</span>
//                   </div>
//                   {i < STEPS.length - 1 && <ArrowRight size={18} className="hidden text-slate-400 sm:block" aria-hidden="true" />}
//                 </li>
//               ))}
//             </ol>

//             <div className="mt-6 flex flex-col gap-3 sm:flex-row xl:mt-auto xl:pt-8">
//               <Link
//                 to="/second-opinion"
//                 className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0b9a5a] px-7 py-3.5 text-base font-bold text-white shadow-[0_10px_20px_-10px_rgba(11,154,90,0.7)] transition hover:bg-[#088049]"
//               >
//                 Get a Second Opinion <ArrowRight size={18} />
//               </Link>
//               <Link
//                 to="/second-opinion/all"
//                 className="inline-flex items-center justify-center gap-2 rounded-full border border-[#0b9a5a] bg-white/70 px-7 py-3.5 text-base font-bold text-navy transition hover:bg-white"
//               >
//                 <span className="grid h-5 w-5 place-items-center rounded-full bg-[#0b9a5a] text-white">
//                   <Play size={10} fill="currentColor" className="ml-px" />
//                 </span>
//                 How It Works
//               </Link>
//             </div>
//           </div>

//           {/* ================= RIGHT ================= */}
//           <div className="min-w-0 border-t border-slate-200/70 pt-6 xl:border-l xl:border-t-0 xl:pl-10 xl:pt-0">
//             <h3 className="text-2xl font-extrabold text-navy sm:text-[28px]">Choose a Specialty for Second Opinion</h3>
//             <p className="mt-2 text-[15px] text-slate-600 sm:text-base">Get expert advice from leading specialists in key medical areas.</p>

//             <div className="mt-6 grid gap-4 sm:grid-cols-2">
//               {services.map(({ slug, text, icon: Icon, tile, item }) => (
//                 <Link
//                   key={slug}
//                   to={`/second-opinion/${slug}`}
//                   className="group flex gap-4 rounded-2xl bg-white p-4 shadow-[0_10px_28px_-16px_rgba(15,40,90,0.35)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-14px_rgba(15,40,90,0.4)] sm:flex-col sm:p-5 xl:flex-row xl:p-4"
//                 >
//                   <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl sm:h-16 sm:w-16 ${tile}`}>
//                     <Icon />
//                   </span>
//                   <span className="flex min-w-0 flex-1 flex-col">
//                     <span className="text-lg font-bold text-navy">{item.name}</span>
//                     <span className="mt-1 text-[15px] leading-6 text-slate-500">{text}</span>
//                     <span className="mt-4 flex items-center justify-between gap-2">
//                       {item.price > 0 ? (
//                         <span className="font-bold text-[#0b9a5a]">From ₹{item.price.toLocaleString("en-IN")}</span>
//                       ) : (
//                         <span />
//                       )}
//                       <span className="grid h-9 w-9 place-items-center rounded-full bg-[#dff6e8] text-[#0b9a5a] transition group-hover:bg-[#0b9a5a] group-hover:text-white">
//                         <ArrowRight size={18} strokeWidth={2.5} />
//                       </span>
//                     </span>
//                   </span>
//                 </Link>
//               ))}
//             </div>
//           </div>
//         </div>
//       </div>
//     </section>
//   );
// }










// import { Link } from "react-router-dom";
// import { ArrowRight, FileUp, ShieldCheck, Stethoscope, FileText } from "lucide-react";
// import { medicalSpecialities } from "../../data/secondOpinion";

// /** HOME PAGE section: Second Opinion. Services + "from" prices come from src/data/secondOpinion.js */
// const FEATURED = ["cardiology", "orthopaedics", "oncology", "neurology"];

// const HOW = [
//   { icon: FileUp, title: "Share your reports", text: "Upload scans, reports and prescriptions." },
//   { icon: Stethoscope, title: "Specialist reviews", text: "A specialist studies your case independently." },
//   { icon: FileText, title: "Get a clear opinion", text: "Understand your options before you decide." },
// ];

// export default function HomeSecondOpinion() {
//   const services = FEATURED.map((slug) => medicalSpecialities.find((item) => item.slug === slug)).filter(Boolean);

//   return (
//     <section className="container-x py-12 sm:py-14">
//       <div className="overflow-hidden rounded-[28px] border border-brand-100 bg-gradient-to-br from-[#eaf7f2] via-white to-[#e6f5fc]">
//         <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:p-12">
//           {/* left: message */}
//           <div className="flex flex-col justify-center">
//             <p className="inline-flex w-fit items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-brand-700 shadow-sm">
//               <ShieldCheck size={15} /> Second opinion
//             </p>
//             <h2 className="mt-4 text-2xl font-extrabold leading-tight text-navy sm:text-3xl lg:text-4xl">
//               Not sure about your diagnosis or treatment plan?
//             </h2>
//             <p className="mt-3 max-w-xl leading-7 text-slate-600">
//               A second opinion helps you decide with confidence. Share your reports and let an independent specialist review your case, especially before surgery or a long treatment.
//             </p>

//             <ul className="mt-6 grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
//               {HOW.map(({ icon: Icon, title, text }, index) => (
//                 <li key={title} className="flex items-start gap-3 rounded-2xl bg-white/80 p-3 shadow-sm sm:flex-col lg:flex-row xl:flex-col">
//                   <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
//                     <Icon size={20} />
//                     <span className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-[#002757] text-[10px] font-bold text-white">{index + 1}</span>
//                   </span>
//                   <span>
//                     <span className="block font-bold leading-snug text-navy">{title}</span>
//                     <span className="block text-sm text-slate-600">{text}</span>
//                   </span>
//                 </li>
//               ))}
//             </ul>

//             <div className="mt-7 flex flex-col gap-3 sm:flex-row">
//               <Link to="/second-opinion" className="btn-primary">Get a second opinion <ArrowRight size={18} /></Link>
//               <Link to="/second-opinion/all" className="btn-outline">View all services</Link>
//             </div>
//           </div>

//           {/* right: popular services */}
//           <div>
//             <p className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-500">Popular opinions</p>
//             <div className="grid gap-3 sm:grid-cols-2">
//               {services.map((item) => (
//                 <Link
//                   key={item.slug}
//                   to={`/second-opinion/${item.slug}`}
//                   className="group flex flex-col rounded-2xl border border-slate-100 bg-white p-4 shadow-card transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-soft"
//                 >
//                   <h3 className="text-lg font-bold text-navy">{item.name}</h3>
//                   <p className="mt-1 line-clamp-2 flex-1 text-sm leading-6 text-slate-600">{item.text}</p>
//                   <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-sm">
//                     {item.price > 0 ? <span className="font-semibold text-brand-800">From ₹{item.price.toLocaleString("en-IN")}</span> : <span />}
//                     <span className="inline-flex items-center gap-1 font-bold text-brand-700 group-hover:gap-2">Know more <ArrowRight size={15} /></span>
//                   </div>
//                 </Link>
//               ))}
//             </div>
//           </div>
//         </div>
//       </div>
//     </section>
//   );
// }
