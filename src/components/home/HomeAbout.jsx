import { Link } from "react-router-dom";
import { ArrowRight, HeartHandshake } from "lucide-react";
import introImg from "../../assets/about-intro.jpg";

/**
 * HOME PAGE: About section (photo + short story). Text is from NearDoctor_About_Us_Content.docx.
 * No points list here on purpose: your "Choose the best care" section already has the points.
 * Change the photo in IMAGE below.
 */
const IMAGE = introImg;
const VALUES = ["Patient First", "Transparency", "Accessibility", "Trust", "Innovation"];

export default function HomeAbout() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-white via-[#f3faf7] to-white py-14 sm:py-16 lg:py-20">
      {/* soft background glow */}
      <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-brand-200/40 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-sky-200/40 blur-3xl" aria-hidden="true" />

      <div className="container-x relative grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
        {/* LEFT: photo with floating card */}
        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div className="absolute -bottom-4 -left-4 h-full w-full rounded-[32px]" aria-hidden="true" />
          <img
            src={IMAGE}
            alt="Doctor ready to help patients"
            loading="lazy"
            className="relative h-[340px] w-full rounded-[32px] border-[8px] border-white bg-brand-100 object-cover object-top shadow-soft sm:h-[440px] lg:h-[500px]"
          />

          {/* floating card (text from "Our Core Values: Patient First") */}
          <div className="absolute -bottom-6 right-3 flex max-w-[280px] items-start gap-3 rounded-2xl border border-white/70 bg-white/95 p-4 shadow-soft backdrop-blur sm:right-6">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-700 text-white">
              <HeartHandshake size={22} />
            </span>
            <span>
              <span className="block font-extrabold text-navy">Patient First</span>
              <span className="block text-sm leading-5 text-slate-600">Putting patient needs at the centre of our platform.</span>
            </span>
          </div>
        </div>

        {/* RIGHT: story */}
        <div className="pt-6 lg:pt-0">
          <p className="eyebrow">About NearDoctor</p>
          <h2 className="mt-2 text-3xl font-extrabold leading-tight text-navy sm:text-4xl lg:text-[42px]">
            Bringing Patients and <span className="text-brand-700">Doctors Closer</span>
          </h2>
          <p className="mt-5 leading-8 text-slate-600">
            At NearDoctor, we believe finding the right doctor should be simple, convenient, and stress-free. Our platform helps patients discover doctors and healthcare specialists, explore professional profiles, compare available information, and request appointments with ease.
          </p>
          <p className="mt-3 leading-8 text-slate-600">
            We are committed to making healthcare discovery more accessible through technology, transparency, and a patient-first approach.
          </p>

          <div className="mt-6">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">Our Core Values</p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {VALUES.map((item) => (
                <span key={item} className="rounded-full border border-brand-200 bg-white px-4 py-1.5 text-sm font-semibold text-brand-800 shadow-sm">
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/about" className="btn-primary">
              Know more about us <ArrowRight size={18} />
            </Link>
            <Link to="/doctors" className="btn-outline">Find a Doctor</Link>
          </div>
        </div>
      </div>
    </section>
  );
}











// import { Link } from "react-router-dom";
// import { ArrowRight, Check, HeartHandshake } from "lucide-react";

// /** HOME PAGE: short "About" section. Text is from NearDoctor_About_Us_Content.docx. Full story is on /about. */
// const WHY = [
//   "Patient-focused healthcare discovery",
//   "Easy-to-use platform and navigation",
//   "Doctor profiles with available professional information",
//   "Location-based doctor discovery",
//   "Convenient appointment requests",
//   "Access to multiple medical specialties",
//   "A growing network of healthcare professionals",
// ];

// export default function HomeAbout() {
//   return (
//     <section className="container-x py-12 sm:py-14">
//       <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-12">
//         {/* left: story */}
//         <div>
//           <p className="eyebrow inline-flex items-center gap-2">
//             <HeartHandshake size={16} /> About NearDoctor
//           </p>
//           <h2 className="section-title mt-2">
//             Bringing Patients and <span className="text-brand-700">Doctors Closer</span>
//           </h2>
//           <p className="mt-4 leading-8 text-slate-600">
//             At NearDoctor, we believe finding the right doctor should be simple, convenient, and stress-free. Our platform helps patients discover doctors and healthcare specialists, explore professional profiles, compare available information, and request appointments with ease.
//           </p>
//           <p className="mt-3 leading-8 text-slate-600">
//             We are committed to making healthcare discovery more accessible through technology, transparency, and a patient-first approach.
//           </p>
//           <div className="mt-6 flex flex-col gap-3 sm:flex-row">
//             <Link to="/about" className="btn-primary">
//               Know more about us <ArrowRight size={18} />
//             </Link>
//             <Link to="/doctors" className="btn-outline">Find a Doctor</Link>
//           </div>
//         </div>

//         {/* right: why choose */}
//         <div className="rounded-3xl border border-brand-100 bg-gradient-to-br from-[#eaf7f2] to-[#e6f5fc] p-5 sm:p-7">
//           <h3 className="text-xl font-extrabold text-navy">Why Choose NearDoctor?</h3>
//           <ul className="mt-4 grid gap-2.5">
//             {WHY.map((item) => (
//               <li key={item} className="flex items-start gap-3 rounded-xl bg-white px-3.5 py-3 shadow-card">
//                 <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-700 text-white">
//                   <Check size={14} strokeWidth={3} />
//                 </span>
//                 <span className="font-semibold leading-snug text-navy">{item}</span>
//               </li>
//             ))}
//           </ul>
//         </div>
//       </div>
//     </section>
//   );
// }
