import { useEffect } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight, Building2, CalendarCheck, Check, Eye, HeartHandshake, Info, Cpu, MessageSquareText,
  Search, ShieldCheck, Stethoscope, Target, UserRound, Users,
} from "lucide-react";
import PageBanner from "../components/PageBanner";
import { useAuth } from "../context/AuthContext";

import introImg from "../assets/about-intro.jpg";
import whoImg from "../assets/about-who-we-are.jpg";
import commitmentImg from "../assets/about-commitment.jpg";

/* ABOUT PAGE. All text is from NearDoctor_About_Us_Content.docx. Edit the arrays to change wording. */

const SEO = {
  title: "About Us – NearDoctor | Find Doctors & Book Appointments",
  description:
    "Learn about NearDoctor, an online healthcare discovery platform connecting patients with doctors, specialists, hospitals, and clinics.",
};

const IMAGES = {
  intro: introImg,
  who: whoImg,
  commitment: commitmentImg,
};

/** Photo with a soft brand-colour frame behind it */
const Photo = ({ src, alt, className = "" }) => (
  <div className={`relative ${className}`}>
    <div className="absolute -bottom-3 -right-3 h-full w-full rounded-[28px] " aria-hidden="true" />
    <img src={src} alt={alt} loading="lazy" className="relative h-[280px] w-full rounded-[28px] bg-brand-100 object-cover object-top shadow-card sm:h-[380px] lg:h-[420px]" />
  </div>
);

const offers = [
  { icon: Search, title: "Find Doctors Easily", text: "Discover doctors based on medical speciality, location, experience, and other preferences." },
  { icon: Stethoscope, title: "Explore Medical Specialties", text: "Find healthcare professionals across a wide range of medical specialties and treatment areas." },
  { icon: CalendarCheck, title: "Appointment Discovery and Booking", text: "Explore available appointment slots and conveniently submit appointment requests." },
  { icon: Building2, title: "Hospital and Clinic Discovery", text: "Explore hospitals, clinics, healthcare facilities, and their associated doctors." },
  { icon: MessageSquareText, title: "Second Medical Opinion", text: "Where available, connect with appropriate specialists to explore an additional medical opinion about a diagnosis or proposed treatment." },
];

const why = [
  "Patient-focused healthcare discovery",
  "Easy-to-use platform and navigation",
  "Doctor profiles with available professional information",
  "Location-based doctor discovery",
  "Convenient appointment requests",
  "Access to multiple medical specialties",
  "A growing network of healthcare professionals",
];

const values = [
  { icon: HeartHandshake, title: "Patient First", text: "Putting patient needs at the centre of our platform." },
  { icon: Eye, title: "Transparency", text: "Making available healthcare information easier to understand." },
  { icon: Users, title: "Accessibility", text: "Simplifying the process of finding doctors and healthcare services." },
  { icon: ShieldCheck, title: "Trust", text: "Supporting informed healthcare decisions through clear information." },
  { icon: Cpu, title: "Innovation", text: "Using technology to improve the healthcare discovery experience." },
];

/** Small helper: tinted or white band with the standard page width */
const Band = ({ tint, children }) => (
  <section className={tint ? "bg-brand-50/70" : ""}>
    <div className="container-x py-12 sm:py-14">{children}</div>
  </section>
);

const Heading = ({ eyebrow, title, center }) => (
  <div className={center ? "mx-auto max-w-2xl text-center" : ""}>
    <p className="eyebrow">{eyebrow}</p>
    {title && <h2 className="section-title mt-2">{title}</h2>}
  </div>
);

