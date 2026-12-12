import { Link } from "react-router-dom";
import { ArrowRight, FileUp, ShieldCheck, Stethoscope, FileText } from "lucide-react";
import { medicalSpecialities } from "../../data/secondOpinion";

/** HOME PAGE section: Second Opinion. Services + "from" prices come from src/data/secondOpinion.js */
const FEATURED = ["cardiology", "orthopaedics", "oncology", "neurology"];

const HOW = [
  { icon: FileUp, title: "Share your reports", text: "Upload scans, reports and prescriptions." },
  { icon: Stethoscope, title: "Specialist reviews", text: "A specialist studies your case independently." },
  { icon: FileText, title: "Get a clear opinion", text: "Understand your options before you decide." },
];

export default function HomeSecondOpinion() {
  const services = FEATURED.map((slug) => medicalSpecialities.find((item) => item.slug === slug)).filter(Boolean);

  return (
    <section className="container-x py-12 sm:py-14">
      <div className="overflow-hidden rounded-[28px] border border-brand-100 bg-gradient-to-br from-[#eaf7f2] via-white to-[#e6f5fc]">
        <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:p-12">
          {/* left: message */}
          <div className="flex flex-col justify-center">
            <p className="inline-flex w-fit items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-brand-700 shadow-sm">
              <ShieldCheck size={15} /> Second opinion
            </p>
            <h2 className="mt-4 text-2xl font-extrabold leading-tight text-navy sm:text-3xl lg:text-4xl">
              Not sure about your diagnosis or treatment plan?
            </h2>
            <p className="mt-3 max-w-xl leading-7 text-slate-600">
              A second opinion helps you decide with confidence. Share your reports and let an independent specialist review your case, especially before surgery or a long treatment.
            </p>

            <ul className="mt-6 grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
              {HOW.map(({ icon: Icon, title, text }, index) => (
                <li key={title} className="flex items-start gap-3 rounded-2xl bg-white/80 p-3 shadow-sm sm:flex-col lg:flex-row xl:flex-col">
                  <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
                    <Icon size={20} />
                    <span className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-[#002757] text-[10px] font-bold text-white">{index + 1}</span>
                  </span>
                  <span>
                    <span className="block font-bold leading-snug text-navy">{title}</span>
                    <span className="block text-sm text-slate-600">{text}</span>
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link to="/second-opinion" className="btn-primary">Get a second opinion <ArrowRight size={18} /></Link>
              <Link to="/second-opinion/all" className="btn-outline">View all services</Link>
            </div>
          </div>

          {/* right: popular services */}
          <div>
            <p className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-500">Popular opinions</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {services.map((item) => (
                <Link
                  key={item.slug}
                  to={`/second-opinion/${item.slug}`}
                  className="group flex flex-col rounded-2xl border border-slate-100 bg-white p-4 shadow-card transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-soft"
                >
                  <h3 className="text-lg font-bold text-navy">{item.name}</h3>
                  <p className="mt-1 line-clamp-2 flex-1 text-sm leading-6 text-slate-600">{item.text}</p>
                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-sm">
                    {item.price > 0 ? <span className="font-semibold text-brand-800">From ₹{item.price.toLocaleString("en-IN")}</span> : <span />}
                    <span className="inline-flex items-center gap-1 font-bold text-brand-700 group-hover:gap-2">Know more <ArrowRight size={15} /></span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
