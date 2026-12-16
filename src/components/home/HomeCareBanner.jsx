import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, HeartPulse, MapPin, ShieldCheck } from "lucide-react";
import careImg from "../../assets/why/care-banner.jpg";

/*
  Colors taken from the reference image
  navy  #0a1f5c   green #079a4c   button #04a150   badge bg #e0faef   icon bg #e3f7ec   text #596271

  Layout
   - below 1280px (mobile, tablet, small laptop): text, photo, feature strip stacked
   - 1280px and above (windows): text on the left, photo on the right, feature strip floating at the bottom
*/
const features = [
  { icon: MapPin, label: "Find Nearby Doctors" },
  { icon: ShieldCheck, label: "Verified & Trusted Doctors" },
  { icon: CalendarDays, label: "Book Appointments Easily" },
];

export default function HomeCareBanner() {
  return (
    <section className="container-x py-12 sm:py-14 xl:py-16">
      <div className="relative isolate flex flex-col overflow-hidden rounded-[28px] border border-slate-100 bg-gradient-to-br from-[#fafdfd] via-[#f5fafa] to-[#eef8f3] shadow-[0_24px_60px_-30px_rgba(10,31,92,.22)] sm:rounded-[36px] xl:block xl:min-h-[590px] 2xl:min-h-[640px]">
        {/* photo: windows = right side, below 1280px = under the text */}
        <div className="relative order-2 xl:absolute xl:inset-y-0 xl:right-0 xl:w-[66%]">
          <img
            src={careImg}
            alt="Doctor smiling with a patient"
            className="h-auto w-full object-cover xl:h-full xl:[object-position:35%_25%]"
          />
          {/* small fade into the banner colour (kept narrow so the doctor stays visible) */}
          <div className="absolute inset-x-0 top-0 h-1/4 bg-gradient-to-b from-[#f5fafa] to-transparent xl:hidden" />
          <div className="absolute inset-y-0 left-0 hidden w-[18%] bg-gradient-to-r from-[#f5fafa] to-transparent xl:block" />
        </div>

        {/* text */}
        <div className="relative z-10 px-5 pb-2 pt-8 sm:px-10 sm:pt-10 xl:max-w-[54%] xl:pb-40 xl:pl-16 xl:pr-0 xl:pt-14 2xl:pb-44 2xl:pl-20 2xl:pt-16">
          <span className="inline-flex items-center gap-2.5 rounded-full bg-[#e0faef] px-4 py-2 text-sm font-bold text-[#148f4c] xl:px-5 xl:py-2.5 xl:text-base 2xl:text-lg">
            <HeartPulse size={22} /> Your Health, Our Priority
          </span>

          <h2 style={{ lineHeight: 1.25 }} className="mt-5 text-[2rem] font-extrabold tracking-tight text-[#0a1f5c] sm:text-4xl lg:text-[2.6rem] xl:mt-6 xl:text-[3rem] 2xl:text-[3.5rem]">
            <span className="sm:block sm:whitespace-nowrap">Choose the Best Care</span>
            <span className="block sm:whitespace-nowrap">
              for{" "}
              <span className="relative inline-block text-[#079a4c]">
                Your Health
                <svg viewBox="0 0 200 8" preserveAspectRatio="none" aria-hidden="true" className="absolute -bottom-2 left-0 h-2.5 w-full">
                  <path d="M2 5 C 50 1, 130 1, 198 4" fill="none" stroke="#0a1f5c" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </span>
            </span>
          </h2>

          <p className="mt-5 max-w-md text-base leading-7 text-[#596271] sm:text-lg sm:leading-8 xl:mt-6 xl:max-w-lg xl:text-xl xl:leading-8 2xl:text-[1.35rem] 2xl:leading-9">
            Book an appointment with trusted doctors near you in just a few clicks.
          </p>

          <Link
            to="/appointment"
            className="mt-6 inline-flex items-center gap-3 rounded-full bg-[#04a150] px-7 py-3.5 text-base font-bold text-white shadow-[0_12px_26px_-10px_rgba(4,161,80,.75)] transition hover:bg-[#038f47] xl:mt-8 xl:gap-4 xl:px-9 xl:py-4 xl:text-lg 2xl:text-xl"
          >
            <CalendarDays size={24} /> Take an Appointment <ArrowRight size={22} />
          </Link>
        </div>

        {/* white feature strip */}
        <div className="relative z-20 order-3 px-3 pb-4 pt-5 sm:px-6 sm:pb-6 xl:absolute xl:inset-x-8 xl:bottom-7 xl:p-0 2xl:inset-x-10 2xl:bottom-9">
          <div className="grid gap-1 rounded-[24px] bg-white px-4 py-2 shadow-[0_14px_40px_-16px_rgba(10,31,92,.25)] ring-1 ring-slate-100 sm:grid-cols-3 sm:gap-0 sm:px-2 sm:py-3 xl:rounded-full xl:py-4 2xl:py-5">
            {features.map(({ icon: Icon, label }, i) => (
              <div
                key={label}
                className={`flex items-center gap-3 px-3 py-2 sm:justify-center sm:px-4 xl:gap-4 xl:py-0 ${i > 0 ? "sm:border-l sm:border-[#e5e9ee]" : ""}`}
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#e3f7ec] text-[#098f46] xl:h-14 xl:w-14 2xl:h-16 2xl:w-16">
                  <Icon size={22} className="xl:h-7 xl:w-7 2xl:h-8 2xl:w-8" />
                </span>
                <span className="text-[15px] font-bold leading-5 text-[#0a1f5c] sm:text-base xl:text-xl 2xl:text-[1.4rem]">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}








// import { Link } from "react-router-dom";
// import { ArrowRight, CalendarDays, HeartPulse, MapPin, ShieldCheck } from "lucide-react";
// import careImg from "../../assets/why/care-banner.jpg";

// /*
//   Colors taken from the reference image
//   navy  #0a1f5c   green #079a4c   button #04a150   badge bg #e0faef   icon bg #e3f7ec   text #596271

//   Layout
//    - below 1280px (mobile, tablet, small laptop): text, photo, feature strip stacked
//    - 1280px and above (windows): text on the left, photo on the right, feature strip floating at the bottom
// */
// const features = [
//   { icon: MapPin, label: "Find Nearby Doctors" },
//   { icon: ShieldCheck, label: "Verified & Trusted Doctors" },
//   { icon: CalendarDays, label: "Book Appointments Easily" },
// ];

// export default function HomeCareBanner() {
//   return (
//     <section className="container-x py-12 sm:py-14 xl:py-16">
//       <div className="relative isolate flex flex-col overflow-hidden rounded-[28px] border border-slate-100 bg-gradient-to-br from-[#fafdfd] via-[#f5fafa] to-[#eef8f3] shadow-[0_24px_60px_-30px_rgba(10,31,92,.22)] sm:rounded-[36px] xl:block xl:min-h-[560px] 2xl:min-h-[600px]">
//         {/* photo: windows = right side, below 1280px = under the text */}
//         <div className="relative order-2 xl:absolute xl:inset-y-0 xl:right-0 xl:w-[66%]">
//           <img
//             src={careImg}
//             alt="Doctor smiling with a patient"
//             className="h-auto w-full object-cover xl:h-full xl:[object-position:35%_25%]"
//           />
//           {/* small fade into the banner colour (kept narrow so the doctor stays visible) */}
//           <div className="absolute inset-x-0 top-0 h-1/4 bg-gradient-to-b from-[#f5fafa] to-transparent xl:hidden" />
//           <div className="absolute inset-y-0 left-0 hidden w-[18%] bg-gradient-to-r from-[#f5fafa] to-transparent xl:block" />
//         </div>

//         {/* text */}
//         <div className="relative z-10 px-5 pb-2 pt-8 sm:px-10 sm:pt-10 xl:max-w-[54%] xl:pb-36 xl:pl-16 xl:pr-0 xl:pt-14 2xl:pb-40 2xl:pl-20 2xl:pt-16">
//           <span className="inline-flex items-center gap-2.5 rounded-full bg-[#e0faef] px-4 py-2 text-sm font-bold text-[#148f4c] xl:px-5 xl:py-2.5 xl:text-base 2xl:text-lg">
//             <HeartPulse size={22} /> Your Health, Our Priority
//           </span>

//           <h2 className="mt-5 text-[2rem] font-extrabold leading-[1.15] tracking-tight text-[#0a1f5c] sm:text-4xl lg:text-[2.6rem] xl:mt-6 xl:text-[3rem] 2xl:text-[3.5rem]">
//             <span className="sm:block sm:whitespace-nowrap">Choose the Best Care</span>
//             <span className="block sm:whitespace-nowrap">
//               for{" "}
//               <span className="relative inline-block text-[#079a4c]">
//                 Your Health
//                 <svg viewBox="0 0 200 8" preserveAspectRatio="none" aria-hidden="true" className="absolute -bottom-2 left-0 h-2.5 w-full">
//                   <path d="M2 5 C 50 1, 130 1, 198 4" fill="none" stroke="#0a1f5c" strokeWidth="2" strokeLinecap="round" />
//                 </svg>
//               </span>
//             </span>
//           </h2>

//           <p className="mt-5 max-w-md text-base leading-7 text-[#596271] sm:text-lg sm:leading-8 xl:mt-6 xl:max-w-lg xl:text-xl xl:leading-8 2xl:text-[1.35rem] 2xl:leading-9">
//             Book an appointment with trusted doctors near you in just a few clicks.
//           </p>

//           <Link
//             to="/appointment"
//             className="mt-6 inline-flex items-center gap-3 rounded-full bg-[#04a150] px-7 py-3.5 text-base font-bold text-white shadow-[0_12px_26px_-10px_rgba(4,161,80,.75)] transition hover:bg-[#038f47] xl:mt-8 xl:gap-4 xl:px-9 xl:py-4 xl:text-lg 2xl:text-xl"
//           >
//             <CalendarDays size={24} /> Take an Appointment <ArrowRight size={22} />
//           </Link>
//         </div>

//         {/* white feature strip */}
//         <div className="relative z-20 order-3 px-3 pb-4 pt-5 sm:px-6 sm:pb-6 xl:absolute xl:inset-x-8 xl:bottom-6 xl:p-0 2xl:inset-x-10 2xl:bottom-8">
//           <div className="grid gap-1 rounded-[24px] bg-white px-4 py-2 shadow-[0_14px_40px_-16px_rgba(10,31,92,.25)] ring-1 ring-slate-100 sm:grid-cols-3 sm:gap-0 sm:px-2 sm:py-3 xl:rounded-full xl:py-3 2xl:py-3.5">
//             {features.map(({ icon: Icon, label }, i) => (
//               <div
//                 key={label}
//                 className={`flex items-center gap-3 px-3 py-2 sm:justify-center sm:px-4 xl:gap-4 xl:py-0 ${i > 0 ? "sm:border-l sm:border-[#e5e9ee]" : ""}`}
//               >
//                 <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#e3f7ec] text-[#098f46] xl:h-12 xl:w-12 2xl:h-14 2xl:w-14">
//                   <Icon size={22} className="xl:h-6 xl:w-6 2xl:h-7 2xl:w-7" />
//                 </span>
//                 <span className="text-[15px] font-bold leading-5 text-[#0a1f5c] sm:text-base xl:text-[1.05rem] 2xl:text-xl">{label}</span>
//               </div>
//             ))}
//           </div>
//         </div>
//       </div>
//     </section>
//   );
// }