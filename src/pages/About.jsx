import { Link } from "react-router-dom";
import { CalendarCheck, MapPin, Search, ShieldCheck, Users, HeartHandshake } from "lucide-react";
import PageBanner from "../components/PageBanner";

const steps = [
  { icon: MapPin, title: "Set your location", text: "Enter your area, pincode or use GPS to tell us where you are." },
  { icon: Search, title: "Find doctors near you", text: "Filter by speciality, gender and distance to compare doctors." },
  { icon: CalendarCheck, title: "Book an appointment", text: "Choose a date and time that suits you and confirm your visit." }
];
const values = [
  { icon: Users, title: "Patient focused", text: "Every feature is designed to make healthcare easier to reach." },
  { icon: ShieldCheck, title: "Trusted information", text: "Clear details on qualifications, experience, languages and fees." },
  { icon: HeartHandshake, title: "Care close to home", text: "Because the best doctor is often the one you can reach easily." }
];

export default function About() {
  return (
    <>
      <PageBanner title="About NearBy Doctors" subtitle="Healthcare discovery that starts with your location." crumbs={[{ label: "About" }]} />

      <section className="container-x grid gap-10 py-14 lg:grid-cols-2 lg:items-center">
        <img src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1000&auto=format&fit=crop&q=85" alt="Doctor consulting a patient" className="h-[320px] w-full rounded-[28px] bg-brand-100 object-cover sm:h-[430px]" />
        <div>
          <p className="eyebrow">Who we are</p>
          <h2 className="section-title mt-2">Finding the right doctor should be <span className="text-brand-700">simple</span></h2>
          <p className="mt-5 leading-8 text-slate-600">NearBy Doctors helps patients discover doctors and clinics based on their current or preferred location. Change your location at any time and instantly see the doctors available around you.</p>
          <p className="mt-4 leading-8 text-slate-600">Our goal is to save your time during health emergencies and routine visits by bringing doctor details, distance, fees and appointments together in one place.</p>
          <Link to="/doctors" className="btn-primary mt-7">Find a Doctor</Link>
        </div>
      </section>

      <section className="bg-brand-50/70 py-14">
        <div className="container-x">
          <h2 className="section-title text-center">How it works</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {steps.map(({ icon: Icon, title, text }, i) => (
              <div key={title} className="card p-6">
                <div className="flex items-center justify-between"><span className="grid h-14 w-14 place-items-center rounded-xl bg-brand-700 text-white"><Icon size={26} /></span><span className="text-4xl font-extrabold text-brand-100">0{i + 1}</span></div>
                <h3 className="mt-4 text-xl font-bold">{title}</h3><p className="mt-2 text-slate-600">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x py-14">
        <h2 className="section-title text-center">Our values</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {values.map(({ icon: Icon, title, text }) => (
            <div key={title} className="card p-6 text-center">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-brand-50 text-brand-700"><Icon size={26} /></span>
              <h3 className="mt-4 text-xl font-bold">{title}</h3><p className="mt-2 text-slate-600">{text}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
