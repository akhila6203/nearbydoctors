import { Link } from "react-router-dom";
import {
  BadgeCheck,
  Clock3,
  Hospital,
  Languages,
  MapPin,
  Navigation,
  Star,
  Stethoscope,
} from "lucide-react";
import DoctorAvatar from "./DoctorAvatar";
import { getSpeciality } from "../data/specialities";

export const specialityName = (slug) => getSpeciality(slug)?.name || slug;

/** layout="grid" -> compact card for home page; layout="list" -> wide row for the doctors page */
export default function DoctorCard({ doctor, layout = "grid" }) {
  const profile = `/doctors/${doctor.id}`;
  const book = `/appointment?doctor=${doctor.id}`;

  if (layout === "list") {
    return (
      // <article className="card flex min-w-0 flex-col gap-5 p-5 transition hover:shadow-soft sm:flex-row sm:items-stretch sm:p-6">
       <article className="card flex min-w-0 flex-col gap-2 p-3 transition hover:shadow-soft sm:flex-row sm:items-stretch sm:gap-5 sm:p-6">
        <DoctorAvatar
          doctor={doctor}
          className="h-[260px] w-full sm:h-auto sm:w-[240px] sm:self-stretch"
        />
        <div className="min-w-0 flex-1 py-2 sm:py-3">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={profile}
              className="text-xl font-bold text-brand-700 hover:text-brand-900"
            >
              {doctor.name}
            </Link>
            <BadgeCheck size={19} className="text-brand-600" />
          </div>
          <p className="mt-1 font-semibold text-navy">
            {specialityName(doctor.speciality)} Specialist
          </p>
          {/* <ul className="mt-5 grid gap-3 text-base leading-7 text-slate-600"> */}
          <ul className="mt-3 grid gap-2 text-sm leading-6 text-slate-600 sm:mt-5 sm:gap-3 sm:text-base sm:leading-7">
            <li className="flex items-start gap-2">
              <Stethoscope size={18} className="mt-1 shrink-0 text-brand-700" />
              {doctor.qualification} · {doctor.experience} yrs exp.
            </li>
            <li className="flex items-start gap-2">
              <Languages size={18} className="mt-1 shrink-0 text-brand-700" />
              {doctor.languages.join(", ")}
            </li>
            <li className="flex items-start gap-2">
              <MapPin size={18} className="mt-1 shrink-0 text-brand-700" />
              {doctor.clinic}, {doctor.area}, {doctor.city}
            </li>
          </ul>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 font-semibold">
            <span className="flex items-center gap-1 text-amber-500">
              <Star size={17} fill="currentColor" />
              {doctor.rating}{" "}
              <span className="font-normal text-slate-500">
                ({doctor.reviews})
              </span>
            </span>
            {typeof doctor.distance === "number" && (
              <span className="flex items-center gap-1 text-brand-800">
                <Navigation size={17} />
                {doctor.distance.toFixed(1)} km away
              </span>
            )}
            <span className="text-navy">
              ₹{doctor.fee}{" "}
              <span className="font-normal text-slate-500">consultation</span>
            </span>
          </div>
        </div>
       
        <div className="flex w-full shrink-0 flex-row gap-2 sm:w-40 sm:flex-col sm:self-center">
            <Link
              to={profile}
              className="btn-outline flex-1 px-2 py-2 text-center text-xs leading-tight sm:w-full sm:flex-none sm:px-3 sm:text-sm"
            >
              View Full Profile
            </Link>

            <Link
              to={book}
              className="btn-primary flex-1 px-2 py-2 text-center text-xs leading-tight sm:w-full sm:flex-none sm:px-3 sm:text-sm"
            >
              Book an Appointment
            </Link>
          </div>
      </article>
    );
  }

  return (
    <article className="card flex flex-col p-5 transition hover:-translate-y-1 hover:shadow-soft">
      <div className="flex gap-4">
        <DoctorAvatar doctor={doctor} className="h-24 w-24" />
        <div className="min-w-0 flex-1">
          <Link
            to={profile}
            className="flex flex-wrap items-center gap-1.5 text-lg font-bold text-navy hover:text-brand-700"
          >
            {doctor.name}
            <BadgeCheck size={18} className="text-brand-600" />
          </Link>
          <p className="mt-1 font-semibold text-brand-700">
            {specialityName(doctor.speciality)}
          </p>
          <p className="mt-1 text-slate-500">
            {doctor.experience} years experience
          </p>
          <p className="mt-1 flex items-center gap-1 font-bold text-amber-500">
            <Star size={16} fill="currentColor" />
            {doctor.rating}{" "}
            <span className="font-normal text-slate-500">
              ({doctor.reviews} reviews)
            </span>
          </p>
        </div>
      </div>
      <div className="mt-4 grid gap-2 border-t border-slate-100 pt-4 text-slate-600">
        <p className="flex items-center gap-2">
          <Hospital size={18} className="shrink-0 text-brand-700" />
          {doctor.clinic} · {doctor.area}
        </p>
        {typeof doctor.distance === "number" && (
          <p className="flex items-center gap-2">
            <Navigation size={18} className="shrink-0 text-brand-700" />
            {doctor.distance.toFixed(1)} km away
          </p>
        )}
        <p className="flex items-center gap-2">
          <Clock3 size={18} className="shrink-0 text-brand-700" />
          {doctor.timings}
        </p>
      </div>
      <div className="mt-5 flex items-center justify-between gap-3">
        <p className="font-extrabold text-navy">₹{doctor.fee}</p>
        <div className="flex gap-2">
          <Link to={profile} className="btn-outline px-4 py-2">
            Profile
          </Link>
          <Link to={book} className="btn-primary px-4 py-2">
            Book
          </Link>
        </div>
      </div>
    </article>
  );
}











