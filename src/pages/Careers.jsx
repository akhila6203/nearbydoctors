import { Briefcase, Clock3, MapPin } from "lucide-react";
import PageBanner from "../components/PageBanner";
import { jobs } from "../data/careers";
import { site } from "../data/site";

export default function Careers() {
  return (
    <>
      <PageBanner title="Careers" subtitle="Join us in making healthcare easier to find and reach." crumbs={[{ label: "Resources" }, { label: "Careers" }]} />
      <section className="container-x py-14">
        <div className="grid gap-5 lg:grid-cols-2">
          {jobs.map((job) => (
            <article key={job.id} className="card flex flex-col p-6">
              <div className="flex items-start gap-4">
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700"><Briefcase size={26} /></span>
                <div>
                  <h2 className="text-xl font-bold">{job.title}</h2>
                  <p className="mt-2 text-slate-600">{job.summary}</p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-slate-600">
                <span className="flex items-center gap-2"><Clock3 size={18} className="text-brand-700" />{job.type}</span>
                <span className="flex items-center gap-2"><MapPin size={18} className="text-brand-700" />{job.location}</span>
                <span>{job.experience}</span>
              </div>
              <a href={`mailto:${site.email}?subject=Application for ${encodeURIComponent(job.title)}`} className="btn-primary mt-5 self-start">Apply now</a>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
