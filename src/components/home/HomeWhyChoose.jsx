
import { Link } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";

const why = [
  "Patient-focused healthcare discovery",
  "Easy-to-use platform and navigation",
  "Doctor profiles with available professional information",
  "Location-based doctor discovery",
  "Convenient appointment requests",
  "Access to multiple medical specialties",
  "A growing network of healthcare professionals",
];

export default function HomeWhyChoose() {
  return (
    <section className="container-x py-12 sm:py-14 lg:py-16">
      <div className="mx-auto max-w-2xl text-center">
        <p className="eyebrow">Why Choose NearDoctor?</p>

        <h2 className="section-title mt-2">
          Made for Patients, Built Around Simplicity
        </h2>

        <p className="mt-3 leading-7 text-slate-600">
          Discover healthcare professionals with convenient access to
          doctor profiles, medical specialties and location-based search.
        </p>
      </div>

      <ul className="mt-9 flex flex-wrap justify-center gap-4">
        {why.map((item) => (
          <li
            key={item}
            className="flex w-full items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-card sm:w-[calc(50%-0.5rem)] lg:w-[calc(25%-0.75rem)]"
          >
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-700 text-white">
              <Check size={18} strokeWidth={3} />
            </span>

            <span className="font-semibold leading-snug text-navy">
              {item}
            </span>
          </li>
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
