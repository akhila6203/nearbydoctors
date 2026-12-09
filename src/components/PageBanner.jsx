import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";

export default function PageBanner({ title, subtitle, crumbs = [] }) {
  return (
    <section className="hero-surface border-b border-brand-100">
      <div className="container-x py-4 lg:py-6">
        <nav className="flex flex-wrap items-center gap-1 text-slate-600" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-brand-700">Home</Link>
          {crumbs.map((c) => (
            <span key={c.label} className="flex items-center gap-1">
              <ChevronRight size={16} />
              {c.to ? <Link to={c.to} className="hover:text-brand-700">{c.label}</Link> : <span className="font-semibold text-brand-800">{c.label}</span>}
            </span>
          ))}
        </nav>
        <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl lg:text-5xl">{title}</h1>
        {subtitle && <p className="mt-3 max-w-2xl text-lg text-slate-600">{subtitle}</p>}
      </div>
    </section>
  );
}











// import { Link } from "react-router-dom";
// import { ChevronRight } from "lucide-react";

// export default function PageBanner({ title, subtitle, crumbs = [] }) {
//   return (
//     <section className="hero-surface border-b border-brand-100">
//       <div className="container-x py-4 lg:py-6">
//         <nav className="flex flex-wrap items-center gap-1 text-slate-600" aria-label="Breadcrumb">
//           <Link to="/" className="hover:text-brand-700">Home</Link>
//           {crumbs.map((c) => (
//             <span key={c.label} className="flex items-center gap-1">
//               <ChevronRight size={16} />
//               {c.to ? <Link to={c.to} className="hover:text-brand-700">{c.label}</Link> : <span className="font-semibold text-brand-800">{c.label}</span>}
//             </span>
//           ))}
//         </nav>
//         <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl lg:text-5xl">{title}</h1>
//         {subtitle && <p className="mt-3 max-w-2xl text-lg text-slate-600">{subtitle}</p>}
//       </div>
//     </section>
//   );
// }

