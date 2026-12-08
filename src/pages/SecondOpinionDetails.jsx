import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowRight, CheckCircle2, ChevronDown, FileUp } from "lucide-react";
import PageBanner from "../components/PageBanner";
import ServiceCard, { ServiceIcon } from "../components/ServiceCard";
import SecondOpinionPopup from "../components/SecondOpinionPopup";
import useRequireLogin from "../components/useRequireLogin";
import {
  allSecondOpinionServices, faqs, getSecondOpinionService, groupLabels, howItWorks, whatToUpload,
} from "../data/secondOpinion";

/** /second-opinion/:slug  -> details of one speciality */
export default function SecondOpinionDetails() {
  const { slug } = useParams();
  const item = getSecondOpinionService(slug);
  const requireLogin = useRequireLogin();
  const [popup, setPopup] = useState({ open: false, service: null });

  const openFor = (service) =>
    requireLogin(() => setPopup({ open: true, service }), "Please login to get a second opinion.");

  if (!item) {
    return (
      <section className="container-x py-20 text-center">
        <h1 className="text-3xl font-extrabold">Service not found</h1>
        <p className="mt-2 text-slate-600">We could not find this speciality.</p>
        <Link to="/second-opinion/all" className="btn-primary mt-6">View all services</Link>
      </section>
    );
  }

  const related = allSecondOpinionServices.filter((x) => x.group === item.group && x.slug !== item.slug).slice(0, 4);

  return (
    <>
      <PageBanner
        title={`${item.name} Second Opinion`}
        subtitle={item.text}
        crumbs={[
          { label: "Second Opinion", to: "/second-opinion" },
          { label: groupLabels[item.group], to: `/second-opinion/all?group=${item.group}` },
          { label: item.name },
        ]}
      />

      <section className="container-x grid gap-8 py-8 lg:grid-cols-[1fr_340px] lg:py-12">
        {/* left: content */}
        <div className="grid min-w-0 content-start gap-8">
          <div className="card p-5 sm:p-7">
            <h2 className="text-2xl font-extrabold text-navy">What our specialists review</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {item.covers.map((cover) => (
                <li key={cover} className="flex items-start gap-2 text-slate-700">
                  <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-brand-600" /> {cover}
                </li>
              ))}
            </ul>
          </div>

          <div className="card p-5 sm:p-7">
            <h2 className="flex items-center gap-2 text-2xl font-extrabold text-navy">
              <FileUp size={24} className="text-sky-700" /> What to upload
            </h2>
            <ul className="mt-4 grid gap-2 text-slate-700">
              {whatToUpload[item.group].map((line) => (
                <li key={line} className="flex items-start gap-2">
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-brand-600" /> {line}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-slate-500">Images, PDFs and documents are all accepted, any number of files.</p>
          </div>

          <div className="card p-5 sm:p-7">
            <h2 className="text-2xl font-extrabold text-navy">How it works</h2>
            <ol className="mt-4 grid gap-4 sm:grid-cols-2">
              {howItWorks.map((step, index) => (
                <li key={step.title} className="flex gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-700 font-bold text-white">{index + 1}</span>
                  <span>
                    <b className="block text-navy">{step.title}</b>
                    <span className="text-slate-600">{step.text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <div className="card p-5 sm:p-7">
            <h2 className="text-2xl font-extrabold text-navy">Common questions</h2>
            <div className="mt-3 divide-y divide-slate-100">
              {faqs.map((faq) => (
                <details key={faq.q} className="group py-3">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-semibold text-navy">
                    {faq.q}
                    <ChevronDown size={20} className="shrink-0 transition group-open:rotate-180" />
                  </summary>
                  <p className="mt-2 text-slate-600">{faq.a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>

        {/* right: sticky action card */}
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="card p-5 sm:p-6">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-700">
              <ServiceIcon name={item.icon} size={30} />
            </span>
            <h3 className="mt-3 text-xl font-bold text-navy">{item.name}</h3>
            {item.price > 0 && (
              <p className="mt-1 text-slate-600">
                Starting from <b className="text-2xl text-brand-800">₹{item.price.toLocaleString("en-IN")}</b>
              </p>
            )}
            <button onClick={() => openFor(item)} className="btn-primary mt-4 w-full">
              Get a second opinion <ArrowRight size={19} />
            </button>
            <Link to="/request-quote" className="btn-outline mt-3 w-full">Request a quote</Link>
            <p className="mt-3 text-xs text-slate-500">
              A second opinion helps you decide. It does not replace a consultation with your own doctor.
            </p>
          </div>
        </aside>
      </section>

      {related.length > 0 && (
        <section className="bg-slate-50 py-10 lg:py-14">
          <div className="container-x">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <h2 className="text-2xl font-extrabold text-navy">Other {groupLabels[item.group].toLowerCase()} services</h2>
              <Link to={`/second-opinion/all?group=${item.group}`} className="font-semibold text-sky-700 hover:underline">
                View all
              </Link>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((service) => (
                <ServiceCard key={service.slug} item={service} onGet={openFor} />
              ))}
            </div>
          </div>
        </section>
      )}

      <SecondOpinionPopup
        open={popup.open}
        service={popup.service}
        onClose={() => setPopup({ open: false, service: null })}
      />
    </>
  );
}
