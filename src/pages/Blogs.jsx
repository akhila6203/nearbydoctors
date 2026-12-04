import { Link } from "react-router-dom";
import { ArrowRight, Clock3 } from "lucide-react";
import PageBanner from "../components/PageBanner";
import { blogs } from "../data/blogs";

export default function Blogs() {
  return (
    <>
      <PageBanner title="Health Blogs" subtitle="Helpful information to support better everyday health decisions." crumbs={[{ label: "Resources" }, { label: "Blogs" }]} />
      <section className="container-x py-14">
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {blogs.map((b) => (
            <Link key={b.slug} to={`/blogs/${b.slug}`} className="card group overflow-hidden transition hover:-translate-y-1 hover:shadow-soft">
              <img src={b.image} alt="" loading="lazy" className="h-52 w-full bg-brand-100 object-cover" />
              <div className="p-6">
                <div className="flex items-center justify-between text-slate-500"><span className="font-semibold text-brand-700">{b.category}</span><span className="flex items-center gap-1"><Clock3 size={16} />{b.readTime}</span></div>
                <h2 className="mt-3 text-xl font-bold group-hover:text-brand-700">{b.title}</h2>
                <p className="mt-2 text-slate-600">{b.summary}</p>
                <span className="mt-4 inline-flex items-center gap-2 font-semibold text-brand-700">Read more <ArrowRight size={18} /></span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
