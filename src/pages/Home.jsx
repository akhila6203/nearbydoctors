import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, CalendarDays, CheckCircle2, Clock3, HeartHandshake, LocateFixed, MapPin, Quote, Search, ShieldCheck, Star, Users, Navigation } from "lucide-react";
import { useLocationContext } from "../context/LocationContext";
import DoctorCard from "../components/DoctorCard";
import { specialities } from "../data/specialities";
import { blogs } from "../data/blogs";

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

export default function Home() {
  const { location, doctors, openPopup, detectLocation, busy } = useLocationContext();
  const [q, setQ] = useState("");
  const navigate = useNavigate();
  const nearby = doctors.filter((d) => d.distance <= 50).slice(0, 4);

  const search = (e) => {
    e.preventDefault();
    navigate(q.trim() ? `/doctors?q=${encodeURIComponent(q.trim())}` : "/doctors");
  };

  return (
    <>
      {/* Hero */}
      <section className="hero-surface overflow-hidden">
        <div className="container-x grid items-center gap-10 py-12 md:grid-cols-[1.05fr_.95fr] lg:py-20">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white px-4 py-2 font-semibold text-brand-800"><span className="h-2 w-2 rounded-full bg-brand-500" />Care that's closer to home</span>
            <h1 className="mt-6 text-4xl font-extrabold leading-[1.15] sm:text-5xl xl:text-6xl">
              Find the right doctor <span className="text-brand-700">near you</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">
              Search by your location, discover trusted doctors and clinics around you and book your appointment online.
            </p>

            <div className="mt-8 max-w-2xl rounded-2xl bg-white p-3 shadow-soft">
              <button onClick={openPopup} className="flex w-full items-center gap-3 rounded-xl bg-brand-50 px-4 py-3 text-left transition hover:bg-brand-100">
                <MapPin className="shrink-0 text-brand-700" />
                <span className="min-w-0 flex-1"><span className="block text-slate-500">Your location</span><span className="block truncate font-semibold text-navy">{location.label}</span></span>
                <span className="font-semibold text-brand-700">Change</span>
              </button>
              <form onSubmit={search} className="mt-3 flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <Search size={20} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Doctor, speciality or clinic" className="field pl-12" aria-label="Search doctors" />
                </div>
                <button type="submit" className="btn-primary">Find Doctors</button>
              </form>
            </div>
            <button onClick={detectLocation} disabled={busy} className="mt-4 inline-flex items-center gap-2 font-semibold text-brand-800 hover:text-brand-600 disabled:opacity-60"><LocateFixed size={20} />{busy ? "Detecting..." : "Use my current location"}</button>

            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 font-medium text-slate-600">
              {["Verified professionals", "Nearby clinic discovery", "Easy appointments"].map((t) => <span key={t} className="flex items-center gap-2"><CheckCircle2 size={19} className="text-brand-600" />{t}</span>)}
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[600px]">
            <div className="absolute -left-6 top-10 h-52 w-52 rounded-full bg-brand-200/60 blur-3xl" />
            <div className="relative overflow-hidden rounded-[32px] border-[10px] border-white bg-brand-100 shadow-soft">
              <img src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=1100&auto=format&fit=crop&q=90" alt="Doctor ready to help patients" className="h-[340px] w-full object-cover object-top sm:h-[440px]" />
              <div className="absolute bottom-4 left-4 right-4 rounded-2xl bg-white/95 p-4 shadow-lg">
                <div className="flex items-center gap-3"><span className="rounded-xl bg-brand-100 p-3 text-brand-700"><MapPin /></span><div><p className="font-bold text-navy">Care is closer than you think</p><p className="text-slate-600">Search by current or preferred location</p></div></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="container-x -mt-2 py-10">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map(({ icon: Icon, value, label }) => (
            <div key={label} className="card flex items-center gap-4 p-5">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700"><Icon size={26} /></span>
              <div><p className="text-2xl font-extrabold text-navy">{value}</p><p className="text-slate-600">{label}</p></div>
            </div>
          ))}
        </div>
      </section>

      {/* Specialities */}
      <section className="container-x py-12">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div><p className="eyebrow">Explore care</p><h2 className="section-title mt-2">Browse by Specialities</h2></div>
          <Link to="/specialities" className="inline-flex items-center gap-2 font-semibold text-brand-700 hover:text-brand-900">View all <ArrowRight size={18} /></Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {specialities.map(({ slug, name, icon: Icon }) => (
            <Link key={slug} to={`/doctors?speciality=${slug}`} className="card group flex items-center gap-4 p-3 transition hover:-translate-y-1 hover:border-brand-200 hover:shadow-soft">
              <span className="grid h-24 w-24 shrink-0 place-items-center rounded-2xl bg-slate-50 transition group-hover:bg-brand-50"><Icon size={64} /></span>
              <span className="text-lg font-bold text-navy">{name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Nearby doctors */}
      <section className="bg-brand-50/70 py-14">
        <div className="container-x">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Care around you</p>
              <h2 className="section-title mt-2">Doctors near {location.label.split(",")[0]}</h2>
              <p className="mt-2 text-slate-600">Change your location from the top bar to see doctors in another area.</p>
            </div>
            <Link to="/doctors" className="btn-primary">View all doctors <ArrowRight size={18} /></Link>
          </div>
          {nearby.length ? (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">{nearby.map((d) => <DoctorCard key={d.id} doctor={d} />)}</div>
          ) : (
            <div className="card p-10 text-center">
              <MapPin className="mx-auto text-brand-600" size={36} />
              <h3 className="mt-3 text-xl font-bold">No doctors found near this location yet</h3>
              <p className="mt-2 text-slate-600">Try another area or pincode from the location popup.</p>
              <button onClick={openPopup} className="btn-primary mt-5">Change location</button>
            </div>
          )}
        </div>
      </section>

      {/* Why choose us */}
      <section className="container-x py-14">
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
      </section>

      {/* Testimonials */}
      <section className="container-x py-12">
        <div className="text-center"><p className="eyebrow">Testimonials</p><h2 className="section-title mt-2">What our patients say about us</h2></div>
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {reviews.map((r) => (
            <figure key={r.name} className="card relative p-6">
              <Quote className="absolute right-5 top-5 text-brand-100" size={42} />
              <div className="flex items-center gap-3">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-brand-100 font-bold text-brand-800">{r.name[0]}</span>
                <div><p className="font-bold text-navy">{r.name}</p><p className="text-slate-500">Patient</p></div>
              </div>
              <div className="mt-3 flex text-amber-400">{[...Array(5)].map((_, i) => <Star key={i} size={18} fill="currentColor" />)}</div>
              <blockquote className="mt-3 leading-7 text-slate-600">"{r.text}"</blockquote>
              <figcaption className="mt-3 text-slate-500">{r.date}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Blogs */}
      <section className="bg-brand-50/70 py-14">
        <div className="container-x">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div><p className="eyebrow">Knowledge & updates</p><h2 className="section-title mt-2">Health resources for you</h2></div>
            <Link to="/blogs" className="inline-flex items-center gap-2 font-semibold text-brand-700 hover:text-brand-900">All articles <ArrowRight size={18} /></Link>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {blogs.slice(0, 3).map((b) => (
              <Link key={b.slug} to={`/blogs/${b.slug}`} className="card group overflow-hidden transition hover:-translate-y-1 hover:shadow-soft">
                <img src={b.image} alt="" loading="lazy" className="h-48 w-full bg-brand-100 object-cover" />
                <div className="p-5"><p className="font-semibold text-brand-700">{b.category}</p><h3 className="mt-2 text-xl font-bold">{b.title}</h3><p className="mt-2 text-slate-600">{b.summary}</p></div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container-x py-14">
        <div className="flex flex-col items-start justify-between gap-6 rounded-[28px] bg-navy p-8 text-white md:flex-row md:items-center md:p-12">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2 font-bold uppercase tracking-wider text-brand-300"><HeartHandshake size={20} /> For healthcare professionals</p>
            <h2 className="mt-3 text-3xl font-extrabold text-white sm:text-4xl">Help patients find you</h2>
            <p className="mt-3 text-white/80">Join our doctor network and make your clinic easier to discover for patients searching in your area.</p>
          </div>
          <Link to="/contact" className="btn bg-brand-500 text-navy hover:bg-brand-400">Register as a doctor <ArrowRight size={18} /></Link>
        </div>
      </section>
    </>
  );
}
