import { Link, useParams } from "react-router-dom";
import {
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  Clock3,
  ExternalLink,
  GraduationCap,
  Hospital,
  Languages,
  MapPin,
  Navigation,
  PhoneCall,
  Star,
  Stethoscope,
  Wallet,
  Award,
  BookOpen,
  BriefcaseMedical,
  ArrowRight,
} from "lucide-react";

import DoctorAvatar from "../components/DoctorAvatar";
import DoctorCard, { specialityName } from "../components/DoctorCard";
import DoctorMediaCarousel from "../components/DoctorMediaCarousel";
import { useLocationContext } from "../context/LocationContext";
import { getDoctorProfileContent } from "../data/doctors";
import { getDoctorBlogPosts } from "../data/blogs";
import { site } from "../data/site";

function InformationSection({ title, icon: Icon, children }) {
  return (
    <section className="border-b border-slate-200 py-6 last:border-b-0">
      <h3 className="flex items-center gap-3 text-lg font-bold text-navy sm:text-xl">
        {Icon && <Icon size={21} className="shrink-0 text-brand-700" />}
        {title}
      </h3>
      <div className="mt-4 pl-0 sm:pl-8">{children}</div>
    </section>
  );
}

function DoctorInformation({ doctor, content }) {
  return (
    <section className="mt-8 min-w-0">
      <h2 className="mb-3 text-center text-2xl font-extrabold text-navy sm:text-3xl">
        Doctor Information
      </h2>
      <p className="mb-6 text-center text-sm text-slate-500">
        Professional details, qualifications and areas of expertise
      </p>

      <div>
        <InformationSection title="Qualification" icon={GraduationCap}>
          <p className="leading-7 text-slate-600">
            {doctor.qualification || "Qualification details will be updated soon."}
          </p>
        </InformationSection>

        <InformationSection title={`About ${doctor.name}`} icon={Stethoscope}>
          <p className="whitespace-pre-line leading-8 text-slate-600">
            {doctor.about || "Doctor profile information will be updated soon."}
          </p>
        </InformationSection>

        <InformationSection title="Services" icon={CheckCircle2}>
          {doctor.services?.length ? (
            <ul className="space-y-3">
              {doctor.services.map((service) => (
                <li key={service} className="flex items-start gap-3 text-slate-600">
                  <CheckCircle2
                    size={19}
                    className="mt-1 shrink-0 text-brand-600"
                  />
                  <span className="leading-7">{service}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-slate-500">Services will be updated soon.</p>
          )}
        </InformationSection>

        <InformationSection title="Experience" icon={BriefcaseMedical}>
          <p className="text-slate-700">
            <span className="text-2xl font-extrabold text-brand-700">
              {doctor.experience}
            </span>{" "}
            years of professional experience
          </p>
          <div className="mt-4">
            <h4 className="font-semibold text-navy">Languages Spoken</h4>
            <ul className="mt-2 space-y-2">
              {(doctor.languages || []).map((language) => (
                <li key={language} className="flex items-center gap-2 text-slate-600">
                  <Languages size={17} className="text-brand-700" />
                  {language}
                </li>
              ))}
            </ul>
          </div>
        </InformationSection>

        <InformationSection title="Field of Expertise" icon={Award}>
          {content.expertise?.length ? (
            <ul className="space-y-3">
              {content.expertise.map((item) => (
                <li key={item} className="flex items-start gap-3 text-slate-600">
                  <CheckCircle2
                    size={19}
                    className="mt-1 shrink-0 text-brand-600"
                  />
                  <span className="leading-7">{item}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-slate-500">Expertise details will be updated soon.</p>
          )}
        </InformationSection>

        <InformationSection title="Research & Publications" icon={BookOpen}>
          {content.research?.length ? (
            <ul className="space-y-3">
              {content.research.map((item, index) => (
                <li key={index} className="flex items-start gap-3 text-slate-600">
                  <BookOpen size={18} className="mt-1 shrink-0 text-brand-700" />
                  <span className="leading-7">{item}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-slate-500">
              Research and publication details will be updated soon.
            </p>
          )}
        </InformationSection>

        <InformationSection title="Certifications & Memberships" icon={BadgeCheck}>
          {content.certifications?.length ? (
            <ul className="space-y-3">
              {content.certifications.map((item, index) => (
                <li key={index} className="flex items-start gap-3 text-slate-600">
                  <BadgeCheck
                    size={19}
                    className="mt-1 shrink-0 text-brand-700"
                  />
                  <span className="leading-7">{item}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-slate-500">
              Certification and membership details will be updated soon.
            </p>
          )}
        </InformationSection>
      </div>
    </section>
  );
}

function ClinicLocation({ doctor }) {
  const hasCoordinates =
    Number.isFinite(Number(doctor.lat)) &&
    Number.isFinite(Number(doctor.lng)) &&
    doctor.lat !== null &&
    doctor.lng !== null;

  const bbox = hasCoordinates
    ? `${Number(doctor.lng) - 0.01},${Number(doctor.lat) - 0.006},${Number(doctor.lng) + 0.01},${Number(doctor.lat) + 0.006}`
    : "";

  const mapSrc = hasCoordinates
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${doctor.lat},${doctor.lng}`
    : "";

  const directions = hasCoordinates
    ? `https://www.google.com/maps/dir/?api=1&destination=${doctor.lat},${doctor.lng}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${doctor.address || doctor.clinic}, ${doctor.area || ""}, ${doctor.city || ""}`
      )}`;

  return (
    <div className="mt-6 border-t border-slate-200 pt-6">
      <h3 className="flex items-center gap-2 text-xl font-extrabold text-navy">
        <MapPin size={22} className="text-brand-700" />
        Clinic Location
      </h3>

      <p className="mt-4 flex items-start gap-3 leading-7 text-slate-600">
        <Hospital size={20} className="mt-1 shrink-0 text-brand-700" />
        <span>
          <span className="block font-bold text-navy">{doctor.clinic}</span>
          {doctor.address}, {doctor.area}, {doctor.city}
        </span>
      </p>

      {hasCoordinates ? (
        <iframe
          title={`Map of ${doctor.clinic}`}
          src={mapSrc}
          loading="lazy"
          className="mt-4 h-52 w-full rounded-xl border-0 bg-brand-50"
          referrerPolicy="no-referrer-when-downgrade"
        />
      ) : (
        <div className="mt-4 grid h-36 place-items-center rounded-xl bg-brand-50 p-4 text-center text-sm text-slate-600">
          Map coordinates are not available for this clinic.
        </div>
      )}

      <a
        href={directions}
        target="_blank"
        rel="noreferrer"
        className="btn-outline mt-4 flex w-full items-center justify-center gap-2 px-4 py-2.5"
      >
        <Navigation size={18} />
        Get Directions
        <ExternalLink size={15} />
      </a>
    </div>
  );
}

export default function DoctorDetails() {
  const { id } = useParams();
  const { doctors, doctorsLoading } = useLocationContext();

  const doctor = doctors.find((d) => String(d.id) === String(id));

  if (doctorsLoading) {
    return (
      <section className="container-x py-24 text-center text-slate-600">
        Loading doctor profile...
      </section>
    );
  }

  if (!doctor) {
    return (
      <section className="container-x py-24 text-center">
        <h1 className="text-3xl font-extrabold text-navy">Doctor not found</h1>
        <p className="mt-3 text-slate-600">
          This profile is not available.
        </p>
        <Link to="/doctors" className="btn-primary mt-6">
          Back to doctors
        </Link>
      </section>
    );
  }

  const content = getDoctorProfileContent(doctor);
  const doctorBlogs = getDoctorBlogPosts([doctor]).slice(0, 2);

  const similar = doctors
    .filter(
      (d) =>
        d.speciality === doctor.speciality &&
        String(d.id) !== String(doctor.id)
    )
    .slice(0, 4);

  return (
    <section className="container-x py-8 sm:py-10">
      <div className="grid min-w-0 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_360px]">
        {/* LEFT SIDE */}
        <div className="min-w-0">
          {/* Doctor profile card */}
          {/* <div className="card flex min-w-0 flex-col gap-5 p-5 sm:flex-row sm:items-start sm:p-6">
            <DoctorAvatar
              doctor={doctor}
              className="h-32 w-32 sm:h-36 sm:w-36"
            /> */}
            <div className="card flex min-w-0 flex-col gap-5 p-5 sm:flex-row sm:items-stretch sm:p-6">
              <DoctorAvatar
                doctor={doctor}
                className="h-[280px] w-full sm:h-auto sm:w-[260px] sm:self-stretch"
              />

            <div className="min-w-0 flex-1 py-2 sm:py-3">
             <h1 className="flex flex-wrap items-center gap-2 text-2xl font-extrabold text-navy sm:text-3xl">
                {doctor.name}
                <BadgeCheck size={22} className="shrink-0 text-brand-600" />
              </h1>

              <p className="mt-1 font-bold text-brand-700">
                {specialityName(doctor.speciality)} Specialist
              </p>

              <ul className="mt-5 space-y-4 text-base leading-7 text-slate-600">
                <li className="flex items-start gap-2">
                  <Stethoscope size={18} className="mt-1 shrink-0 text-brand-700" />
                  <span>{doctor.qualification}</span>
                </li>
                <li className="flex items-start gap-2">
                  <Clock3 size={18} className="mt-1 shrink-0 text-brand-700" />
                  <span>{doctor.experience} years of experience</span>
                </li>
                <li className="flex items-start gap-2">
                  <Languages size={18} className="mt-1 shrink-0 text-brand-700" />
                  <span>{(doctor.languages || []).join(", ")}</span>
                </li>
                <li className="flex items-start gap-2">
                  <Hospital size={18} className="mt-1 shrink-0 text-brand-700" />
                  <span>
                    {doctor.clinic}, {doctor.area}, {doctor.city}
                  </span>
                </li>
              </ul>

              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 text-base font-semibold">
                {doctor.reviews ? (
                  <span className="flex items-center gap-1 text-amber-500">
                    <Star size={17} fill="currentColor" />
                    {doctor.rating}
                    <span className="font-normal text-slate-500">
                      ({doctor.reviews} reviews)
                    </span>
                  </span>
                ) : (
                  <span className="rounded-full bg-brand-50 px-3 py-0.5 text-brand-800">
                    New on NearBy Doctors
                  </span>
                )}

                {typeof doctor.distance === "number" && (
                  <span className="flex items-center gap-1 text-brand-800">
                    <Navigation size={17} />
                    {doctor.distance.toFixed(1)} km from your location
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Doctor information - vertical sections */}
          <DoctorInformation doctor={doctor} content={content} />
        </div>

        {/* RIGHT SIDE - stays as before */}
        <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <div className="card p-5 sm:p-6">
            <p className="flex items-center gap-2 font-semibold text-slate-600">
              <Wallet size={20} className="text-brand-700" />
              Consultation Fee
            </p>

            <p className="mt-2 text-3xl font-extrabold text-navy">
              ₹{doctor.fee}
            </p>

            <p className="mt-4 flex items-start gap-2 text-sm leading-6 text-slate-600">
              <Clock3 size={19} className="mt-1 shrink-0 text-brand-700" />
              <span>{doctor.timings}</span>
            </p>

            <Link
              to={`/appointment?doctor=${doctor.id}`}
              className="btn-primary mt-5 flex w-full items-center justify-center gap-2 px-4 py-2.5"
            >
              <CalendarDays size={18} />
              Book Appointment
            </Link>

            <a
              href={site.phoneHref}
              className="btn-outline mt-3 flex w-full items-center justify-center gap-2 px-4 py-2.5"
            >
              <PhoneCall size={18} />
              Call Now
            </a>

            <ClinicLocation doctor={doctor} />
          </div>
        </aside>
      </div>

      {/* MEDIA SLIDERS */}
      <div className="mt-12 min-w-0 space-y-12">
        <DoctorMediaCarousel
          title="Videos by Doctor"
          subtitle={`Health education and guidance from ${doctor.name}`}
          items={content.videos || []}
        />

        

{/* DOCTOR'S BLOGS */}
<section className="min-w-0">
  <div className="mb-6 text-center">
    <h2 className="text-2xl font-extrabold text-navy sm:text-3xl">
      Doctor's Blogs
    </h2>
    <p className="mt-2 text-sm text-slate-500 sm:text-base">
      Health articles and educational content by {doctor.name}
    </p>
  </div>

  {doctorBlogs.length > 0 ? (
  <div
  className="mx-auto grid w-full justify-center gap-5 sm:grid-cols-2 xl:grid-cols-4"
  style={{
    gridTemplateColumns:
      doctorBlogs.length === 1
        ? "minmax(260px, 280px)"
        : doctorBlogs.length === 2
        ? "repeat(2, minmax(260px, 340px))"
        : doctorBlogs.length === 3
        ? "repeat(3, minmax(220px, 360px))"
        : undefined,
  }}
>
    {doctorBlogs.map((blog) => (
      <article
        key={blog.slug}
        className="group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:-translate-y-1 hover:shadow-soft"
      >
        <Link to={`/blogs/${blog.slug}`} className="overflow-hidden">
          <img
            src={blog.image || "/images/blog-placeholder.jpg"}
            alt={blog.title}
            className="h-48 w-full bg-brand-100 object-cover transition duration-300 group-hover:scale-105"
          />
        </Link>

        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold text-brand-700">
              {blog.specialityName || blog.category}
            </p>

            <p className="shrink-0 text-xs text-slate-500">
              {blog.date}
            </p>
          </div>

          <Link to={`/blogs/${blog.slug}`}>
            <h3 className="mt-2 text-lg font-bold leading-7 text-navy">
              {blog.title}
            </h3>
          </Link>

          <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">
            {blog.summary}
          </p>

          <div className="mt-auto flex items-end justify-between gap-3 border-t border-slate-100 pt-4 mt-5">
            <div className="text-xs leading-5 text-slate-500">
              <p className="font-semibold text-navy">
                By {blog.doctorName}
              </p>
            </div>

            <Link
              to={`/blogs/${blog.slug}`}
              className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-brand-700 hover:text-brand-900"
            >
              Read <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </article>
    ))}
  </div>
) : (
  <p className="rounded-xl bg-brand-50 p-6 text-center text-slate-500">
    No blogs available for this doctor yet.
  </p>
)}
</section>



        <DoctorMediaCarousel
          title="Patient Testimonials"
          subtitle="Patient stories and experiences"
          items={content.testimonials || []}
        />
      </div>

      {/* SIMILAR DOCTORS */}
      {similar.length > 0 && (
        <div className="mt-14">
          <h2 className="text-center text-2xl font-extrabold text-navy">
            Similar Doctors
          </h2>
          <p className="mt-2 text-center text-slate-500">
            Other doctors in {specialityName(doctor.speciality)}
          </p>

          <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {similar.map((d) => (
              <DoctorCard key={d.id} doctor={d} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}















// import { Link, useParams } from "react-router-dom";
// import {
//   BadgeCheck,
//   CalendarDays,
//   CheckCircle2,
//   Clock3,
//   ExternalLink,
//   GraduationCap,
//   Hospital,
//   Languages,
//   MapPin,
//   Navigation,
//   PhoneCall,
//   Star,
//   Stethoscope,
//   Wallet,
//   Award,
//   BookOpen,
//   BriefcaseMedical,
//   ArrowRight,
// } from "lucide-react";

// import DoctorAvatar from "../components/DoctorAvatar";
// import DoctorCard, { specialityName } from "../components/DoctorCard";
// import DoctorMediaCarousel from "../components/DoctorMediaCarousel";
// import { useLocationContext } from "../context/LocationContext";
// import { getDoctorProfileContent } from "../data/doctors";
// import { getDoctorBlogPosts } from "../data/blogs";
// import { site } from "../data/site";

// function InformationSection({ title, icon: Icon, children }) {
//   return (
//     <section className="border-b border-slate-200 py-6 last:border-b-0">
//       <h3 className="flex items-center gap-3 text-lg font-bold text-navy sm:text-xl">
//         {Icon && <Icon size={21} className="shrink-0 text-brand-700" />}
//         {title}
//       </h3>
//       <div className="mt-4 pl-0 sm:pl-8">{children}</div>
//     </section>
//   );
// }

// function DoctorInformation({ doctor, content }) {
//   return (
//     <section className="mt-8 min-w-0">
//       <h2 className="mb-3 text-center text-2xl font-extrabold text-navy sm:text-3xl">
//         Doctor Information
//       </h2>
//       <p className="mb-6 text-center text-sm text-slate-500">
//         Professional details, qualifications and areas of expertise
//       </p>

//       <div>
//         <InformationSection title="Qualification" icon={GraduationCap}>
//           <p className="leading-7 text-slate-600">
//             {doctor.qualification || "Qualification details will be updated soon."}
//           </p>
//         </InformationSection>

//         <InformationSection title={`About ${doctor.name}`} icon={Stethoscope}>
//           <p className="whitespace-pre-line leading-8 text-slate-600">
//             {doctor.about || "Doctor profile information will be updated soon."}
//           </p>
//         </InformationSection>

//         <InformationSection title="Services" icon={CheckCircle2}>
//           {doctor.services?.length ? (
//             <ul className="space-y-3">
//               {doctor.services.map((service) => (
//                 <li key={service} className="flex items-start gap-3 text-slate-600">
//                   <CheckCircle2
//                     size={19}
//                     className="mt-1 shrink-0 text-brand-600"
//                   />
//                   <span className="leading-7">{service}</span>
//                 </li>
//               ))}
//             </ul>
//           ) : (
//             <p className="text-slate-500">Services will be updated soon.</p>
//           )}
//         </InformationSection>

//         <InformationSection title="Experience" icon={BriefcaseMedical}>
//           <p className="text-slate-700">
//             <span className="text-2xl font-extrabold text-brand-700">
//               {doctor.experience}
//             </span>{" "}
//             years of professional experience
//           </p>
//           <div className="mt-4">
//             <h4 className="font-semibold text-navy">Languages Spoken</h4>
//             <ul className="mt-2 space-y-2">
//               {(doctor.languages || []).map((language) => (
//                 <li key={language} className="flex items-center gap-2 text-slate-600">
//                   <Languages size={17} className="text-brand-700" />
//                   {language}
//                 </li>
//               ))}
//             </ul>
//           </div>
//         </InformationSection>

//         <InformationSection title="Field of Expertise" icon={Award}>
//           {content.expertise?.length ? (
//             <ul className="space-y-3">
//               {content.expertise.map((item) => (
//                 <li key={item} className="flex items-start gap-3 text-slate-600">
//                   <CheckCircle2
//                     size={19}
//                     className="mt-1 shrink-0 text-brand-600"
//                   />
//                   <span className="leading-7">{item}</span>
//                 </li>
//               ))}
//             </ul>
//           ) : (
//             <p className="text-slate-500">Expertise details will be updated soon.</p>
//           )}
//         </InformationSection>

//         <InformationSection title="Research & Publications" icon={BookOpen}>
//           {content.research?.length ? (
//             <ul className="space-y-3">
//               {content.research.map((item, index) => (
//                 <li key={index} className="flex items-start gap-3 text-slate-600">
//                   <BookOpen size={18} className="mt-1 shrink-0 text-brand-700" />
//                   <span className="leading-7">{item}</span>
//                 </li>
//               ))}
//             </ul>
//           ) : (
//             <p className="text-slate-500">
//               Research and publication details will be updated soon.
//             </p>
//           )}
//         </InformationSection>

//         <InformationSection title="Certifications & Memberships" icon={BadgeCheck}>
//           {content.certifications?.length ? (
//             <ul className="space-y-3">
//               {content.certifications.map((item, index) => (
//                 <li key={index} className="flex items-start gap-3 text-slate-600">
//                   <BadgeCheck
//                     size={19}
//                     className="mt-1 shrink-0 text-brand-700"
//                   />
//                   <span className="leading-7">{item}</span>
//                 </li>
//               ))}
//             </ul>
//           ) : (
//             <p className="text-slate-500">
//               Certification and membership details will be updated soon.
//             </p>
//           )}
//         </InformationSection>
//       </div>
//     </section>
//   );
// }

// function ClinicLocation({ doctor }) {
//   const hasCoordinates =
//     Number.isFinite(Number(doctor.lat)) &&
//     Number.isFinite(Number(doctor.lng)) &&
//     doctor.lat !== null &&
//     doctor.lng !== null;

//   const bbox = hasCoordinates
//     ? `${Number(doctor.lng) - 0.01},${Number(doctor.lat) - 0.006},${Number(doctor.lng) + 0.01},${Number(doctor.lat) + 0.006}`
//     : "";

//   const mapSrc = hasCoordinates
//     ? `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${doctor.lat},${doctor.lng}`
//     : "";

//   const directions = hasCoordinates
//     ? `https://www.google.com/maps/dir/?api=1&destination=${doctor.lat},${doctor.lng}`
//     : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
//         `${doctor.address || doctor.clinic}, ${doctor.area || ""}, ${doctor.city || ""}`
//       )}`;

//   return (
//     <div className="mt-6 border-t border-slate-200 pt-6">
//       <h3 className="flex items-center gap-2 text-xl font-extrabold text-navy">
//         <MapPin size={22} className="text-brand-700" />
//         Clinic Location
//       </h3>

//       <p className="mt-4 flex items-start gap-3 leading-7 text-slate-600">
//         <Hospital size={20} className="mt-1 shrink-0 text-brand-700" />
//         <span>
//           <span className="block font-bold text-navy">{doctor.clinic}</span>
//           {doctor.address}, {doctor.area}, {doctor.city}
//         </span>
//       </p>

//       {hasCoordinates ? (
//         <iframe
//           title={`Map of ${doctor.clinic}`}
//           src={mapSrc}
//           loading="lazy"
//           className="mt-4 h-52 w-full rounded-xl border-0 bg-brand-50"
//           referrerPolicy="no-referrer-when-downgrade"
//         />
//       ) : (
//         <div className="mt-4 grid h-36 place-items-center rounded-xl bg-brand-50 p-4 text-center text-sm text-slate-600">
//           Map coordinates are not available for this clinic.
//         </div>
//       )}

//       <a
//         href={directions}
//         target="_blank"
//         rel="noreferrer"
//         className="btn-outline mt-4 flex w-full items-center justify-center gap-2 px-4 py-2.5"
//       >
//         <Navigation size={18} />
//         Get Directions
//         <ExternalLink size={15} />
//       </a>
//     </div>
//   );
// }

// export default function DoctorDetails() {
//   const { id } = useParams();
//   const { doctors, doctorsLoading } = useLocationContext();

//   const doctor = doctors.find((d) => String(d.id) === String(id));

//   if (doctorsLoading) {
//     return (
//       <section className="container-x py-24 text-center text-slate-600">
//         Loading doctor profile...
//       </section>
//     );
//   }

//   if (!doctor) {
//     return (
//       <section className="container-x py-24 text-center">
//         <h1 className="text-3xl font-extrabold text-navy">Doctor not found</h1>
//         <p className="mt-3 text-slate-600">
//           This profile is not available.
//         </p>
//         <Link to="/doctors" className="btn-primary mt-6">
//           Back to doctors
//         </Link>
//       </section>
//     );
//   }

//   const content = getDoctorProfileContent(doctor);
//   const doctorBlogs = getDoctorBlogPosts([doctor]).slice(0, 2);

//   const similar = doctors
//     .filter(
//       (d) =>
//         d.speciality === doctor.speciality &&
//         String(d.id) !== String(doctor.id)
//     )
//     .slice(0, 4);

//   return (
//     <section className="container-x py-8 sm:py-10">
//       <div className="grid min-w-0 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_360px]">
//         {/* LEFT SIDE */}
//         <div className="min-w-0">
//           {/* Doctor profile card */}
//           {/* <div className="card flex min-w-0 flex-col gap-5 p-5 sm:flex-row sm:items-start sm:p-6">
//             <DoctorAvatar
//               doctor={doctor}
//               className="h-32 w-32 sm:h-36 sm:w-36"
//             /> */}
//             <div className="card flex min-w-0 flex-col gap-5 p-5 sm:flex-row sm:items-stretch sm:p-6">
//               <DoctorAvatar
//                 doctor={doctor}
//                 className="h-[280px] w-full sm:h-auto sm:w-[260px] sm:self-stretch"
//               />

//             <div className="min-w-0 flex-1 py-2 sm:py-3">
//              <h1 className="flex flex-wrap items-center gap-2 text-2xl font-extrabold text-navy sm:text-3xl">
//                 {doctor.name}
//                 <BadgeCheck size={22} className="shrink-0 text-brand-600" />
//               </h1>

//               <p className="mt-1 font-bold text-brand-700">
//                 {specialityName(doctor.speciality)} Specialist
//               </p>

//               <ul className="mt-5 space-y-4 text-base leading-7 text-slate-600">
//                 <li className="flex items-start gap-2">
//                   <Stethoscope size={18} className="mt-1 shrink-0 text-brand-700" />
//                   <span>{doctor.qualification}</span>
//                 </li>
//                 <li className="flex items-start gap-2">
//                   <Clock3 size={18} className="mt-1 shrink-0 text-brand-700" />
//                   <span>{doctor.experience} years of experience</span>
//                 </li>
//                 <li className="flex items-start gap-2">
//                   <Languages size={18} className="mt-1 shrink-0 text-brand-700" />
//                   <span>{(doctor.languages || []).join(", ")}</span>
//                 </li>
//                 <li className="flex items-start gap-2">
//                   <Hospital size={18} className="mt-1 shrink-0 text-brand-700" />
//                   <span>
//                     {doctor.clinic}, {doctor.area}, {doctor.city}
//                   </span>
//                 </li>
//               </ul>

//               <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 text-base font-semibold">
//                 <span className="flex items-center gap-1 text-amber-500">
//                   <Star size={17} fill="currentColor" />
//                   {doctor.rating}
//                   <span className="font-normal text-slate-500">
//                     ({doctor.reviews} reviews)
//                   </span>
//                 </span>

//                 {typeof doctor.distance === "number" && (
//                   <span className="flex items-center gap-1 text-brand-800">
//                     <Navigation size={17} />
//                     {doctor.distance.toFixed(1)} km from your location
//                   </span>
//                 )}
//               </div>
//             </div>
//           </div>

//           {/* Doctor information - vertical sections */}
//           <DoctorInformation doctor={doctor} content={content} />
//         </div>

//         {/* RIGHT SIDE - stays as before */}
//         <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
//           <div className="card p-5 sm:p-6">
//             <p className="flex items-center gap-2 font-semibold text-slate-600">
//               <Wallet size={20} className="text-brand-700" />
//               Consultation Fee
//             </p>

//             <p className="mt-2 text-3xl font-extrabold text-navy">
//               ₹{doctor.fee}
//             </p>

//             <p className="mt-4 flex items-start gap-2 text-sm leading-6 text-slate-600">
//               <Clock3 size={19} className="mt-1 shrink-0 text-brand-700" />
//               <span>{doctor.timings}</span>
//             </p>

//             <Link
//               to={`/appointment?doctor=${doctor.id}`}
//               className="btn-primary mt-5 flex w-full items-center justify-center gap-2 px-4 py-2.5"
//             >
//               <CalendarDays size={18} />
//               Book Appointment
//             </Link>

//             <a
//               href={site.phoneHref}
//               className="btn-outline mt-3 flex w-full items-center justify-center gap-2 px-4 py-2.5"
//             >
//               <PhoneCall size={18} />
//               Call Now
//             </a>

//             <ClinicLocation doctor={doctor} />
//           </div>
//         </aside>
//       </div>

//       {/* MEDIA SLIDERS */}
//       <div className="mt-12 min-w-0 space-y-12">
//         <DoctorMediaCarousel
//           title="Videos by Doctor"
//           subtitle={`Health education and guidance from ${doctor.name}`}
//           items={content.videos || []}
//         />

        

// {/* DOCTOR'S BLOGS */}
// <section className="min-w-0">
//   <div className="mb-6 text-center">
//     <h2 className="text-2xl font-extrabold text-navy sm:text-3xl">
//       Doctor's Blogs
//     </h2>
//     <p className="mt-2 text-sm text-slate-500 sm:text-base">
//       Health articles and educational content by {doctor.name}
//     </p>
//   </div>

//   {doctorBlogs.length > 0 ? (
//   <div
//   className="mx-auto grid w-full justify-center gap-5 sm:grid-cols-2 xl:grid-cols-4"
//   style={{
//     gridTemplateColumns:
//       doctorBlogs.length === 1
//         ? "minmax(260px, 280px)"
//         : doctorBlogs.length === 2
//         ? "repeat(2, minmax(260px, 340px))"
//         : doctorBlogs.length === 3
//         ? "repeat(3, minmax(220px, 360px))"
//         : undefined,
//   }}
// >
//     {doctorBlogs.map((blog) => (
//       <article
//         key={blog.slug}
//         className="group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:-translate-y-1 hover:shadow-soft"
//       >
//         <Link to={`/blogs/${blog.slug}`} className="overflow-hidden">
//           <img
//             src={blog.image || "/images/blog-placeholder.jpg"}
//             alt={blog.title}
//             className="h-48 w-full bg-brand-100 object-cover transition duration-300 group-hover:scale-105"
//           />
//         </Link>

//         <div className="flex flex-1 flex-col p-5">
//           <div className="flex items-center justify-between gap-2">
//             <p className="text-sm font-semibold text-brand-700">
//               {blog.specialityName || blog.category}
//             </p>

//             <p className="shrink-0 text-xs text-slate-500">
//               {blog.date}
//             </p>
//           </div>

//           <Link to={`/blogs/${blog.slug}`}>
//             <h3 className="mt-2 text-lg font-bold leading-7 text-navy">
//               {blog.title}
//             </h3>
//           </Link>

//           <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">
//             {blog.summary}
//           </p>

//           <div className="mt-auto flex items-end justify-between gap-3 border-t border-slate-100 pt-4 mt-5">
//             <div className="text-xs leading-5 text-slate-500">
//               <p className="font-semibold text-navy">
//                 By {blog.doctorName}
//               </p>
//             </div>

//             <Link
//               to={`/blogs/${blog.slug}`}
//               className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-brand-700 hover:text-brand-900"
//             >
//               Read <ArrowRight size={16} />
//             </Link>
//           </div>
//         </div>
//       </article>
//     ))}
//   </div>
// ) : (
//   <p className="rounded-xl bg-brand-50 p-6 text-center text-slate-500">
//     No blogs available for this doctor yet.
//   </p>
// )}
// </section>



//         <DoctorMediaCarousel
//           title="Patient Testimonials"
//           subtitle="Patient stories and experiences"
//           items={content.testimonials || []}
//         />
//       </div>

//       {/* SIMILAR DOCTORS */}
//       {similar.length > 0 && (
//         <div className="mt-14">
//           <h2 className="text-center text-2xl font-extrabold text-navy">
//             Similar Doctors
//           </h2>
//           <p className="mt-2 text-center text-slate-500">
//             Other doctors in {specialityName(doctor.speciality)}
//           </p>

//           <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
//             {similar.map((d) => (
//               <DoctorCard key={d.id} doctor={d} />
//             ))}
//           </div>
//         </div>
//       )}
//     </section>
//   );
// }