export default function About() {
  const { openAuth } = useAuth();
  const joinAsDoctor = () => openAuth({ tab: "signup", role: "doctor" });

  // SEO title + description (restored when leaving the page)
  useEffect(() => {
    const oldTitle = document.title;
    let meta = document.querySelector('meta[name="description"]');
    const created = !meta;
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "description");
      document.head.appendChild(meta);
    }
    const oldDescription = meta.getAttribute("content");
    document.title = SEO.title;
    meta.setAttribute("content", SEO.description);
    return () => {
      document.title = oldTitle;
      if (created) meta.remove();
      else meta.setAttribute("content", oldDescription || "");
    };
  }, []);

  return (
    <>
      <PageBanner title="About NearDoctor" subtitle="Connecting Patients with the Right Healthcare Professionals" crumbs={[{ label: "About Us" }]} />

      {/* About Us: text left, image right */}
      <Band>
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-14">
          <div>
            <p className="eyebrow">About Us</p>
            <h1 className="mt-2 text-3xl font-extrabold leading-tight text-navy sm:text-4xl">
              Bringing Patients and <span className="text-brand-700">Doctors Closer</span>
            </h1>
            <p className="mt-5 leading-8 text-slate-600">
              At NearDoctor, we believe finding the right doctor should be simple, convenient, and stress-free. Our platform helps patients discover doctors and healthcare specialists, explore professional profiles, compare available information, and request appointments with ease.
            </p>
            <p className="mt-3 leading-8 text-slate-600">
              We are committed to making healthcare discovery more accessible through technology, transparency, and a patient-first approach.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link to="/doctors" className="btn-primary">Find a Doctor <ArrowRight size={18} /></Link>
              <button onClick={joinAsDoctor} className="btn-outline">Join as a Doctor</button>
            </div>
          </div>
          <Photo src={IMAGES.intro} alt="Doctor consulting a patient" className="mx-0 mr-3 mb-3 lg:order-last" />
        </div>
      </Band>

      {/* Who We Are: text left, image right */}
      <Band tint>
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-14">
          <div>
            <Heading eyebrow="Who We Are" title="Healthcare discovery, in one place" />
            <div className="mt-5 space-y-4 leading-8 text-slate-600">
              <p>
                NearDoctor is an online healthcare discovery and doctor appointment platform designed to connect patients with doctors, specialists, hospitals, and clinics. We understand that finding an appropriate healthcare professional can be challenging. Patients need clear information, convenient access, and the confidence to make informed decisions.
              </p>
              <p>
                NearDoctor brings essential doctor and healthcare information together in one place, helping people explore medical professionals based on location, speciality, experience, and appointment availability.
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              {["Location", "Speciality", "Experience", "Appointment availability"].map((item) => (
                <span key={item} className="rounded-full border border-brand-200 bg-white px-4 py-1.5 text-sm font-semibold text-brand-800">{item}</span>
              ))}
            </div>
          </div>
          <Photo src={IMAGES.who} alt="Doctor ready to help patients" className="mr-3 mb-3" />
        </div>
      </Band>

      {/* Mission + Vision */}
      <Band>
        <div className="grid gap-5 md:grid-cols-2">
          {[
            { icon: Target, title: "Our Mission", text: "Our mission is to simplify access to healthcare by connecting patients with suitable doctors and healthcare providers through an easy-to-use digital platform. We aim to reduce the time and effort involved in finding medical professionals and make appointment discovery more convenient." },
            { icon: Eye, title: "Our Vision", text: "Our vision is to build a trusted digital healthcare ecosystem where patients can easily discover doctors, explore healthcare services, and access appropriate medical guidance. We aspire to make healthcare discovery more transparent, accessible, and convenient for individuals and families." },
          ].map(({ icon: Icon, title, text }) => (
            <article key={title} className="card p-6 sm:p-8">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-700 text-white"><Icon size={28} /></span>
              <h2 className="mt-5 text-2xl font-extrabold text-navy">{title}</h2>
              <p className="mt-3 leading-8 text-slate-600">{text}</p>
            </article>
          ))}
        </div>
      </Band>

      {/* What We Offer */}
      <Band tint>
        <Heading center eyebrow="What We Offer" title="Everything you need to find the right care" />
        <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
          {offers.map(({ icon: Icon, title, text }, i) => (
            <article key={title} className={`card p-6 lg:col-span-2 ${i === 3 ? "lg:col-start-2" : ""} ${i === 4 ? "sm:col-span-2" : ""}`}>
              <span className="grid h-14 w-14 place-items-center rounded-xl bg-brand-50 text-brand-700"><Icon size={26} /></span>
              <h3 className="mt-4 text-lg font-bold leading-snug text-navy sm:text-xl">{title}</h3>
              <p className="mt-2 leading-7 text-slate-600">{text}</p>
            </article>
          ))}
        </div>
      </Band>

      {/* Why Choose NearDoctor?: heading in the middle, points below */}
      <Band>
        <Heading center eyebrow="Why Choose NearDoctor?" title="Made for patients, built around simplicity" />
        <ul className="mt-9 flex flex-wrap justify-center gap-4">
          {why.map((item) => (
            <li
              key={item}
              className="flex w-full items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-card sm:w-[calc(50%-0.5rem)] lg:w-[calc(25%-0.75rem)]"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-700 text-white"><Check size={18} strokeWidth={3} /></span>
              <span className="font-semibold leading-snug text-navy">{item}</span>
            </li>
          ))}
        </ul>
        <div className="mt-8 flex justify-center">
          <Link to="/doctors" className="btn-primary">Find a Doctor <ArrowRight size={18} /></Link>
        </div>
      </Band>

      {/* Our Core Values */}
      <Band tint>
        <Heading center eyebrow="Our Core Values" title="What guides us" />
        <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
          {values.map(({ icon: Icon, title, text }, i) => (
            <article key={title} className={`card p-6 text-center lg:col-span-2 ${i === 3 ? "lg:col-start-2" : ""} ${i === 4 ? "sm:col-span-2" : ""}`}>
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-brand-50 text-brand-700"><Icon size={26} /></span>
              <h3 className="mt-4 text-xl font-bold text-navy">{title}</h3>
              <p className="mt-2 leading-7 text-slate-600">{text}</p>
            </article>
          ))}
        </div>
      </Band>

      {/* Our Commitment to Patients: image left, text + disclaimer right */}
      <Band>
        <div className="grid overflow-hidden rounded-[28px] border border-brand-100 bg-white shadow-card lg:grid-cols-[0.85fr_1.15fr]">
          <img
            src={IMAGES.commitment}
            alt="Healthcare professional caring for patients"
            loading="lazy"
            className="h-[260px] w-full bg-brand-100 object-cover object-top sm:h-[340px] lg:h-full lg:min-h-[420px]"
          />
          <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
            <Heading eyebrow="Our Commitment to Patients" title="Every patient deserves clear, convenient access" />
            <p className="mt-5 leading-8 text-slate-600">
              We believe every patient deserves convenient access to healthcare information and the opportunity to make informed decisions. NearDoctor is designed to support patients throughout their healthcare discovery journey—from finding a specialist to exploring appointment options. We strive to continuously improve our platform and deliver a clear, convenient, and reliable experience.
            </p>
            <div className="mt-6 flex items-start gap-4 rounded-2xl border border-sky-200 bg-sky-50 p-4 sm:p-5">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-sky-700 shadow-sm"><Info size={20} /></span>
              <p className="text-sm leading-7 text-slate-700 sm:text-base">
                NearDoctor is a healthcare discovery platform. Information displayed on the platform is intended to help users explore available services and does not replace professional medical advice, diagnosis, or treatment.
              </p>
            </div>
          </div>
        </div>
      </Band>

      {/* Join Our Healthcare Network */}
      <section className="container-x pb-12 sm:pb-14">
        <div className="grid gap-6 rounded-[28px] bg-gradient-to-br from-[#002757] via-[#0b3f7a] to-[#00866a] p-6 text-white shadow-soft sm:p-10 lg:grid-cols-[1.5fr_auto] lg:items-center lg:gap-12">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#9ce8cd]">Join Our Healthcare Network</p>
            <h2 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">For Doctors and Healthcare Professionals</h2>
            <p className="mt-4 leading-8 text-white/90">
              Are you a doctor or healthcare provider looking to strengthen your digital presence and connect with patients? Join NearDoctor and showcase your professional profile, qualifications, specialties, practice locations, and appointment availability, subject to platform onboarding and verification processes.
            </p>
          </div>
          <button onClick={joinAsDoctor} className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-7 py-3.5 font-bold text-[#002757] transition hover:bg-brand-50">
            <UserRound size={20} /> Register as a Doctor
          </button>
        </div>
      </section>

      {/* Start Your Healthcare Journey */}
      <section className="bg-gradient-to-b from-white to-[#eaf7f2] py-12 sm:py-14">
        <div className="container-x text-center">
          <h2 className="section-title mx-auto max-w-2xl">Start Your Healthcare Journey with NearDoctor</h2>
          <p className="mx-auto mt-3 max-w-2xl leading-8 text-slate-600">
            Discover doctors, explore specialties, and take the next step towards finding the healthcare support you need.
          </p>
          <div className="mt-7 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <Link to="/doctors" className="btn-primary">Find a Doctor <ArrowRight size={18} /></Link>
            <button onClick={joinAsDoctor} className="btn-outline">Join as a Doctor</button>
          </div>
        </div>
      </section>
    </>
  );
}















