
import PageBanner from "../components/PageBanner";
import SpecialityCard from "../components/SpecialityCard";
import { specialities } from "../data/specialities";
import { useLocationContext } from "../context/LocationContext";

export default function Specialities() {
  const { doctors, location } = useLocationContext();

  const count = (slug) =>
    doctors.filter(
      (doctor) =>
        doctor.speciality === slug &&
        doctor.distance <= 50
    ).length;

  return (
    <>
      <PageBanner
        title="Browse by Specialities"
        subtitle={`Choose a speciality to see doctors near ${location.label}.`}
        crumbs={[{ label: "Specialities" }]}
      />

      <section className="container-x py-10 sm:py-12 lg:py-14">

        {/* Centered introduction */}
        <div className="mb-9 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-600">
            Explore healthcare
          </p>

          <h2 className="mt-2 text-2xl font-extrabold text-navy sm:text-3xl">
            Find Care by Speciality
          </h2>

          <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-500">
            Explore our medical specialities and find the right doctor
            for your healthcare needs.
          </p>
        </div>

        {/* Responsive speciality image grid */}
        <div className="grid grid-cols-3 justify-items-center gap-x-3 gap-y-8 sm:grid-cols-4 sm:gap-x-5 sm:gap-y-10 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7">

          {specialities.map((item) => (
            <SpecialityCard
              key={item.slug}
              item={item}
              meta={`${count(item.slug)} doctors nearby`}
              className="w-[92px] sm:w-[112px] lg:w-[120px]"
            />
          ))}

        </div>

      </section>
    </>
  );
}












// import { Link } from "react-router-dom";
// import PageBanner from "../components/PageBanner";
// import { specialities } from "../data/specialities";
// import { useLocationContext } from "../context/LocationContext";

// export default function Specialities() {
//   const { doctors, location } = useLocationContext();
//   const count = (slug) => doctors.filter((d) => d.speciality === slug && d.distance <= 50).length;

//   return (
//     <>
//       <PageBanner title="Browse by Specialities" subtitle={`Choose a speciality to see doctors near ${location.label}.`} crumbs={[{ label: "Specialities" }]} />
//       <section className="container-x py-14">
//         <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
//           {specialities.map(({ slug, name, detail, icon: Icon }) => (
//             <Link key={slug} to={`/doctors?speciality=${slug}`} className="card group flex items-center gap-4 p-3 transition hover:-translate-y-1 hover:border-brand-200 hover:shadow-soft">
//               <span className="grid h-28 w-28 shrink-0 place-items-center rounded-2xl bg-slate-50 transition group-hover:bg-brand-50"><Icon size={72} /></span>
//               <span className="min-w-0">
//                 <span className="block text-lg font-bold text-navy">{name}</span>
//                 <span className="mt-1 block text-slate-600">{detail}</span>
//                 <span className="mt-2 block font-semibold text-brand-700">{count(slug)} doctors nearby</span>
//               </span>
//             </Link>
//           ))}
//         </div>
//       </section>
//     </>
//   );
// }
