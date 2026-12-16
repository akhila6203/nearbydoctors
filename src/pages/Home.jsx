
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  ChevronDown,
  Clock3,
  HeartHandshake,
  MapPin,
  MessageSquare,
  Navigation,
  Quote,
  Search,
  ShieldCheck,
  Star,
  Stethoscope,
  Users,
} from "lucide-react";
import { useState } from "react";
import { useLocationContext } from "../context/LocationContext";
import { useAuth } from "../context/AuthContext";
import DoctorListCard from "../components/DoctorListCard";
import SpecialityStrip from "../components/SpecialityStrip";
import { getDoctorBlogPosts } from "../data/blogs";
import TestimonialsSection from "../components/TestimonialsSection";
import FaqSection from "../components/FaqSection";

import HomeSecondOpinion from "../components/home/HomeSecondOpinion";
import HomeRequestQuote from "../components/home/HomeRequestQuote";
import HomeAbout from "../components/home/HomeAbout";
import HomeWhyChoose from "../components/home/HomeWhyChoose";
import HomeCareBanner from "../components/home/HomeCareBanner";
import HomePartners from "../components/home/HomePartners";


/**
 * HERO IMAGES - put your picture in  src/assets  (nothing is loaded from the internet)
 *
 *   src/assets/home-hero.jpg    -> normal photo (one person OR a group, with its own background)
 *                                  (.jpeg / .png / .webp / .avif also work)
 *   src/assets/home-person.png  -> ONE person with a transparent background (cut-out)
 *                                  (.webp / .avif also work). It stands on the right with a soft glow.
 *
 * HERO_MODE
 *   "auto"   : uses home-person.* if the file exists, otherwise home-hero.*   (recommended)
 *   "photo"  : always use home-hero.*
 *   "cutout" : always use home-person.*
 *
 * HERO_FOCUS : which part of the PHOTO stays visible when it is cropped ("x% y%"), on every screen size.
 *              Person is on the left of the photo -> "30% 20%", centre -> "50% 20%", right -> "75% 20%".
 */
const HERO_MODE = "auto"; // "auto" | "photo" | "cutout"
const HERO_FOCUS = "62% 22%";

const photoModules = import.meta.glob("../assets/home-hero.{jpg,jpeg,png,webp,avif}", { eager: true });
const personModules = import.meta.glob("../assets/home-person.{png,webp,avif}", { eager: true });
const PHOTO_SRC = Object.values(photoModules)[0]?.default;
const PERSON_SRC = Object.values(personModules)[0]?.default;

const IS_CUTOUT = Boolean(PERSON_SRC) && (HERO_MODE === "cutout" || HERO_MODE === "auto");
const HERO_SRC = IS_CUTOUT ? PERSON_SRC : PHOTO_SRC;

const stats = [
  { icon: Users, value: "5,000+", label: "Happy Patients" },
  { icon: ShieldCheck, value: "500+", label: "Verified Doctors" },
  { icon: Star, value: "4.8", label: "Average Rating" },
  { icon: MapPin, value: "50+", label: "Areas Covered" }
];

const reasons = [
  { icon: Navigation, title: "Location based search", text: "See doctors closest to you using GPS, area name or pincode." },
  { icon: ShieldCheck, title: "Verified doctors", text: "Profiles with qualifications, experience and clinic details." },
  { icon: CalendarDays, title: "Easy appointments", text: "Pick a date and time slot and book in a few clicks." },
  { icon: Clock3, title: "Time saving", text: "Compare nearby clinics, fees and timings in one place." }
];

const reviews = [
  { name: "Sohail Rahman", date: "March 12, 2026", text: "Found a cardiologist just 3 km from my home within a minute. Booking the appointment was quick and easy." },
  { name: "Ayesha Khan", date: "February 28, 2026", text: "Excellent experience. I changed my location to my parents' area and immediately saw the doctors near them." }
];

/**
 * Banner background (all screen sizes).
 *  - phones : picture at the top-right, behind the heading; the search card sits below it
 *  - tablet : picture fills the RIGHT side of the banner, text + search card on the left
 *  - desktop: wide content on the left (heading in one line), picture starts where the content ends
 *             and melts into the background (soft fade on its left edge)
 */
