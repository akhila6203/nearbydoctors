import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, Laptop, Layers, MapPin, Plus, Users } from "lucide-react";
import patientImg from "../../assets/why/patient.jpg";
import doctorImg from "../../assets/why/doctor.jpg";

// fades the top of a photo into the card colour, so no hard edge shows behind the title
const FADE = "linear-gradient(to bottom, transparent 0%, #000 32%)";

// grid positions: mobile = 1 column, tablet (sm) = 2 blocks side by side, desktop (lg) = 4 columns
const cards = [
  {
    id: "patient",
    text: "Patient-focused healthcare discovery",
    variant: "photo",
    img: patientImg,
    alt: "Smiling woman looking up",
    bg: "bg-[#d0f0ef]",
    place: "sm:col-start-1 sm:row-start-1 sm:row-span-6 lg:col-start-1 lg:row-start-1 lg:row-span-6",
  },
  {
    id: "easy",
    text: "Easy-to-use platform and navigation",
    variant: "stack",
    icon: Laptop,
    iconColor: "text-[#1d3fa8]",
    bg: "bg-[#e4e4fd]",
    place: "sm:col-start-2 sm:row-start-1 sm:row-span-3 lg:col-start-2 lg:row-start-1 lg:row-span-3",
  },
  {
    id: "appointment",
    text: "Convenient appointment requests",
    variant: "stack",
    icon: CalendarDays,
    iconColor: "text-white",
    bg: "bg-[#123877]",
    dark: true,
    place: "sm:col-start-2 sm:row-start-4 sm:row-span-3 lg:col-start-2 lg:row-start-4 lg:row-span-3",
  },
  {
    id: "profiles",
    text: "Doctor profiles with available professional information",
    variant: "photo",
    img: doctorImg,
    alt: "Smiling doctor with a stethoscope",
    bg: "bg-gradient-to-b from-[#fde4ea] to-[#f9d6dc]",
    place: "sm:col-start-1 sm:row-start-7 sm:row-span-6 lg:col-start-3 lg:row-start-1 lg:row-span-6",
  },
  {
    id: "location",
    text: "Location-based doctor discovery",
    variant: "row",
    icon: MapPin,
    iconColor: "text-[#12a05a]",
    bg: "bg-[#def6e6]",
    place: "sm:col-start-2 sm:row-start-7 sm:row-span-2 lg:col-start-4 lg:row-start-1 lg:row-span-2",
  },
  {
    id: "specialties",
    text: "Access to multiple medical specialties",
    variant: "row",
    icon: Layers,
    iconColor: "text-[#f08a24]",
    bg: "bg-[#fef1d6]",
    place: "sm:col-start-2 sm:row-start-9 sm:row-span-2 lg:col-start-4 lg:row-start-3 lg:row-span-2",
  },
  {
    id: "network",
    text: "A growing network of healthcare professionals",
    variant: "row",
    icon: Users,
    iconColor: "text-[#1d5fd6]",
    bg: "bg-gradient-to-r from-[#e3efff] to-[#d5eaff]",
    place: "sm:col-start-2 sm:row-start-11 sm:row-span-2 lg:col-start-4 lg:row-start-5 lg:row-span-2",
  },
];

const heights = {
  photo: "h-[360px] sm:h-auto",
  stack: "min-h-[170px] sm:min-h-0",
  row: "min-h-[104px] sm:min-h-0",
};

function PlusDot({ dark }) {
  return (
    <span
      aria-hidden="true"
      className={`absolute bottom-4 right-4 z-20 grid h-8 w-8 place-items-center rounded-full shadow-sm ${
        dark ? "bg-white text-[#123877]" : "bg-white/90 text-navy"
      }`}
    >
      <Plus size={16} strokeWidth={2.75} />
    </span>
  );
}

