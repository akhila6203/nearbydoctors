import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowRight, CalendarDays, CheckCircle2, Search, Send,
  ChevronLeft, ChevronRight
} from "lucide-react";
import PageBanner from "../components/PageBanner";
import { allBlogs } from "../data/blogs";
import { specialities } from "../data/specialities";

const cities = ["Hyderabad", "Bengaluru", "Vijayawada", "Chennai", "Other"];
const services = ["General consultation", "Cardiology", "Dermatology", "Orthopaedics", "Paediatrics", "Gynaecology", "Other"];

function ContactLeadForm() {
  const [form, setForm] = useState({ name: "", email: "", mobile: "", city: "", service: "" });
  const [submitted, setSubmitted] = useState(false);

  const update = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }));
    setSubmitted(false);
  };

  const submit = (event) => {
    event.preventDefault();
    setSubmitted(true);
    setForm({ name: "", email: "", mobile: "", city: "", service: "" });
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <h2 className="text-xl font-extrabold text-brand-700">Get the right solution today</h2>
      <p className="mt-1 text-sm text-slate-500">Share your details and our team will contact you.</p>

      {submitted && (
        <p className="mt-3 flex items-center gap-2 rounded-lg bg-brand-50 p-3 text-sm font-semibold text-brand-800">
          <CheckCircle2 size={18} /> Thank you! Your request has been received.
        </p>
      )}

      <form onSubmit={submit} className="mt-4 grid gap-3">
        <input required value={form.name} onChange={update("name")} placeholder="Name" aria-label="Name" className="field rounded-lg py-3" />
        <input required type="email" value={form.email} onChange={update("email")} placeholder="Email" aria-label="Email" className="field rounded-lg py-3" />
        <input required inputMode="numeric" pattern="[6-9][0-9]{9}" maxLength={10} value={form.mobile} onChange={update("mobile")} placeholder="Mobile" aria-label="Mobile" className="field rounded-lg py-3" />

        <select required value={form.city} onChange={update("city")} aria-label="City" className="field rounded-lg py-3">
          <option value="">City</option>
          {cities.map((city) => <option key={city} value={city}>{city}</option>)}
        </select>

        <select required value={form.service} onChange={update("service")} aria-label="Services" className="field rounded-lg py-3">
          <option value="">Services</option>
          {services.map((service) => <option key={service} value={service}>{service}</option>)}
        </select>

        <button type="submit" className="btn-primary w-full rounded-lg py-3">
          <Send size={17} /> Submit
        </button>
      </form>
    </div>
  );
}

function BlogCard({ blog }) {
  return (
    <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-md">
      <Link to={`/blogs/${blog.slug}`} className="block aspect-[16/9] overflow-hidden bg-brand-50">
        <img
          src={blog.image}
          alt={blog.title}
          loading="lazy"
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
        />
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span className="font-semibold text-brand-700">{blog.category}</span>
          <span className="inline-flex items-center gap-1">
            <CalendarDays size={14} /> {blog.date}
          </span>
        </div>

        <Link to={`/blogs/${blog.slug}`}>
          <h2 className="mt-3 line-clamp-2 text-base font-bold leading-6 text-navy transition group-hover:text-brand-700 sm:text-lg">
            {blog.title}
          </h2>
        </Link>

        <p className="mt-2 line-clamp-3 flex-1 text-sm leading-6 text-slate-600">
          {blog.summary}
        </p>
        

        
<div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
  <p className="min-w-0 text-xs font-semibold text-navy">
    By {blog.doctorName || "Nearby Doctors Medical Team"}
  </p>

  <Link
    to={`/blogs/${blog.slug}`}
    className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-brand-700 hover:text-brand-900"
  >
    Read More <ArrowRight size={16} />
  </Link>
</div>

      </div>
    </article>
  );
}

function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <nav aria-label="Blog pagination" className="mt-8 flex flex-wrap items-center justify-center gap-2">
      <button
        type="button"
        disabled={currentPage === 1}
        onClick={() => onPageChange(currentPage - 1)}
        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-navy transition hover:border-brand-600 hover:text-brand-700 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ChevronLeft size={17} /> Previous
      </button>

      {pages.map((page) => (
        <button
          key={page}
          type="button"
          onClick={() => onPageChange(page)}
          aria-current={currentPage === page ? "page" : undefined}
          className={`h-10 min-w-10 rounded-lg border px-3 text-sm font-bold transition ${
            currentPage === page
              ? "border-brand-700 bg-brand-700 text-white"
              : "border-slate-300 bg-white text-navy hover:border-brand-600 hover:text-brand-700"
          }`}
        >
          {page}
        </button>
      ))}

      <button
        type="button"
        disabled={currentPage === totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-navy transition hover:border-brand-600 hover:text-brand-700 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Next <ChevronRight size={17} />
      </button>
    </nav>
  );
}