function HeroBackground() {
  return (
    <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden">
      {/* soft decoration */}
      <div className="absolute -left-28 -top-28 h-80 w-80 rounded-full bg-[#06c586]/10 blur-3xl" />
      <div className="absolute -bottom-36 left-1/3 h-72 w-72 rounded-full bg-sky-300/15 blur-3xl" />
      <div className="absolute right-[8%] top-1/2 hidden h-[520px] w-[520px] -translate-y-1/2 rounded-full bg-[#bff0dc]/30 blur-2xl lg:block" />
      <div
        className="absolute right-[3%] top-6 hidden h-40 w-56 opacity-70 sm:block"
        style={{ backgroundImage: "radial-gradient(rgba(0,134,106,.30) 1.6px, transparent 1.8px)", backgroundSize: "16px 16px" }}
      />

      {/* picture area: phone = top-right, tablet / desktop = right side */}
      {HERO_SRC && (
        <div className="absolute right-0 top-0 h-full w-[55%] sm:w-[52%] lg:w-[50%] xl:w-[52%]">
         {/* <div className="absolute right-0 top-0 h-[56%] w-[92%] sm:h-full sm:w-[58%] lg:w-[50%] xl:w-[52%]"> */}
          {IS_CUTOUT ? (
            <>
              <div className="absolute bottom-0 right-[8%] aspect-square h-[86%] rounded-full bg-gradient-to-br from-[#bff0dc] to-[#e6f8f0]" />
              <div className="absolute bottom-[8%] right-[2%] aspect-square h-[92%] rounded-full border border-brand-200/70" />
              <img
                src={HERO_SRC}
                alt=""
                className="absolute bottom-0 right-0 h-[96%] w-auto max-w-full object-contain object-bottom drop-shadow-[0_18px_28px_rgba(0,39,87,.18)] sm:right-[3%] lg:right-[4%]"
              />
            </>
          ) : (
            <>
              <img
                src={HERO_SRC}
                alt=""
                className="h-full w-full object-cover object-center"
                // className="h-full w-full object-cover"
                style={{ objectPosition: HERO_FOCUS }}
              />
              {/* fade into the banner colour on the left (keeps the text clear) */}
              <div className="absolute inset-y-0 left-0 w-[58%] bg-gradient-to-r from-[#eef9f4] via-[#eef9f4]/70 to-transparent lg:w-[46%]" />
              {/* phones: fade the picture into the card area */}
              <div className="absolute inset-x-0 bottom-0 h-[40%] bg-gradient-to-t from-[#eef9f4] to-transparent sm:hidden" />
            </>
          )}
        </div>
      )}

      {/* bottom edge fading into the next (white) section */}
      <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-white to-transparent" />
    </div>
  );
}

