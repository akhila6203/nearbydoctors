import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CalendarDays, Clock3 } from "lucide-react";
import PageBanner from "../components/PageBanner";
import { blogs } from "../data/blogs";

export default function BlogDetails() {
  const { slug } = useParams();
  const blog = blogs.find((b) => b.slug === slug);

  if (!blog) {
    return (
      <section className="container-x py-24 text-center">
        <h1 className="text-3xl font-extrabold">Article not found</h1>
        <Link to="/blogs" className="btn-primary mt-6">Back to blogs</Link>
      </section>
    );
  }

  const more = blogs.filter((b) => b.slug !== slug).slice(0, 3);

  return (
    <>
      <PageBanner title={blog.title} crumbs={[{ label: "Blogs", to: "/blogs" }, { label: blog.category }]} />
      <section className="container-x grid gap-10 py-12 lg:grid-cols-[1fr_340px]">
        <article>
          <img src={blog.image} alt="" className="h-72 w-full rounded-2xl bg-brand-100 object-cover sm:h-96" />
          <div className="mt-5 flex flex-wrap gap-5 text-slate-500">
            <span className="flex items-center gap-2"><CalendarDays size={18} />{blog.date}</span>
            <span className="flex items-center gap-2"><Clock3 size={18} />{blog.readTime}</span>
          </div>
          <div className="mt-5 grid gap-5 text-lg leading-8 text-slate-600">
            {blog.content.map((p, i) => <p key={i}>{p}</p>)}
          </div>
          <p className="mt-8 rounded-xl bg-brand-50 p-5 text-slate-600">This article is for general information only and is not a substitute for medical advice. Please consult a doctor for your health concerns.</p>
          <Link to="/blogs" className="mt-6 inline-flex items-center gap-2 font-semibold text-brand-700"><ArrowLeft size={18} /> Back to blogs</Link>
        </article>
        <aside>
          <h2 className="text-xl font-bold">More articles</h2>
          <div className="mt-4 grid gap-4">
            {more.map((b) => (
              <Link key={b.slug} to={`/blogs/${b.slug}`} className="card flex gap-4 p-3 transition hover:shadow-soft">
                <img src={b.image} alt="" loading="lazy" className="h-20 w-24 shrink-0 rounded-lg bg-brand-100 object-cover" />
                <p className="font-semibold text-navy">{b.title}</p>
              </Link>
            ))}
          </div>
        </aside>
      </section>
    </>
  );
}
