import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CalendarDays } from "lucide-react";
import PageBanner from "../components/PageBanner";
// import { getBlogBySlug, getRelatedBlogs } from "../data/blogs";
import {
  getBlogBySlug,
  getRelatedBlogs,
  getDoctorBlogPosts,
} from "../data/blogs";
import { useLocationContext } from "../context/LocationContext";
import { allBlogs } from "../data/blogs";

export default function BlogDetails() {
  const { slug } = useParams();

  // const blog = getBlogBySlug(slug);
  const blogData = getBlogBySlug(slug);

const { doctors } = useLocationContext();

const blog = blogData
  ? getDoctorBlogPosts(doctors, allBlogs.length).find(
      (item) => item.slug === slug
    ) || blogData
  : null;
  const more = blog ? getRelatedBlogs(slug, blog.speciality, 4) : [];

  if (!blog) {
    return (
      <section className="container-x py-24 text-center">
        <h1 className="text-3xl font-extrabold">Article not found</h1>
        <p className="mt-2 text-slate-500">
          This article may have been moved or is no longer available.
        </p>
        <Link to="/blogs" className="btn-primary mt-6">
          Back to blogs
        </Link>
      </section>
    );
  }

  return (
    <>
      <PageBanner
        title={blog.title}
        crumbs={[
          { label: "Blogs", to: "/blogs" },
          { label: blog.category },
        ]}
      />

      <section className="container-x grid min-w-0 gap-8 py-8 sm:py-10 lg:grid-cols-[minmax(0,1fr)_320px]">
        <article className="min-w-0">
          <img
            src={blog.image}
            alt={blog.title}
            className="aspect-[16/9] w-full rounded-xl bg-brand-50 object-cover sm:rounded-2xl"
          />

          <div className="mt-5 flex flex-wrap items-center gap-4 text-sm text-slate-500">
            <span className="font-semibold text-brand-700">{blog.category}</span>
            {/* <span className="flex items-center gap-2">
              <CalendarDays size={17} /> {blog.date}
            </span> */}
            <span className="font-semibold text-navy">
              By {blog.doctorName || "Nearby Doctors Medical Team"}
            </span>
          </div>

          <h1 className="mt-5 text-2xl font-extrabold leading-tight text-navy sm:text-3xl">
            {blog.title}
          </h1>

          <p className="mt-3 text-base leading-7 text-slate-600">
            {blog.summary}
          </p>

          <div className="mt-6 grid gap-5 text-base leading-8 text-slate-600">
            {(blog.content || []).map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          <p className="mt-8 rounded-xl bg-brand-50 p-5 text-sm leading-6 text-slate-600">
            This article is for general information only and is not a substitute
            for medical advice. Please consult a qualified healthcare
            professional for personal health concerns.
          </p>

          <Link
            to="/blogs"
            className="mt-6 inline-flex items-center gap-2 font-semibold text-brand-700 hover:text-brand-900"
          >
            <ArrowLeft size={18} /> Back to blogs
          </Link>
        </article>

        <aside className="min-w-0">
          <h2 className="text-xl font-extrabold text-navy">
            Related articles
          </h2>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            {more.map((item) => (
              <Link
                key={item.slug}
                to={`/blogs/${item.slug}`}
                className="flex min-w-0 gap-3 rounded-xl border border-slate-200 bg-white p-3 transition hover:border-brand-300 hover:shadow-sm"
              >
                <img
                  src={item.image}
                  alt=""
                  loading="lazy"
                  className="h-20 w-24 shrink-0 rounded-lg bg-brand-50 object-cover"
                />

                <span className="min-w-0">
                  <span className="line-clamp-2 block text-sm font-bold text-navy">
                    {item.title}
                  </span>
                  <span className="mt-2 block text-xs text-brand-700">
                    {item.category}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </aside>
      </section>
    </>
  );
}









// import { Link, useParams } from "react-router-dom";
// import { ArrowLeft, CalendarDays, UserRound } from "lucide-react";
// import PageBanner from "../components/PageBanner";
// import { getDoctorBlogPosts } from "../data/blogs";
// import { useLocationContext } from "../context/LocationContext";

// export default function BlogDetails() {
//   const { slug } = useParams();
//   const { doctors, doctorsLoading } = useLocationContext();
//   const allBlogs = getDoctorBlogPosts(doctors);
//   const blog = allBlogs.find((item) => item.slug === slug);

//   if (doctorsLoading && !blog) {
//     return <section className="container-x py-24 text-center text-slate-600">Loading article...</section>;
//   }

//   if (!blog) {
//     return (
//       <section className="container-x py-24 text-center">
//         <h1 className="text-3xl font-extrabold">Article not found</h1>
//         <Link to="/blogs" className="btn-primary mt-6">Back to blogs</Link>
//       </section>
//     );
//   }

//   const more = allBlogs.filter((item) => item.slug !== slug && (!blog.speciality || !item.speciality || item.speciality === blog.speciality)).slice(0, 4);

//   return (
//     <>
//       <PageBanner title={blog.title} crumbs={[{ label: "Blogs", to: "/blogs" }, { label: blog.category }]} />
//       <section className="container-x grid min-w-0 gap-8 py-8 sm:py-10 lg:grid-cols-[minmax(0,1fr)_320px]">
//         <article className="min-w-0">
//           <img src={blog.image} alt={blog.title} className="aspect-[16/9] w-full rounded-xl bg-brand-50 object-cover sm:rounded-2xl" />
//           <div className="mt-5 flex flex-wrap gap-4 text-sm text-slate-500">
//             <span className="flex items-center gap-2"><CalendarDays size={17} /> {blog.date}</span>
//             {blog.doctorName && <Link to={`/doctors/${blog.doctorId}`} className="flex items-center gap-2 font-semibold text-brand-700"><UserRound size={17} /> {blog.doctorName}</Link>}
//           </div>
//           <h1 className="mt-5 text-2xl font-extrabold leading-tight text-navy sm:text-3xl">{blog.title}</h1>
//           <p className="mt-3 text-base leading-7 text-slate-600">{blog.summary}</p>
//           <div className="mt-6 grid gap-5 text-base leading-8 text-slate-600">
//             {(blog.content || []).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
//           </div>
//           <p className="mt-8 rounded-xl bg-brand-50 p-5 text-sm leading-6 text-slate-600">This article is for general information only and is not a substitute for medical advice. Please consult a qualified doctor for personal health concerns.</p>
//           <Link to="/blogs" className="mt-6 inline-flex items-center gap-2 font-semibold text-brand-700"><ArrowLeft size={18} /> Back to blogs</Link>
//         </article>
//         <aside className="min-w-0">
//           <h2 className="text-xl font-extrabold text-navy">Related articles</h2>
//           <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
//             {more.map((item) => (
//               <Link key={item.slug} to={`/blogs/${item.slug}`} className="flex min-w-0 gap-3 rounded-xl border border-slate-200 bg-white p-3 transition hover:border-brand-300 hover:shadow-sm">
//                 <img src={item.image} alt="" loading="lazy" className="h-20 w-24 shrink-0 rounded-lg bg-brand-50 object-cover" />
//                 <span className="min-w-0">
//                   <span className="line-clamp-2 block text-sm font-bold text-navy">{item.title}</span>
//                   <span className="mt-2 block text-xs text-brand-700">{item.doctorName || item.category}</span>
//                 </span>
//               </Link>
//             ))}
//           </div>
//         </aside>
//       </section>
//     </>
//   );
// }
