import { youtubeId } from "./youtube";

const LISTS = [
  ["qualifications", "Qualifications"], ["experienceList", "Experience"], ["expertise", "Field of Expertise"],
  ["research", "Research & Publications"], ["memberships", "Certifications & Memberships"], ["awards", "Awards"],
];
const Title = ({ children }) => <h2 className="mb-3 text-xl font-extrabold text-navy">{children}</h2>;

/** Details added by the doctor, shown on the public profile page */
export default function DoctorExtras({ extra = {} }) {
  return (
    <>
      {(extra.modes?.length || extra.mapLink || extra.website) && (
        <section className="card flex flex-wrap items-center gap-x-6 gap-y-2 p-5 text-slate-700">
          {extra.modes?.length > 0 && <p className="font-bold capitalize text-navy">Available: {extra.modes.join(" and ")}</p>}
          {(extra.landmark || extra.state) && <p>{[extra.landmark, extra.state].filter(Boolean).join(", ")}</p>}
          {extra.altPhone && <a href={`tel:${extra.altPhone}`}>Clinic: {extra.altPhone}</a>}
          {/^https?:\/\//.test(extra.website) && <a href={extra.website} target="_blank" rel="noreferrer" className="font-semibold text-brand-700">Website</a>}
          {extra.mapLink && <a href={extra.mapLink} target="_blank" rel="noreferrer" className="btn-primary px-4 py-2 text-sm">Get directions</a>}
        </section>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        {LISTS.filter(([key]) => extra[key]?.length).map(([key, title]) => (
          <section key={key} className="card p-5"><Title>{title}</Title>
            <ul className="list-disc space-y-1 pl-5 text-slate-700">{extra[key].map((row, i) => <li key={i} className="break-words">{row.text}</li>)}</ul>
          </section>
        ))}
        {extra.custom?.map((row, i) => (
          <section key={i} className="card p-5"><Title>{row.title}</Title><p className="whitespace-pre-line break-words text-slate-700">{row.text}</p></section>
        ))}
      </div>
      {extra.videos?.length > 0 && (
        <section><Title>Videos by Doctor</Title>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {extra.videos.map((v, i) => (
              <figure key={i} className="card overflow-hidden">
                <iframe src={`https://www.youtube-nocookie.com/embed/${youtubeId(v.url)}`} title={v.title} loading="lazy" allowFullScreen className="aspect-video w-full" />
                <figcaption className="break-words p-3 font-semibold text-navy">{v.title}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}
      {extra.testimonials?.length > 0 && (
        <section><Title>Patient Testimonials</Title><p className="-mt-2 mb-3 text-sm text-slate-500">Shared by the doctor</p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {extra.testimonials.map((t, i) => (
              <blockquote key={i} className="card p-5"><p className="break-words text-slate-700">{t.text}</p><footer className="mt-2 font-bold text-navy">{t.name}</footer></blockquote>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