// import { Link } from "react-router-dom";
// import { CalendarCheck, MapPin, Search, ShieldCheck, Users, HeartHandshake } from "lucide-react";
// import PageBanner from "../components/PageBanner";

// const steps = [
//   { icon: MapPin, title: "Set your location", text: "Enter your area, pincode or use GPS to tell us where you are." },
//   { icon: Search, title: "Find doctors near you", text: "Filter by speciality, gender and distance to compare doctors." },
//   { icon: CalendarCheck, title: "Book an appointment", text: "Choose a date and time that suits you and confirm your visit." }
// ];
// const values = [
//   { icon: Users, title: "Patient focused", text: "Every feature is designed to make healthcare easier to reach." },
//   { icon: ShieldCheck, title: "Trusted information", text: "Clear details on qualifications, experience, languages and fees." },
//   { icon: HeartHandshake, title: "Care close to home", text: "Because the best doctor is often the one you can reach easily." }
// ];

// export default function About() {
//   return (
//     <>
//       <PageBanner title="About NearBy Doctors" subtitle="Healthcare discovery that starts with your location." crumbs={[{ label: "About" }]} />

//       <section className="container-x grid gap-10 py-14 lg:grid-cols-2 lg:items-center">
//         <img src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1000&auto=format&fit=crop&q=85" alt="Doctor consulting a patient" className="h-[320px] w-full rounded-[28px] bg-brand-100 object-cover sm:h-[430px]" />
//         <div>
//           <p className="eyebrow">Who we are</p>
//           <h2 className="section-title mt-2">Finding the right doctor should be <span className="text-brand-700">simple</span></h2>
//           <p className="mt-5 leading-8 text-slate-600">NearBy Doctors helps patients discover doctors and clinics based on their current or preferred location. Change your location at any time and instantly see the doctors available around you.</p>
//           <p className="mt-4 leading-8 text-slate-600">Our goal is to save your time during health emergencies and routine visits by bringing doctor details, distance, fees and appointments together in one place.</p>
//           <Link to="/doctors" className="btn-primary mt-7">Find a Doctor</Link>
//         </div>
//       </section>

