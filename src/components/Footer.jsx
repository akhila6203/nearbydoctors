import { Link } from "react-router-dom";
import {
  Facebook,
  Instagram,
  Linkedin,
  Mail,
  Twitter,
  Youtube,
} from "lucide-react";
import { mainLinks, site } from "../data/site";
import { specialities } from "../data/specialities";

// 2nd column: Quick Links
//  - "Specialities" is left out (it has its own column)
//  - the extra "Blogs" link is left out (the "Resources" menu already opens the blogs page)
//  - duplicates are removed automatically
const quickLinks = [
  ...mainLinks.filter((l) => l.to !== "/specialities"),
  { label: "Appointments", to: "/appointment" },
].filter((link, index, all) => all.findIndex((x) => x.to === link.to) === index);

// 4th column: Legal & Support  (change the "to" of any link here)
const legalLinks = [
  { label: "Privacy Policy", to: "/privacy" },
  { label: "Terms & Conditions", to: "/terms" },
  { label: "Medical Disclaimer", to: "/medical-disclaimer" },
  { label: "Help & Support Center", to: "/help" },
  {
    label: "Developers & Technical Integrations",
    to: "/developers",
  },
];

// 5th column: social media icons (put your real page links in href)
const socials = [
  { label: "Facebook", icon: Facebook, href: "#" },
  { label: "Twitter", icon: Twitter, href: "#" },
  { label: "YouTube", icon: Youtube, href: "#" },
  { label: "Instagram", icon: Instagram, href: "#" },
  { label: "LinkedIn", icon: Linkedin, href: "#" },
];

const linkClass = "transition hover:text-brand-300";