// import { Link } from "react-router-dom";
// import { BadgeCheck, Clock3, Hospital, Languages, MapPin, Navigation, Star, Stethoscope } from "lucide-react";
// import DoctorAvatar from "./DoctorAvatar";
// import { getSpeciality } from "../data/specialities";

// export const specialityName = (slug) => getSpeciality(slug)?.name || slug;

// /** layout="grid" -> compact card for home page; layout="list" -> wide row for the doctors page */
// export default function DoctorCard({ doctor, layout = "grid" }) {
//   const profile = `/doctors/${doctor.id}`;
//   const book = `/appointment?doctor=${doctor.id}`;

//   if (layout === "list") {
//     return (
//       <article className="card flex flex-col gap-5 p-5 transition hover:shadow-soft md:flex-row md:items-start">
//         <DoctorAvatar doctor={doctor} className="h-36 w-36 md:h-32 md:w-32" />
//         <div className="min-w-0 flex-1">
//           <div className="flex flex-wrap items-center gap-2">
//             <Link to={profile} className="text-xl font-bold text-brand-700 hover:text-brand-900">{doctor.name}</Link>
//             <BadgeCheck size={19} className="text-brand-600" />
//           </div>
//           <p className="mt-1 font-semibold text-navy">{specialityName(doctor.speciality)} Specialist</p>
//           <ul className="mt-3 grid gap-1.5 text-slate-600">
//             <li className="flex items-start gap-2"><Stethoscope size={18} className="mt-1 shrink-0 text-brand-700" />{doctor.qualification} · {doctor.experience} yrs exp.</li>
//             <li className="flex items-start gap-2"><Languages size={18} className="mt-1 shrink-0 text-brand-700" />{doctor.languages.join(", ")}</li>
//             <li className="flex items-start gap-2"><MapPin size={18} className="mt-1 shrink-0 text-brand-700" />{doctor.clinic}, {doctor.area}, {doctor.city}</li>
//           </ul>
//           <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 font-semibold">
//             <span className="flex items-center gap-1 text-amber-500"><Star size={17} fill="currentColor" />{doctor.rating} <span className="font-normal text-slate-500">({doctor.reviews})</span></span>
//             {typeof doctor.distance === "number" && <span className="flex items-center gap-1 text-brand-800"><Navigation size={17} />{doctor.distance.toFixed(1)} km away</span>}
//             <span className="text-navy">₹{doctor.fee} <span className="font-normal text-slate-500">consultation</span></span>
//           </div>
//         </div>
//         <div className="flex shrink-0 gap-3 md:w-52 md:flex-col">
//           <Link to={profile} className="btn-outline flex-1 py-2.5">View Full Profile</Link>
//           <Link to={book} className="btn-primary flex-1 py-2.5">Book an Appointment</Link>
//         </div>
//       </article>
//     );
//   }

//   return (
//     <article className="card flex flex-col p-5 transition hover:-translate-y-1 hover:shadow-soft">
//       <div className="flex gap-4">
//         <DoctorAvatar doctor={doctor} className="h-24 w-24" />
//         <div className="min-w-0 flex-1">
//           <Link to={profile} className="flex flex-wrap items-center gap-1.5 text-lg font-bold text-navy hover:text-brand-700">{doctor.name}<BadgeCheck size={18} className="text-brand-600" /></Link>
//           <p className="mt-1 font-semibold text-brand-700">{specialityName(doctor.speciality)}</p>
//           <p className="mt-1 text-slate-500">{doctor.experience} years experience</p>
//           <p className="mt-1 flex items-center gap-1 font-bold text-amber-500"><Star size={16} fill="currentColor" />{doctor.rating} <span className="font-normal text-slate-500">({doctor.reviews} reviews)</span></p>
//         </div>
//       </div>
//       <div className="mt-4 grid gap-2 border-t border-slate-100 pt-4 text-slate-600">
//         <p className="flex items-center gap-2"><Hospital size={18} className="shrink-0 text-brand-700" />{doctor.clinic} · {doctor.area}</p>
//         {typeof doctor.distance === "number" && <p className="flex items-center gap-2"><Navigation size={18} className="shrink-0 text-brand-700" />{doctor.distance.toFixed(1)} km away</p>}
//         <p className="flex items-center gap-2"><Clock3 size={18} className="shrink-0 text-brand-700" />{doctor.timings}</p>
//       </div>
//       <div className="mt-5 flex items-center justify-between gap-3">
//         <p className="font-extrabold text-navy">₹{doctor.fee}</p>
//         <div className="flex gap-2">
//           <Link to={profile} className="btn-outline px-4 py-2">Profile</Link>
//           <Link to={book} className="btn-primary px-4 py-2">Book</Link>
//         </div>
//       </div>
//     </article>
//   );
// }