function WhyCard({ card }) {
  const { text, variant, img, alt, icon: Icon, iconColor, bg, dark, place } = card;
  const base = `relative overflow-hidden rounded-3xl p-5 shadow-[0_12px_30px_-14px_rgba(15,40,90,0.35)] sm:p-6 ${bg} ${place} ${heights[variant]}`;
  const title = dark ? "text-white" : "text-navy";

  if (variant === "photo") {
    return (
      <li className={base}>
        <h3 className="relative z-10 max-w-[88%] text-[22px] font-extrabold leading-tight text-navy sm:text-2xl lg:text-[21px] xl:text-[28px]">
          {text}
        </h3>
        <img
          src={img}
          alt={alt}
          loading="lazy"
          decoding="async"
          style={{ WebkitMaskImage: FADE, maskImage: FADE }}
          className="absolute bottom-0 left-1/2 h-[60%] w-auto max-w-none -translate-x-1/2 select-none"
        />
        <PlusDot />
      </li>
    );
  }

  if (variant === "stack") {
    return (
      <li className={`${base} flex flex-col justify-between`}>
        <Icon size={40} strokeWidth={1.75} className={iconColor} aria-hidden="true" />
        <h3 className={`max-w-[80%] text-xl font-bold leading-snug xl:text-2xl ${title}`}>{text}</h3>
        <PlusDot dark={dark} />
      </li>
    );
  }

  return (
    <li className={`${base} flex items-center gap-4 pr-14 sm:gap-5`}>
      <Icon size={40} strokeWidth={1.75} className={`shrink-0 ${iconColor}`} aria-hidden="true" />
      <h3 className={`text-lg font-bold leading-snug xl:text-xl ${title}`}>{text}</h3>
      <PlusDot />
    </li>
  );
}

export default function HomeWhyChoose() {
  return (
    <section className="container-x py-12 sm:py-14 lg:py-16">
      <div className="w-full text-center">
        <p className="eyebrow text-sm sm:text-base">Why Choose NearDoctor?</p>

        <h2 className="section-title mt-2 lg:text-[40px]">
          Made for Patients, Built Around Simplicity
        </h2>

        <p className="mt-3 w-full text-[15px] leading-7 text-slate-600">
          Discover healthcare professionals with convenient access to
          doctor profiles, medical specialties and location-based search.
        </p>
      </div>

      <ul className="mt-9 grid gap-4 sm:grid-cols-2 sm:grid-rows-[repeat(12,56px)] lg:grid-cols-[1.1fr_1fr_1.05fr_1.45fr] lg:grid-rows-[repeat(6,56px)]">
        {cards.map((card) => (
          <WhyCard key={card.id} card={card} />
        ))}
      </ul>

      <div className="mt-8 flex justify-center">
        <Link to="/doctors" className="btn-primary">
          Find a Doctor <ArrowRight size={18} />
        </Link>
      </div>
    </section>
  );
}






// import { Link } from "react-router-dom";
// import { ArrowRight, Check } from "lucide-react";

// const why = [
//   "Patient-focused healthcare discovery",
//   "Easy-to-use platform and navigation",
//   "Doctor profiles with available professional information",
//   "Location-based doctor discovery",
//   "Convenient appointment requests",
//   "Access to multiple medical specialties",
//   "A growing network of healthcare professionals",
// ];

// export default function HomeWhyChoose() {
//   return (
//     <section className="container-x py-12 sm:py-14 lg:py-16">
//       <div className="mx-auto max-w-2xl text-center">
//         <p className="eyebrow">Why Choose NearDoctor?</p>

//         <h2 className="section-title mt-2">
//           Made for Patients, Built Around Simplicity
//         </h2>

//         <p className="mt-3 leading-7 text-slate-600">
//           Discover healthcare professionals with convenient access to
//           doctor profiles, medical specialties and location-based search.
//         </p>
//       </div>

//       <ul className="mt-9 flex flex-wrap justify-center gap-4">
//         {why.map((item) => (
//           <li
//             key={item}
//             className="flex w-full items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-card sm:w-[calc(50%-0.5rem)] lg:w-[calc(25%-0.75rem)]"
//           >
//             <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-700 text-white">
//               <Check size={18} strokeWidth={3} />
//             </span>

//             <span className="font-semibold leading-snug text-navy">
//               {item}
//             </span>
//           </li>
//         ))}
//       </ul>

//       <div className="mt-8 flex justify-center">
//         <Link to="/doctors" className="btn-primary">
//           Find a Doctor <ArrowRight size={18} />
//         </Link>
//       </div>
//     </section>
//   );
// }
