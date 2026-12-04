import { Link } from "react-router-dom";
import PageBanner from "../components/PageBanner";
import { specialities } from "../data/specialities";
import { useLocationContext } from "../context/LocationContext";

export default function Specialities() {
  const { doctors, location } = useLocationContext();
  const count = (slug) => doctors.filter((d) => d.speciality === slug && d.distance <= 50).length;

  return (
    <>
      <PageBanner title="Browse by Specialities" subtitle={`Choose a speciality to see doctors near ${location.label}.`} crumbs={[{ label: "Specialities" }]} />
      <section className="container-x py-14">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {specialities.map(({ slug, name, detail, icon: Icon }) => (
            <Link key={slug} to={`/doctors?speciality=${slug}`} className="card group flex items-center gap-4 p-3 transition hover:-translate-y-1 hover:border-brand-200 hover:shadow-soft">
              <span className="grid h-28 w-28 shrink-0 place-items-center rounded-2xl bg-slate-50 transition group-hover:bg-brand-50"><Icon size={72} /></span>
              <span className="min-w-0">
                <span className="block text-lg font-bold text-navy">{name}</span>
                <span className="mt-1 block text-slate-600">{detail}</span>
                <span className="mt-2 block font-semibold text-brand-700">{count(slug)} doctors nearby</span>
              </span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