export default function Blogs() {
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const [pageSize, setPageSize] = useState(12);
  const [currentPage, setCurrentPage] = useState(1);

  const speciality = params.get("speciality") || "";

  // Responsive page size: always show four rows.
  useEffect(() => {
    const updatePageSize = () => {
      if (window.innerWidth < 640) setPageSize(4);
      else if (window.innerWidth < 1280) setPageSize(8);
      else setPageSize(12);
    };

    updatePageSize();
    window.addEventListener("resize", updatePageSize);
    return () => window.removeEventListener("resize", updatePageSize);
  }, []);

  const setSpeciality = (value) => {
    const next = new URLSearchParams(params);
    if (value) next.set("speciality", value);
    else next.delete("speciality");
    setParams(next, { replace: true });
    setCurrentPage(1);
  };

  const filteredBlogs = useMemo(() => {
    const term = search.trim().toLowerCase();

    return allBlogs.filter((blog) => {
      const matchesSpeciality = !speciality || blog.speciality === speciality;
      const searchable = `${blog.title} ${blog.summary} ${blog.category} ${blog.specialityName || ""} ${blog.doctorName || ""}`.toLowerCase();
      // const searchable = `${blog.title} ${blog.summary} ${blog.category} ${blog.specialityName || ""}`.toLowerCase();

      return matchesSpeciality && (!term || searchable.includes(term));
    });
  }, [search, speciality]);

  const totalPages = Math.ceil(filteredBlogs.length / pageSize);

  const currentBlogs = filteredBlogs.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  useEffect(() => {
    if (currentPage > Math.max(totalPages, 1)) {
      setCurrentPage(Math.max(totalPages, 1));
    }
  }, [currentPage, totalPages]);

  const changeSearch = (value) => {
    setSearch(value);
    setCurrentPage(1);
  };

  return (
    <>
      <PageBanner
        title="Health Blogs"
        subtitle="Helpful health articles, speciality insights and practical guidance for everyday healthcare questions."
        crumbs={[{ label: "Resources" }, { label: "Blogs" }]}
      />

      <section className="container-x py-6 sm:py-8 lg:py-10">
        <div className="grid min-w-0 items-start gap-6 md:grid-cols-[minmax(0,1fr)_290px] lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-w-0">
            <div className="mb-3 flex items-center justify-between gap-3 text-sm text-slate-600">
              <p>
                Showing <span className="font-bold text-brand-700">{filteredBlogs.length}</span> of {allBlogs.length} blogs
              </p>

              {(search || speciality) && (
                <button
                  type="button"
                  onClick={() => {
                    changeSearch("");
                    setSpeciality("");
                  }}
                  className="shrink-0 font-semibold text-brand-700 underline underline-offset-4"
                >
                  Reset All
                </button>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-2">
              <div className="flex min-w-0 flex-col gap-2 sm:flex-row">
                <label className="relative min-w-0 flex-1">
                  <Search size={19} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    value={search}
                    onChange={(e) => changeSearch(e.target.value)}
                    placeholder="Search blogs..."
                    className="field rounded-lg py-3 pl-10"
                  />
                </label>

                <select
                  value={speciality}
                  onChange={(e) => setSpeciality(e.target.value)}
                  className="field min-w-0 rounded-lg py-3 sm:w-[42%]"
                  aria-label="Filter by speciality"
                >
                  <option value="">All Specialities</option>
                  {specialities.map((item) => (
                    <option key={item.slug} value={item.slug}>{item.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {filteredBlogs.length ? (
              <>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {currentBlogs.map((blog) => (
                    <BlogCard key={blog.slug} blog={blog} />
                  ))}
                </div>

                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={setCurrentPage}
                />

                <p className="mt-3 text-center text-xs text-slate-500">
                  Page {currentPage} of {totalPages}
                </p>
              </>
            ) : (
              <div className="mt-5 rounded-xl border border-slate-200 p-10 text-center">
                <h2 className="text-lg font-bold text-navy">No blogs found</h2>
                <p className="mt-2 text-sm text-slate-500">Try another search or speciality.</p>
                <button
                  type="button"
                  onClick={() => {
                    changeSearch("");
                    setSpeciality("");
                  }}
                  className="btn-outline mt-4"
                >
                  Clear filters
                </button>
              </div>
            )}
          </div>

          <aside className="min-w-0 md:sticky md:top-24 md:max-h-[calc(100vh-7rem)] md:overflow-y-auto md:overscroll-contain md:pr-1">
            <ContactLeadForm />

            <div className="mt-7">
              <h2 className="mb-3 text-xl font-extrabold text-brand-700">Specialities</h2>
              <div className="flex flex-wrap gap-2">
                {specialities.map((item) => (
                  <button
                    key={item.slug}
                    type="button"
                    onClick={() => setSpeciality(item.slug)}
                    className={`rounded-lg border px-3 py-2 text-xs transition sm:text-sm ${
                      speciality === item.slug
                        ? "border-brand-700 bg-brand-700 text-white"
                        : "border-slate-300 bg-white text-navy hover:border-brand-500 hover:bg-brand-50"
                    }`}
                  >
                    {item.name}
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}










// import { useMemo, useState } from "react";
// import { Link, useSearchParams } from "react-router-dom";
// import {
//   ArrowRight, CalendarDays, CheckCircle2, Search,
//   Send, UserRound
// } from "lucide-react";
// import PageBanner from "../components/PageBanner";
// import { getDoctorBlogPosts } from "../data/blogs";
// import { specialities } from "../data/specialities";
// import { useLocationContext } from "../context/LocationContext";

// const cities = ["Hyderabad", "Bengaluru", "Vijayawada", "Chennai", "Other"];
// const services = ["General consultation", "Cardiology", "Dermatology", "Orthopaedics", "Paediatrics", "Gynaecology", "Other"];

// function ContactLeadForm() {
//   const [form, setForm] = useState({ name: "", email: "", mobile: "", city: "", service: "" });
//   const [submitted, setSubmitted] = useState(false);
//   const update = (key) => (event) => {
//     setForm((current) => ({ ...current, [key]: event.target.value }));
//     setSubmitted(false);
//   };
//   const submit = (event) => {
//     event.preventDefault();
//     // Connect this form to your contact/lead API when the backend endpoint is available.
//     setSubmitted(true);
//     setForm({ name: "", email: "", mobile: "", city: "", service: "" });
//   };

//   return (
//     <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
//       <h2 className="text-xl font-extrabold text-brand-700">Get the right solution today</h2>
//       <p className="mt-1 text-sm text-slate-500">Share your details and our team will contact you.</p>
//       {submitted && (
//         <p className="mt-3 flex items-center gap-2 rounded-lg bg-brand-50 p-3 text-sm font-semibold text-brand-800">
//           <CheckCircle2 size={18} /> Thank you! Your request has been received.
//         </p>
//       )}
//       <form onSubmit={submit} className="mt-4 grid gap-3">
//         <input required value={form.name} onChange={update("name")} placeholder="Name" aria-label="Name" className="field rounded-lg py-3" />
//         <input required type="email" value={form.email} onChange={update("email")} placeholder="Email" aria-label="Email" className="field rounded-lg py-3" />
//         <input required inputMode="numeric" pattern="[6-9][0-9]{9}" maxLength={10} value={form.mobile} onChange={update("mobile")} placeholder="Mobile" aria-label="Mobile" className="field rounded-lg py-3" />
//         <select required value={form.city} onChange={update("city")} aria-label="City" className="field rounded-lg py-3">
//           <option value="">City</option>
//           {cities.map((city) => <option key={city} value={city}>{city}</option>)}
//         </select>
//         <select required value={form.service} onChange={update("service")} aria-label="Services" className="field rounded-lg py-3">
//           <option value="">Services</option>
//           {services.map((service) => <option key={service} value={service}>{service}</option>)}
//         </select>
//         <button type="submit" className="btn-primary w-full rounded-lg py-3">
//           <Send size={17} /> Submit
//         </button>
//       </form>
//     </div>
//   );
// }

// function BlogCard({ blog }) {
//   return (
//     <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-md">
//       <Link to={`/blogs/${blog.slug}`} className="block aspect-[16/9] overflow-hidden bg-brand-50">
//         <img
//           src={blog.image}
//           alt={blog.title}
//           loading="lazy"
//           className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
//         />
//       </Link>
//       <div className="flex flex-1 flex-col p-4">
//         <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
//           <span className="font-semibold text-brand-700">{blog.category}</span>
//           <span className="inline-flex items-center gap-1"><CalendarDays size={14} /> {blog.date}</span>
//         </div>
//         <Link to={`/blogs/${blog.slug}`}>
//           <h2 className="mt-3 line-clamp-2 text-base font-bold leading-6 text-navy transition group-hover:text-brand-700 sm:text-lg">
//             {blog.title}
//           </h2>
//         </Link>
//         <p className="mt-2 line-clamp-3 flex-1 text-sm leading-6 text-slate-600">{blog.summary}</p>
//         <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
//           {blog.doctorName ? (
//             <Link to={`/doctors/${blog.doctorId}`} className="inline-flex min-w-0 items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-brand-700">
//               <UserRound size={14} className="shrink-0" /> <span className="truncate">{blog.doctorName}</span>
//             </Link>
//           ) : <span /> }
//           <Link to={`/blogs/${blog.slug}`} className="inline-flex items-center gap-1 text-sm font-bold text-brand-700 hover:text-brand-900">
//             Read More <ArrowRight size={16} />
//           </Link>
//         </div>
//       </div>
//     </article>
//   );
// }

// export default function Blogs() {
//   const { doctors, doctorsLoading } = useLocationContext();
//   const [params, setParams] = useSearchParams();
//   const [search, setSearch] = useState("");
//   const speciality = params.get("speciality") || "";
//   const setSpeciality = (value) => {
//     const next = new URLSearchParams(params);
//     if (value) next.set("speciality", value);
//     else next.delete("speciality");
//     setParams(next, { replace: true });
//   };

//   const allBlogs = useMemo(
//     () => getDoctorBlogPosts(doctors),
//     [doctors]
//   );
//   const filteredBlogs = useMemo(() => {
//     const term = search.trim().toLowerCase();
//     return allBlogs.filter((blog) => {
//       const matchesSpeciality = !speciality || blog.speciality === speciality;
//       const searchable = `${blog.title} ${blog.summary} ${blog.category} ${blog.doctorName || ""} ${blog.specialityName || ""}`.toLowerCase();
//       return matchesSpeciality && (!term || searchable.includes(term));
//     });
//   }, [allBlogs, search, speciality]);

//   return (
//     <>
//       <PageBanner title="Health Blogs" subtitle="Health articles and guidance shared by our doctors and healthcare team." crumbs={[{ label: "Resources" }, { label: "Blogs" }]} />
//       <section className="container-x py-6 sm:py-8 lg:py-10">
//         <div className="grid min-w-0 items-start gap-6 md:grid-cols-[minmax(0,1fr)_290px] lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_340px]">
//           <div className="min-w-0">
//             <div className="mb-3 flex items-center justify-between gap-3 text-sm text-slate-600">
//               <p>Showing <span className="font-bold text-brand-700">{filteredBlogs.length}</span> of {allBlogs.length} blogs</p>
//               {(search || speciality) && (
//                 <button type="button" onClick={() => { setSearch(""); setSpeciality(""); }} className="shrink-0 font-semibold text-brand-700 underline underline-offset-4">Reset All</button>
//               )}
//             </div>

//             <div className="rounded-xl border border-slate-200 bg-white p-2">
//               <div className="flex min-w-0 flex-col gap-2 sm:flex-row">
//                 <label className="relative min-w-0 flex-1">
//                   <Search size={19} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
//                   <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search blogs..." className="field rounded-lg py-3 pl-10" />
//                 </label>
//                 <select value={speciality} onChange={(e) => setSpeciality(e.target.value)} className="field min-w-0 rounded-lg py-3 sm:w-[42%]" aria-label="Filter by speciality">
//                   <option value="">All Specialities</option>
//                   {specialities.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
//                 </select>
//               </div>
//             </div>

//             {doctorsLoading ? (
//               <div className="mt-5 rounded-xl border border-slate-200 p-10 text-center text-slate-500">Loading doctors' blogs...</div>
//             ) : filteredBlogs.length ? (
//               <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
//                 {filteredBlogs.map((blog) => <BlogCard key={blog.slug} blog={blog} />)}
//               </div>
//             ) : (
//               <div className="mt-5 rounded-xl border border-slate-200 p-10 text-center">
//                 <h2 className="text-lg font-bold text-navy">No blogs found</h2>
//                 <p className="mt-2 text-sm text-slate-500">Try another search or speciality.</p>
//                 <button type="button" onClick={() => { setSearch(""); setSpeciality(""); }} className="btn-outline mt-4">Clear filters</button>
//               </div>
//             )}
//           </div>

//           <aside className="min-w-0 md:sticky md:top-24 md:max-h-[calc(100vh-7rem)] md:overflow-y-auto md:overscroll-contain md:pr-1">
//             <ContactLeadForm />
//             <div className="mt-7">
//               <h2 className="mb-3 text-xl font-extrabold text-brand-700">Specialities</h2>
//               <div className="flex flex-wrap gap-2">
//                 {specialities.map((item) => (
//                   <button key={item.slug} type="button" onClick={() => setSpeciality(item.slug)} className={`rounded-lg border px-3 py-2 text-xs transition sm:text-sm ${speciality === item.slug ? "border-brand-700 bg-brand-700 text-white" : "border-slate-300 bg-white text-navy hover:border-brand-500 hover:bg-brand-50"}`}>
//                     {item.name}
//                   </button>
//                 ))}
//               </div>
//             </div>
//           </aside>
//         </div>
//       </section>
//     </>
//   );
// }