//       <section className="bg-brand-50/70 py-14">
//         <div className="container-x">
//           <h2 className="section-title text-center">How it works</h2>
//           <div className="mt-8 grid gap-5 md:grid-cols-3">
//             {steps.map(({ icon: Icon, title, text }, i) => (
//               <div key={title} className="card p-6">
//                 <div className="flex items-center justify-between"><span className="grid h-14 w-14 place-items-center rounded-xl bg-brand-700 text-white"><Icon size={26} /></span><span className="text-4xl font-extrabold text-brand-100">0{i + 1}</span></div>
//                 <h3 className="mt-4 text-xl font-bold">{title}</h3><p className="mt-2 text-slate-600">{text}</p>
//               </div>
//             ))}
//           </div>
//         </div>
//       </section>

//       <section className="container-x py-14">
//         <h2 className="section-title text-center">Our values</h2>
//         <div className="mt-8 grid gap-5 md:grid-cols-3">
//           {values.map(({ icon: Icon, title, text }) => (
//             <div key={title} className="card p-6 text-center">
//               <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-brand-50 text-brand-700"><Icon size={26} /></span>
//               <h3 className="mt-4 text-xl font-bold">{title}</h3><p className="mt-2 text-slate-600">{text}</p>
//             </div>
//           ))}
//         </div>
//       </section>
//     </>
//   );
// }