export default function Home() {
  const { location, doctors, openPopup } = useLocationContext();
     const { user, openAuth } = useAuth();
  const [q, setQ] = useState("");
  const navigate = useNavigate();

  // Register as a doctor button:
  //  - already logged in as a doctor -> go straight to the doctor's own profile page
  //  - not logged in (or logged in as a patient) -> open the DOCTOR login popup
  const handleDoctorCta = () => {
    if (user?.role === "doctor") {
      navigate("/doctor/profile");
      return;
    }
    openAuth({ tab: "login", role: "doctor" });
  };

const nearby = doctors.filter((d) => d.distance <= 50).slice(0, 6);
  // const homeBlogs = getDoctorBlogPosts(doctors).slice(0, 4);
  const homeBlogs = getDoctorBlogPosts(doctors, 4);

  const search = (e) => {
    e.preventDefault();
    navigate(q.trim() ? `/doctors?q=${encodeURIComponent(q.trim())}` : "/doctors");
  };



  return (
    <>
      {/* Hero: phone/tablet = picture behind on the right, desktop = content left + full picture right */}
      <section className="relative isolate overflow-hidden bg-[#eef9f4]">
        <HeroBackground />

        <div className="container-x relative z-10">
          <div className="flex flex-col justify-center pb-10 pt-8 sm:min-h-[480px] sm:py-12 lg:min-h-[600px] lg:py-16 xl:min-h-[650px]">
          {/* <div className="flex flex-col justify-center pb-10 pt-8 sm:min-h-[480px] sm:py-12 lg:min-h-[560px] lg:py-16 xl:min-h-[600px]"> */}
            {/* left: content */}
            <div className="w-full min-w-0 sm:max-w-[58%] lg:max-w-[620px] xl:max-w-[720px]">
              <span className="inline-flex items-center gap-2.5 rounded-full bg-white/85 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-brand-800 shadow-sm ring-1 ring-brand-100 backdrop-blur sm:text-sm">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#06c586] opacity-60" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#06c586]" />
                </span>
                Better care, closer to you
              </span>

              <h1 className="mt-4 max-w-[68%] text-[2rem] font-extrabold leading-[1.1] text-navy sm:max-w-none sm:text-[2.4rem] lg:whitespace-nowrap lg:text-5xl xl:text-[3.4rem]">
                Find the Right Doctor
                <span className="block bg-gradient-to-r from-[#00866a] to-[#06c586] bg-clip-text text-transparent">
                  Near You
                </span>
              </h1>

              <p className="mt-4 max-w-[74%] text-base leading-7 text-slate-600 sm:max-w-lg sm:text-lg sm:leading-8">
                Search by your location, discover trusted doctors and clinics around you and book your appointment online.
              </p>

              {/* search card */}
              <div className="mt-7 rounded-3xl bg-white/90 p-3 shadow-[0_24px_60px_-18px_rgba(0,39,87,.32)] ring-1 ring-white/80 backdrop-blur-md sm:p-4">
                {/* Find a Doctor + Second Opinion: always side by side (2 equal halves on phones) */}
                {/* <div className="grid grid-cols-2 gap-2 border-b border-slate-100 pb-3 sm:flex sm:flex-wrap sm:items-center">
                  <span className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-[#dff6ec] px-2.5 py-2 text-[15px] font-semibold text-brand-800 sm:gap-2 sm:px-4 sm:text-base">
                    <Stethoscope size={18} /> Find a Doctor
                  </span>
                  <Link
                    to="/second-opinion"
                    className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-2 text-[15px] font-semibold text-navy transition hover:bg-brand-50 sm:gap-2 sm:px-4 sm:text-base"
                  >
                    <MessageSquare size={18} className="text-brand-700" /> Second Opinion
                  </Link>
                </div> */}

{/* Find a Doctor + Second Opinion */}
<div className="flex flex-nowrap items-center gap-2 border-b border-slate-100 pb-3">

  {/* Find a Doctor */}
  <span className="inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-2xl border border-[#b8e5d1] bg-[#e8f7ef] px-2 py-2.5 text-[13px] font-bold text-[#087b62] shadow-sm sm:flex-none sm:gap-2 sm:px-4 sm:text-[20px]">
    <Stethoscope size={18} className="shrink-0 text-[#00866a]" />
    Find a Doctor
  </span>

  {/* Second Opinion */}
  <Link
    to="/second-opinion"
    className="inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-2xl border border-[#cbdcf0] bg-[#edf4fc] px-2 py-2.5 text-[13px] font-bold text-[#12345b] shadow-sm transition hover:bg-[#e2edfa] sm:flex-none sm:gap-2 sm:px-4 sm:text-[20px]"
  >
    <MessageSquare size={18} className="shrink-0 text-[#087bba]" />
    Second Opinion
  </Link>

</div>



                <form onSubmit={search} className="mt-3 flex flex-col gap-2.5 lg:flex-row lg:items-center lg:gap-3">
                  <button
                    type="button"
                    onClick={openPopup}
                    aria-label="Change location"
                    className="flex min-w-0 items-center gap-2 rounded-xl px-2 py-2.5 text-left transition hover:bg-brand-50 lg:w-[36%] lg:shrink-0 lg:rounded-r-none lg:border-r lg:border-slate-200 lg:pr-3"
                  >
                    <MapPin size={20} className="shrink-0 text-brand-700" />
                    <span className="min-w-0 flex-1 truncate font-semibold text-navy">{location.label}</span>
                    <ChevronDown size={17} className="shrink-0 text-slate-500" />
                  </button>

                  <div className="relative min-w-0 flex-1">
                    <Search size={20} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      value={q}
                      onChange={(e) => setQ(e.target.value)}
                      placeholder="Doctor, speciality or condition"
                      className="field !rounded-full pl-11"
                      aria-label="Search doctors"
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn bg-gradient-to-r from-[#007a62] to-[#06c586] text-white shadow-[0_8px_20px_-6px_rgba(0,134,106,.65)] hover:brightness-95 lg:shrink-0 lg:px-6"
                  >
                    Search <ArrowRight size={18} />
                  </button>
                </form>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Specialities - circular image slider */}
      <SpecialityStrip />


{/* Stats Strip */}
<section className="relative w-full overflow-hidden border-y border-[#31577d] bg-gradient-to-r from-[#092b50] via-[#164b78] to-[#087b78] shadow-lg">
  {/* Subtle decorative glow */}
  <div className="pointer-events-none absolute -right-20 -top-24 h-54 w-64 rounded-full bg-sky-400/10 blur-3xl" />
  <div className="pointer-events-none absolute -bottom-24 -left-20 h-54 w-64 rounded-full bg-brand-400/10 blur-3xl" />

  {/* <div className="relative grid grid-cols-2 lg:grid-cols-4"> */}
  <div className="relative mx-auto w-full max-w-[1700px] px-3 sm:px-4 lg:px-5">
  <div className="grid grid-cols-2 lg:grid-cols-4">
    {stats.map(({ value, label }, index) => (
      <div
        key={label}
        className={`flex flex-col items-center justify-center px-3 py-7 text-center sm:py-8 lg:py-9 ${
          index % 2 === 0
            ? "border-r border-white/15 lg:border-r"
            : "lg:border-r lg:border-white/15"
        } ${
          index < 2 ? "border-b border-white/15 lg:border-b-0" : ""
        } ${index === 3 ? "lg:border-r-0" : ""}`}
      >
        <p
          className={`text-3xl font-extrabold tracking-tight sm:text-4xl ${
            index === 0
              ? "text-[#54d6a5]"
              : index === 1
              ? "text-[#62c5f5]"
              : index === 2
              ? "text-white"
              : "text-[#ff8585]"
          }`}
        >
          {value}
        </p>

        <p className="mt-2 text-xs font-semibold tracking-wide text-white/85 sm:text-sm">
          {label}
        </p>
      </div>
    ))}
  </div>
  </div>
</section>

                {/* Nearby doctors */}
      <section className="bg-brand-50/70 py-12 sm:py-14">
        <div className="container-x">
          {/* Heading (centered, same style as Specialities) */}
          <div className="mb-7 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-600">
              Care around you
            </p>

            <h2 className="mt-2 text-2xl font-extrabold text-navy sm:text-3xl">
              Doctors near {location.label.split(",")[0]}
            </h2>

            <p className="mx-auto mt-2 max-w-lg text-sm text-slate-500">
              Change your location from the top bar to see doctors in another area.
            </p>
          </div>

          {nearby.length ? (
            <>
              {/* mobile 1 per row (4 doctors), tablet 2 per row, desktop 3 per row (2 rows) */}
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
                {nearby.map((d, index) => (
                  <div
                    key={d.id}
                    className={`[&>article]:h-full ${index >= 4 ? "hidden md:block" : ""}`}
                  >
                    <DoctorListCard doctor={d} />
                  </div>
                ))}
              </div>

              {/* More button -> all doctors page */}
              <div className="mt-8 text-center">
                <Link to="/doctors" className="btn-primary px-8">
                  View More Doctors <ArrowRight size={18} />
                </Link>
              </div>
            </>
          ) : (
            <div className="card mx-auto max-w-2xl p-10 text-center">
              <MapPin className="mx-auto text-brand-600" size={36} />
              <h3 className="mt-3 text-xl font-bold">No doctors found near this location yet</h3>
              <p className="mt-2 text-slate-600">Try another area or pincode from the location popup.</p>
              <button onClick={openPopup} className="btn-primary mt-5">Change location</button>
            </div>
          )}
        </div>
      </section>
     
    

      <HomeAbout />
      <HomeWhyChoose />
      <HomeSecondOpinion />
      <HomeRequestQuote />

      {/* Choose the best care */}
      <HomeCareBanner />
      {/* Our trusted partners */}
      <HomePartners />
      {/* Why choose us */}
      {/* <section className="container-x py-14">
        <div className="overflow-hidden rounded-[28px] bg-gradient-to-r from-brand-800 to-brand-600 p-8 text-white md:p-12">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:items-center">
            <div>
              <h2 className="text-3xl font-extrabold text-white sm:text-4xl">Choose the best care for your health</h2>
              <p className="mt-4 leading-7 text-white/85">Book your appointment today and take the first step towards a healthier you. Doctors close to you, just a few clicks away.</p>
              <Link to="/appointment" className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-bold text-brand-800 hover:bg-brand-50"><CalendarDays size={20} /> Take an Appointment</Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {reasons.map(({ icon: Icon, title, text }) => (
                <div key={title} className="rounded-2xl bg-white/10 p-5">
                  <span className="grid h-12 w-12 place-items-center rounded-xl bg-white/15"><Icon size={24} /></span>
                  <h3 className="mt-3 text-lg font-bold text-white">{title}</h3>
                  <p className="mt-1 text-white/80">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section> */}

      {/* Blogs */}
            {/* Blogs */}
      <section className="bg-brand-50/70 py-12 sm:py-14">
        <div className="container-x">
          {/* Heading (centered) */}
          <div className="mb-7 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-600">
              Knowledge & updates
            </p>

            <h2 className="mt-2 text-2xl font-extrabold text-navy sm:text-3xl">
              Health resources for you
            </h2>

            <p className="mx-auto mt-2 max-w-lg text-sm text-slate-500">
              Simple health guidance written by doctors.
            </p>
          </div>

          {homeBlogs.length > 0 ? (
            <>
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
                {homeBlogs.map((b) => (
                  <article
                    key={b.slug}
                    className="group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:-translate-y-1 hover:shadow-soft"
                  >
                    <Link to={`/blogs/${b.slug}`} className="overflow-hidden">
                      <img
                        src={b.image || "/images/blog-placeholder.jpg"}
                        alt={b.title}
                        loading="lazy"
                        className="h-48 w-full bg-brand-100 object-cover transition duration-300 group-hover:scale-105"
                      />
                    </Link>

                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-brand-700">
                          {b.specialityName || b.category}
                        </p>

                        <p className="shrink-0 text-xs text-slate-500">
                          {b.date}
                        </p>
                      </div>
                      <Link to={`/blogs/${b.slug}`}>
                        <h3 className="mt-2 text-xl font-bold text-navy">
                          {b.title}
                        </h3>
                      </Link>

                      <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">
                        {b.summary}
                      </p>

                      <div className="mt-auto flex items-end justify-between gap-3 border-t border-slate-100 pt-4 mt-5">
                        <div className="text-xs leading-5 text-slate-500">
                          <p className="font-semibold text-navy">
                            By {b.doctorName}
                          </p>
                        </div>

                        <Link
                          to={`/blogs/${b.slug}`}
                          className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-brand-700 hover:text-brand-900"
                        >
                          Read more <ArrowRight size={16} />
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {/* All articles */}
              <div className="mt-6 text-center">
                <Link
                  to="/blogs"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 transition hover:text-brand-900"
                >
                  All articles
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </>
          ) : (
            <p className="card p-8 text-center text-slate-600">
              No health articles available yet.
            </p>
          )}
        </div>
      </section>

      {/* Testimonials (3 visible, slider when more than 3) */}
      <TestimonialsSection />

      {/* FAQ */}
      <FaqSection />
    

      {/* CTA */}
      <section className="container-x py-14">
        <div className="flex flex-col items-start justify-between gap-6 rounded-[28px] bg-navy p-8 text-white md:flex-row md:items-center md:p-12">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2 font-bold uppercase tracking-wider text-brand-300"><HeartHandshake size={20} /> For healthcare professionals</p>
            <h2 className="mt-3 text-3xl font-extrabold text-white sm:text-4xl">Help patients find you</h2>
            <p className="mt-3 text-white/80">Join our doctor network and make your clinic easier to discover for patients searching in your area.</p>
          </div>
          <button
            type="button"
            onClick={handleDoctorCta}
            className="btn bg-brand-500 text-navy hover:bg-brand-400"
          >
            Register as a doctor <ArrowRight size={18} />
          </button>
          {/* <Link to="/contact" className="btn bg-brand-500 text-navy hover:bg-brand-400">Register as a doctor <ArrowRight size={18} /></Link> */}
        </div>
      </section>
    </>
  );
}















// import { Link, useNavigate } from "react-router-dom";
// import {
//   ArrowRight,
//   CalendarDays,
//   ChevronDown,
//   Clock3,
//   HeartHandshake,
//   MapPin,
//   MessageSquare,
//   Navigation,
//   Quote,
//   Search,
//   ShieldCheck,
//   Star,
//   Stethoscope,
//   Users,
// } from "lucide-react";
// import { useState } from "react";
// import { useLocationContext } from "../context/LocationContext";
// import DoctorListCard from "../components/DoctorListCard";
// import SpecialityStrip from "../components/SpecialityStrip";
// import { getDoctorBlogPosts } from "../data/blogs";
// import TestimonialsSection from "../components/TestimonialsSection";
// import FaqSection from "../components/FaqSection";

// import HomeSecondOpinion from "../components/home/HomeSecondOpinion";
// import HomeRequestQuote from "../components/home/HomeRequestQuote";
// import HomeAbout from "../components/home/HomeAbout";
// import HomeWhyChoose from "../components/home/HomeWhyChoose";

// /**
//  * HERO IMAGES - put your picture in  src/assets  (nothing is loaded from the internet)
//  *
//  *   src/assets/home-hero.jpg    -> normal photo (one person OR a group, with its own background)
//  *                                  (.jpeg / .png / .webp / .avif also work)
//  *   src/assets/home-person.png  -> ONE person with a transparent background (cut-out)
//  *                                  (.webp / .avif also work). It stands on the right with a soft glow.
//  *
//  * HERO_MODE
//  *   "auto"   : uses home-person.* if the file exists, otherwise home-hero.*   (recommended)
//  *   "photo"  : always use home-hero.*
//  *   "cutout" : always use home-person.*
//  *
//  * HERO_FOCUS : which part of the PHOTO stays visible when it is cropped ("x% y%"), on every screen size.
//  *              Person is on the left of the photo -> "30% 20%", centre -> "50% 20%", right -> "75% 20%".
//  */
// const HERO_MODE = "auto"; // "auto" | "photo" | "cutout"
// const HERO_FOCUS = "62% 22%";

// const photoModules = import.meta.glob("../assets/home-hero.{jpg,jpeg,png,webp,avif}", { eager: true });
// const personModules = import.meta.glob("../assets/home-person.{png,webp,avif}", { eager: true });
// const PHOTO_SRC = Object.values(photoModules)[0]?.default;
// const PERSON_SRC = Object.values(personModules)[0]?.default;

// const IS_CUTOUT = Boolean(PERSON_SRC) && (HERO_MODE === "cutout" || HERO_MODE === "auto");
// const HERO_SRC = IS_CUTOUT ? PERSON_SRC : PHOTO_SRC;

// const stats = [
//   { icon: Users, value: "5,000+", label: "Happy Patients" },
//   { icon: ShieldCheck, value: "500+", label: "Verified Doctors" },
//   { icon: Star, value: "4.8", label: "Average Rating" },
//   { icon: MapPin, value: "50+", label: "Areas Covered" }
// ];

// const reasons = [
//   { icon: Navigation, title: "Location based search", text: "See doctors closest to you using GPS, area name or pincode." },
//   { icon: ShieldCheck, title: "Verified doctors", text: "Profiles with qualifications, experience and clinic details." },
//   { icon: CalendarDays, title: "Easy appointments", text: "Pick a date and time slot and book in a few clicks." },
//   { icon: Clock3, title: "Time saving", text: "Compare nearby clinics, fees and timings in one place." }
// ];

// const reviews = [
//   { name: "Sohail Rahman", date: "March 12, 2026", text: "Found a cardiologist just 3 km from my home within a minute. Booking the appointment was quick and easy." },
//   { name: "Ayesha Khan", date: "February 28, 2026", text: "Excellent experience. I changed my location to my parents' area and immediately saw the doctors near them." }
// ];

// /**
//  * Banner background (all screen sizes).
//  *  - phones : picture at the top-right, behind the heading; the search card sits below it
//  *  - tablet : picture fills the RIGHT side of the banner, text + search card on the left
//  *  - desktop: wide content on the left (heading in one line), picture starts where the content ends
//  *             and melts into the background (soft fade on its left edge)
//  */
// function HeroBackground() {
//   return (
//     <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden">
//       {/* soft decoration */}
//       <div className="absolute -left-28 -top-28 h-80 w-80 rounded-full bg-[#06c586]/10 blur-3xl" />
//       <div className="absolute -bottom-36 left-1/3 h-72 w-72 rounded-full bg-sky-300/15 blur-3xl" />
//       <div className="absolute right-[8%] top-1/2 hidden h-[520px] w-[520px] -translate-y-1/2 rounded-full bg-[#bff0dc]/30 blur-2xl lg:block" />
//       <div
//         className="absolute right-[3%] top-6 hidden h-40 w-56 opacity-70 sm:block"
//         style={{ backgroundImage: "radial-gradient(rgba(0,134,106,.30) 1.6px, transparent 1.8px)", backgroundSize: "16px 16px" }}
//       />

//       {/* picture area: phone = top-right, tablet / desktop = right side */}
//       {HERO_SRC && (
//         <div className="absolute right-0 top-0 h-full w-[55%] sm:w-[52%] lg:w-[50%] xl:w-[52%]">
//          {/* <div className="absolute right-0 top-0 h-[56%] w-[92%] sm:h-full sm:w-[58%] lg:w-[50%] xl:w-[52%]"> */}
//           {IS_CUTOUT ? (
//             <>
//               <div className="absolute bottom-0 right-[8%] aspect-square h-[86%] rounded-full bg-gradient-to-br from-[#bff0dc] to-[#e6f8f0]" />
//               <div className="absolute bottom-[8%] right-[2%] aspect-square h-[92%] rounded-full border border-brand-200/70" />
//               <img
//                 src={HERO_SRC}
//                 alt=""
//                 className="absolute bottom-0 right-0 h-[96%] w-auto max-w-full object-contain object-bottom drop-shadow-[0_18px_28px_rgba(0,39,87,.18)] sm:right-[3%] lg:right-[4%]"
//               />
//             </>
//           ) : (
//             <>
//               <img
//                 src={HERO_SRC}
//                 alt=""
//                 className="h-full w-full object-cover object-center"
//                 // className="h-full w-full object-cover"
//                 style={{ objectPosition: HERO_FOCUS }}
//               />
//               {/* fade into the banner colour on the left (keeps the text clear) */}
//               <div className="absolute inset-y-0 left-0 w-[58%] bg-gradient-to-r from-[#eef9f4] via-[#eef9f4]/70 to-transparent lg:w-[46%]" />
//               {/* phones: fade the picture into the card area */}
//               <div className="absolute inset-x-0 bottom-0 h-[40%] bg-gradient-to-t from-[#eef9f4] to-transparent sm:hidden" />
//             </>
//           )}
//         </div>
//       )}

//       {/* bottom edge fading into the next (white) section */}
//       <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-white to-transparent" />
//     </div>
//   );
// }

// export default function Home() {
//   const { location, doctors, openPopup } = useLocationContext();
//   const [q, setQ] = useState("");
//   const navigate = useNavigate();

// const nearby = doctors.filter((d) => d.distance <= 50).slice(0, 6);
//   // const homeBlogs = getDoctorBlogPosts(doctors).slice(0, 4);
//   const homeBlogs = getDoctorBlogPosts(doctors, 4);

//   const search = (e) => {
//     e.preventDefault();
//     navigate(q.trim() ? `/doctors?q=${encodeURIComponent(q.trim())}` : "/doctors");
//   };



//   return (
//     <>
//       {/* Hero: phone/tablet = picture behind on the right, desktop = content left + full picture right */}
//       <section className="relative isolate overflow-hidden bg-[#eef9f4]">
//         <HeroBackground />

//         <div className="container-x relative z-10">
//           <div className="flex flex-col justify-center pb-10 pt-8 sm:min-h-[480px] sm:py-12 lg:min-h-[600px] lg:py-16 xl:min-h-[650px]">
//           {/* <div className="flex flex-col justify-center pb-10 pt-8 sm:min-h-[480px] sm:py-12 lg:min-h-[560px] lg:py-16 xl:min-h-[600px]"> */}
//             {/* left: content */}
//             <div className="w-full min-w-0 sm:max-w-[58%] lg:max-w-[620px] xl:max-w-[720px]">
//               <span className="inline-flex items-center gap-2.5 rounded-full bg-white/85 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-brand-800 shadow-sm ring-1 ring-brand-100 backdrop-blur sm:text-sm">
//                 <span className="relative flex h-2.5 w-2.5">
//                   <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#06c586] opacity-60" />
//                   <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#06c586]" />
//                 </span>
//                 Better care, closer to you
//               </span>

//               <h1 className="mt-4 max-w-[68%] text-[2rem] font-extrabold leading-[1.1] text-navy sm:max-w-none sm:text-[2.4rem] lg:whitespace-nowrap lg:text-5xl xl:text-[3.4rem]">
//                 Find the Right Doctor
//                 <span className="block bg-gradient-to-r from-[#00866a] to-[#06c586] bg-clip-text text-transparent">
//                   Near You
//                 </span>
//               </h1>

//               <p className="mt-4 max-w-[74%] text-base leading-7 text-slate-600 sm:max-w-lg sm:text-lg sm:leading-8">
//                 Search by your location, discover trusted doctors and clinics around you and book your appointment online.
//               </p>

//               {/* search card */}
//               <div className="mt-7 rounded-3xl bg-white/90 p-3 shadow-[0_24px_60px_-18px_rgba(0,39,87,.32)] ring-1 ring-white/80 backdrop-blur-md sm:p-4">
//                 {/* Find a Doctor + Second Opinion: always side by side (2 equal halves on phones) */}
//                 <div className="grid grid-cols-2 gap-2 border-b border-slate-100 pb-3 sm:flex sm:flex-wrap sm:items-center">
//                   <span className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-[#dff6ec] px-2.5 py-2 text-[15px] font-semibold text-brand-800 sm:gap-2 sm:px-4 sm:text-base">
//                     <Stethoscope size={18} /> Find a Doctor
//                   </span>
//                   <Link
//                     to="/second-opinion"
//                     className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-2 text-[15px] font-semibold text-navy transition hover:bg-brand-50 sm:gap-2 sm:px-4 sm:text-base"
//                   >
//                     <MessageSquare size={18} className="text-brand-700" /> Second Opinion
//                   </Link>
//                 </div>

//                 <form onSubmit={search} className="mt-3 flex flex-col gap-2.5 lg:flex-row lg:items-center lg:gap-3">
//                   <button
//                     type="button"
//                     onClick={openPopup}
//                     aria-label="Change location"
//                     className="flex min-w-0 items-center gap-2 rounded-xl px-2 py-2.5 text-left transition hover:bg-brand-50 lg:w-[36%] lg:shrink-0 lg:rounded-r-none lg:border-r lg:border-slate-200 lg:pr-3"
//                   >
//                     <MapPin size={20} className="shrink-0 text-brand-700" />
//                     <span className="min-w-0 flex-1 truncate font-semibold text-navy">{location.label}</span>
//                     <ChevronDown size={17} className="shrink-0 text-slate-500" />
//                   </button>

//                   <div className="relative min-w-0 flex-1">
//                     <Search size={20} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
//                     <input
//                       value={q}
//                       onChange={(e) => setQ(e.target.value)}
//                       placeholder="Doctor, speciality or condition"
//                       className="field !rounded-full pl-11"
//                       aria-label="Search doctors"
//                     />
//                   </div>

//                   <button
//                     type="submit"
//                     className="btn bg-gradient-to-r from-[#007a62] to-[#06c586] text-white shadow-[0_8px_20px_-6px_rgba(0,134,106,.65)] hover:brightness-95 lg:shrink-0 lg:px-6"
//                   >
//                     Search <ArrowRight size={18} />
//                   </button>
//                 </form>
//               </div>
//             </div>

//           </div>
//         </div>
//       </section>

//       {/* Specialities - circular image slider */}
//       <SpecialityStrip />


// {/* Stats Strip */}
// <section className="relative w-full overflow-hidden border-y border-[#31577d] bg-gradient-to-r from-[#092b50] via-[#164b78] to-[#087b78] shadow-lg">
//   {/* Subtle decorative glow */}
//   <div className="pointer-events-none absolute -right-20 -top-24 h-54 w-64 rounded-full bg-sky-400/10 blur-3xl" />
//   <div className="pointer-events-none absolute -bottom-24 -left-20 h-54 w-64 rounded-full bg-brand-400/10 blur-3xl" />

//   {/* <div className="relative grid grid-cols-2 lg:grid-cols-4"> */}
//   <div className="relative mx-auto w-full max-w-[1700px] px-3 sm:px-4 lg:px-5">
//   <div className="grid grid-cols-2 lg:grid-cols-4">
//     {stats.map(({ value, label }, index) => (
//       <div
//         key={label}
//         className={`flex flex-col items-center justify-center px-3 py-7 text-center sm:py-8 lg:py-9 ${
//           index % 2 === 0
//             ? "border-r border-white/15 lg:border-r"
//             : "lg:border-r lg:border-white/15"
//         } ${
//           index < 2 ? "border-b border-white/15 lg:border-b-0" : ""
//         } ${index === 3 ? "lg:border-r-0" : ""}`}
//       >
//         <p
//           className={`text-3xl font-extrabold tracking-tight sm:text-4xl ${
//             index === 0
//               ? "text-[#54d6a5]"
//               : index === 1
//               ? "text-[#62c5f5]"
//               : index === 2
//               ? "text-white"
//               : "text-[#ff8585]"
//           }`}
//         >
//           {value}
//         </p>

//         <p className="mt-2 text-xs font-semibold tracking-wide text-white/85 sm:text-sm">
//           {label}
//         </p>
//       </div>
//     ))}
//   </div>
//   </div>
// </section>

//                 {/* Nearby doctors */}
//       <section className="bg-brand-50/70 py-12 sm:py-14">
//         <div className="container-x">
//           {/* Heading (centered, same style as Specialities) */}
//           <div className="mb-7 text-center">
//             <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-600">
//               Care around you
//             </p>

//             <h2 className="mt-2 text-2xl font-extrabold text-navy sm:text-3xl">
//               Doctors near {location.label.split(",")[0]}
//             </h2>

//             <p className="mx-auto mt-2 max-w-lg text-sm text-slate-500">
//               Change your location from the top bar to see doctors in another area.
//             </p>
//           </div>

//           {nearby.length ? (
//             <>
//               {/* mobile 1 per row (4 doctors), tablet 2 per row, desktop 3 per row (2 rows) */}
//               <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
//                 {nearby.map((d, index) => (
//                   <div
//                     key={d.id}
//                     className={`[&>article]:h-full ${index >= 4 ? "hidden md:block" : ""}`}
//                   >
//                     <DoctorListCard doctor={d} />
//                   </div>
//                 ))}
//               </div>

//               {/* More button -> all doctors page */}
//               <div className="mt-8 text-center">
//                 <Link to="/doctors" className="btn-primary px-8">
//                   View More Doctors <ArrowRight size={18} />
//                 </Link>
//               </div>
//             </>
//           ) : (
//             <div className="card mx-auto max-w-2xl p-10 text-center">
//               <MapPin className="mx-auto text-brand-600" size={36} />
//               <h3 className="mt-3 text-xl font-bold">No doctors found near this location yet</h3>
//               <p className="mt-2 text-slate-600">Try another area or pincode from the location popup.</p>
//               <button onClick={openPopup} className="btn-primary mt-5">Change location</button>
//             </div>
//           )}
//         </div>
//       </section>
     
//       {/* <section className="bg-brand-50/70 py-14">
//         <div className="container-x">
//           <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
//             <div>
//               <p className="eyebrow">Care around you</p>
//               <h2 className="section-title mt-2">Doctors near {location.label.split(",")[0]}</h2>
//               <p className="mt-2 text-slate-600">Change your location from the top bar to see doctors in another area.</p>
//             </div>
//             <Link to="/doctors" className="btn-primary">View all doctors <ArrowRight size={18} /></Link>
//           </div>
//           {nearby.length ? (
//             <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">{nearby.map((d) => <DoctorCard key={d.id} doctor={d} />)}</div>
//           ) : (
//             <div className="card p-10 text-center">
//               <MapPin className="mx-auto text-brand-600" size={36} />
//               <h3 className="mt-3 text-xl font-bold">No doctors found near this location yet</h3>
//               <p className="mt-2 text-slate-600">Try another area or pincode from the location popup.</p>
//               <button onClick={openPopup} className="btn-primary mt-5">Change location</button>
//             </div>
//           )}
//         </div>
//       </section> */}

//       <HomeAbout />
//       <HomeWhyChoose />
//       <HomeSecondOpinion />
//       <HomeRequestQuote />

//       {/* Why choose us */}
//       <section className="container-x py-14">
//         <div className="overflow-hidden rounded-[28px] bg-gradient-to-r from-brand-800 to-brand-600 p-8 text-white md:p-12">
//           <div className="grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:items-center">
//             <div>
//               <h2 className="text-3xl font-extrabold text-white sm:text-4xl">Choose the best care for your health</h2>
//               <p className="mt-4 leading-7 text-white/85">Book your appointment today and take the first step towards a healthier you. Doctors close to you, just a few clicks away.</p>
//               <Link to="/appointment" className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-bold text-brand-800 hover:bg-brand-50"><CalendarDays size={20} /> Take an Appointment</Link>
//             </div>
//             <div className="grid gap-4 sm:grid-cols-2">
//               {reasons.map(({ icon: Icon, title, text }) => (
//                 <div key={title} className="rounded-2xl bg-white/10 p-5">
//                   <span className="grid h-12 w-12 place-items-center rounded-xl bg-white/15"><Icon size={24} /></span>
//                   <h3 className="mt-3 text-lg font-bold text-white">{title}</h3>
//                   <p className="mt-1 text-white/80">{text}</p>
//                 </div>
//               ))}
//             </div>
//           </div>
//         </div>
//       </section>

//       {/* Blogs */}
//             {/* Blogs */}
//       <section className="bg-brand-50/70 py-12 sm:py-14">
//         <div className="container-x">
//           {/* Heading (centered) */}
//           <div className="mb-7 text-center">
//             <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-600">
//               Knowledge & updates
//             </p>

//             <h2 className="mt-2 text-2xl font-extrabold text-navy sm:text-3xl">
//               Health resources for you
//             </h2>

//             <p className="mx-auto mt-2 max-w-lg text-sm text-slate-500">
//               Simple health guidance written by doctors.
//             </p>
//           </div>

//           {homeBlogs.length > 0 ? (
//             <>
//               <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
//                 {homeBlogs.map((b) => (
//                   <article
//                     key={b.slug}
//                     className="group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:-translate-y-1 hover:shadow-soft"
//                   >
//                     <Link to={`/blogs/${b.slug}`} className="overflow-hidden">
//                       <img
//                         src={b.image || "/images/blog-placeholder.jpg"}
//                         alt={b.title}
//                         loading="lazy"
//                         className="h-48 w-full bg-brand-100 object-cover transition duration-300 group-hover:scale-105"
//                       />
//                     </Link>

//                     <div className="flex flex-1 flex-col p-5">
//                       <div className="flex items-center justify-between gap-2">
//                         <p className="text-sm font-semibold text-brand-700">
//                           {b.specialityName || b.category}
//                         </p>

//                         <p className="shrink-0 text-xs text-slate-500">
//                           {b.date}
//                         </p>
//                       </div>
//                       <Link to={`/blogs/${b.slug}`}>
//                         <h3 className="mt-2 text-xl font-bold text-navy">
//                           {b.title}
//                         </h3>
//                       </Link>

//                       <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">
//                         {b.summary}
//                       </p>

//                       <div className="mt-auto flex items-end justify-between gap-3 border-t border-slate-100 pt-4 mt-5">
//                         <div className="text-xs leading-5 text-slate-500">
//                           <p className="font-semibold text-navy">
//                             By {b.doctorName}
//                           </p>
//                         </div>

//                         <Link
//                           to={`/blogs/${b.slug}`}
//                           className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-brand-700 hover:text-brand-900"
//                         >
//                           Read more <ArrowRight size={16} />
//                         </Link>
//                       </div>
//                     </div>
//                   </article>
//                 ))}
//               </div>

//               {/* All articles */}
//               <div className="mt-6 text-center">
//                 <Link
//                   to="/blogs"
//                   className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 transition hover:text-brand-900"
//                 >
//                   All articles
//                   <span aria-hidden="true">→</span>
//                 </Link>
//               </div>
//             </>
//           ) : (
//             <p className="card p-8 text-center text-slate-600">
//               No health articles available yet.
//             </p>
//           )}
//         </div>
//       </section>

//       {/* Testimonials (3 visible, slider when more than 3) */}
//       <TestimonialsSection />

//       {/* FAQ */}
//       <FaqSection />
    

//       {/* CTA */}
//       <section className="container-x py-14">
//         <div className="flex flex-col items-start justify-between gap-6 rounded-[28px] bg-navy p-8 text-white md:flex-row md:items-center md:p-12">
//           <div className="max-w-2xl">
//             <p className="flex items-center gap-2 font-bold uppercase tracking-wider text-brand-300"><HeartHandshake size={20} /> For healthcare professionals</p>
//             <h2 className="mt-3 text-3xl font-extrabold text-white sm:text-4xl">Help patients find you</h2>
//             <p className="mt-3 text-white/80">Join our doctor network and make your clinic easier to discover for patients searching in your area.</p>
//           </div>
//           <Link to="/contact" className="btn bg-brand-500 text-navy hover:bg-brand-400">Register as a doctor <ArrowRight size={18} /></Link>
//         </div>
//       </section>
//     </>
//   );
// }