export default function Footer() {
  return (
    <footer className="bg-navy text-white">
      {/* 5 columns: first and last are equal and wider, the 3 middle ones are equal */}
      <div className="container-x grid grid-cols-2 gap-x-6 gap-y-10 py-14 lg:grid-cols-[1.7fr_1fr_1fr_1fr_1.7fr] lg:gap-x-8 xl:gap-x-12">
        {/* 1 - Logo + about */}
        <div className="col-span-2 lg:col-span-1">
          <Link to="/">
            <img
              src="/images/footer-logo.png"
              alt="NearBy Doctors"
              className="h-[104px] w-auto max-w-full object-contain"
            />
          </Link>

          <p className="mt-5 max-w-sm leading-7 text-white/75 lg:max-w-md">
            NearBy Doctors helps you find trusted doctors and clinics around
            your current or preferred location, and book appointments in a few
            clicks.
          </p>
        </div>

        {/* 2 - Quick Links */}
        <div>
          <h3 className="text-lg font-bold text-white">Quick Links</h3>
          <ul className="mt-5 grid gap-3 text-white/75">
            {quickLinks.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className={linkClass}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* 3 - Specialities */}
        <div>
          <h3 className="text-lg font-bold text-white">Specialities</h3>
          <ul className="mt-5 grid gap-3 text-white/75">
            {specialities.slice(0, 8).map((s) => (
              <li key={s.slug}>
                <Link to={`/doctors?speciality=${s.slug}`} className={linkClass}>
                  {s.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* 4 - Legal & Support */}
        <div>
          <h3 className="text-lg font-bold text-white">Legal &amp; Support</h3>
          <ul className="mt-5 grid gap-3 text-white/75">
            {legalLinks.map((l) => (
              <li key={l.label}>
                <Link to={l.to} className={linkClass}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* 5 - Get in Touch (email, then social icons) */}
        <div>
          <h3 className="text-lg font-bold text-white">Get in Touch</h3>
          <ul className="mt-5 grid gap-4 text-white/75">
            <li className="flex items-start gap-3">
              <Mail size={20} className="mt-1 shrink-0 text-brand-400" />
              <a
                href={`mailto:${site.email}`}
                className="break-all hover:text-brand-300"
              >
                {site.email}
              </a>
            </li>
          </ul>

          <div className="mt-6 flex flex-wrap gap-2 xl:gap-3">
            {socials.map(({ label, icon: Icon, href }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                target="_blank"
                rel="noopener noreferrer"
                className="grid h-9 w-9 place-items-center rounded-full bg-white/10 transition hover:bg-brand-500 xl:h-10 xl:w-10"
              >
                <Icon size={18} />
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* bottom bar (Privacy / Terms links moved to the Legal & Support column) */}
      <div className="border-t border-white/10">
        <div className="container-x py-5 text-center text-white/60 md:text-left">
          © {new Date().getFullYear()} NearBy Doctors. All rights reserved.
        </div>
      </div>
    </footer>
  );
}










// import { Link } from "react-router-dom";
// import {
//   Facebook,
//   Instagram,
//   Linkedin,
//   Mail,
//   MapPin,
//   Phone,
//   Twitter,
//   Youtube,
// } from "lucide-react";
// import { mainLinks, resourceLinks, site } from "../data/site";
// import { specialities } from "../data/specialities";

// export default function Footer() {
//   return (
//     <footer className="bg-navy text-white">
//       <div className="container-x grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
//         <div>
//           {/* <Link to="/">
//             <img
//               src="/images/nearby-doctors-logo.png"
//               alt="NearBy Doctors"
//               className="h-14 w-auto rounded-xl bg-white p-1.5"
//             />
//           </Link> */}

// <Link to="/">
//   <img
//     src="/images/nearby-doctors-logo.png"
//     alt="NearBy Doctors"
//     className="h-20 w-auto max-w-full object-contain"
//   />
// </Link>

//           <p className="mt-5 max-w-sm leading-7 text-white/75">
//             NearBy Doctors helps you find trusted doctors and clinics around
//             your current or preferred location, and book appointments in a few
//             clicks.
//           </p>
//           <div className="mt-5 flex gap-3">
//             {[Facebook, Twitter, Youtube, Instagram, Linkedin].map(
//               (Icon, i) => (
//                 <a
//                   key={i}
//                   href="#"
//                   aria-label="Social link"
//                   className="grid h-10 w-10 place-items-center rounded-full bg-white/10 transition hover:bg-brand-500"
//                 >
//                   <Icon size={19} />
//                 </a>
//               ),
//             )}
//           </div>
//         </div>

//         <div>
//           <h3 className="text-lg font-bold text-white">Quick Links</h3>
//           <ul className="mt-5 grid gap-3 text-white/75">
//             {mainLinks.map((l) => (
//               <li key={l.label}>
//                 <Link to={l.to} className="transition hover:text-brand-300">
//                   {l.label}
//                 </Link>
//               </li>
//             ))}
//             <li>
//               <Link
//                 to="/appointment"
//                 className="transition hover:text-brand-300"
//               >
//                 Appointments
//               </Link>
//             </li>
//             {resourceLinks.map((l) => (
//               <li key={l.label}>
//                 <Link to={l.to} className="transition hover:text-brand-300">
//                   {l.label}
//                 </Link>
//               </li>
//             ))}
//           </ul>
//         </div>

//         <div>
//           <h3 className="text-lg font-bold text-white">Specialities</h3>
//           <ul className="mt-5 grid gap-3 text-white/75">
//             {specialities.slice(0, 8).map((s) => (
//               <li key={s.slug}>
//                 <Link
//                   to={`/doctors?speciality=${s.slug}`}
//                   className="transition hover:text-brand-300"
//                 >
//                   {s.name}
//                 </Link>
//               </li>
//             ))}
//           </ul>
//         </div>

//         <div>
//           <h3 className="text-lg font-bold text-white">Get in Touch</h3>
//           <ul className="mt-5 grid gap-4 text-white/75">
//             <li className="flex items-start gap-3">
//               <Phone size={20} className="mt-1 shrink-0 text-brand-400" />
//               <a href={site.phoneHref} className="hover:text-brand-300">
//                 {site.phone}
//               </a>
//             </li>
//             <li className="flex items-start gap-3">
//               <Mail size={20} className="mt-1 shrink-0 text-brand-400" />
//               <a
//                 href={`mailto:${site.email}`}
//                 className="break-all hover:text-brand-300"
//               >
//                 {site.email}
//               </a>
//             </li>
//             <li className="flex items-start gap-3">
//               <MapPin size={20} className="mt-1 shrink-0 text-brand-400" />
//               {site.address}
//             </li>
//           </ul>
//         </div>
//       </div>
//       <div className="border-t border-white/10">
//         <div className="container-x flex flex-col gap-2 py-5 text-white/60 md:flex-row md:items-center md:justify-between">
//           <span>
//             © {new Date().getFullYear()} NearBy Doctors. All rights reserved.
//           </span>
//           <span className="flex flex-wrap items-center gap-x-3">
//             <Link to="/privacy" className="hover:text-brand-300">
//               Privacy Policy
//             </Link>
//             <span aria-hidden="true">·</span>
//             <Link to="/terms" className="hover:text-brand-300">
//               Terms & Conditions
//             </Link>
//           </span>
//         </div>
//       </div>
//     </footer>
//   );
// }
