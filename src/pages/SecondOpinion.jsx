import { useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowRight, CheckCircle2, ChevronDown, FileUp as FileUpIcon, Loader2, LockKeyhole, Search } from "lucide-react";
import PageBanner from "../components/PageBanner";
import { ServiceGrid, ServiceIcon } from "../components/ServiceCard";
import { FileUploader, SidePopup, useRequireLogin } from "../components/SidePopup";
import { useAuth } from "../context/AuthContext";
import {
  allSecondOpinionServices, faqs, getSecondOpinionService, groupLabels, howItWorks,
  medicalSpecialities, secondOpinionGroups, surgicalSpecialities, testSpecialities, whatToUpload,
} from "../data/secondOpinion";

/**
 * Second Opinion = 3 pages + 1 popup in this single file
 *   /second-opinion          -> SecondOpinion         (sections + "View more")
 *   /second-opinion/all      -> SecondOpinionAll      (every speciality, search + filter)
 *   /second-opinion/:slug    -> SecondOpinionDetails  (details of one speciality)
 */

import { saveFiles } from "../utils/fileStore";
import { useLocationContext } from "../context/LocationContext";

const STORAGE_KEY = "nd_second_opinions";
const EMAIL_RE = /^\S+@\S+\.\S+$/;

function Form({ service, onClose }) {
  const { user } = useAuth();
  const [slug, setSlug] = useState(service?.slug || "");
  const [form, setForm] = useState({
    name: user?.name || "",
    age: user?.age || "",
    gender: user?.gender || "",
    phone: user?.phone || "",
    email: user?.email || "",
    condition: "",
    question: "",
    language: "English",
    mode: "Written report",
  });
  const [files, setFiles] = useState([]);
  const { doctors } = useLocationContext();
  const [doctorId, setDoctorId] = useState("");
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);

  const update = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }));
    setErrors((current) => ({ ...current, [key]: "" }));
  };

  const submit = (event) => {
    event.preventDefault();
    const next = {};
    if (!slug) next.slug = "Select a service.";
    if (!form.name.trim()) next.name = "Enter patient name.";
    if (!Number(form.age) || Number(form.age) > 120) next.age = "Enter a valid age.";
    if (!form.gender) next.gender = "Select gender.";
    if (!/^[6-9]\d{9}$/.test(String(form.phone).trim())) next.phone = "Enter a valid 10 digit mobile number.";
    if (!EMAIL_RE.test(form.email)) next.email = "Enter a valid email.";
    if (!form.condition.trim()) next.condition = "Describe the condition or diagnosis.";
    if (!form.question.trim()) next.question = "Tell us what you want the specialist to answer.";
    if (!doctorId) next.doctor = "Select a doctor.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setBusy(true);
    // TODO (backend): POST the form + real files (item.file) to your API as FormData.
    // localStorage cannot keep files, so only file names and sizes are saved in this demo.
    const record = {
      ref: `SO${Date.now().toString().slice(-6)}`,
      userId: user?.id,
      service: allSecondOpinionServices.find((item) => item.slug === slug)?.name || "Other / not listed",
      ...form,
      doctorId,
      doctorName: doctors.find((d) => String(d.id) === doctorId)?.name,
      files: files.map(({ file }) => ({ name: file.name, size: file.size })),
      status: "Submitted",
      createdAt: new Date().toISOString(),
    };
    try {
      const old = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      localStorage.setItem(STORAGE_KEY, JSON.stringify([record, ...old]));
    } catch {
      /* ignore storage errors */
    }
    saveFiles(record.ref, files.map(({ file }) => file)).catch(() => alert("Reports could not be saved. Please send them to the doctor again."));
    setBusy(false);
    setDone(record);
  };

  const err = (key) => errors[key] && <span className="mt-1 block text-sm text-red-600">{errors[key]}</span>;
  const label = (text, required = true) => (
    <span className="mb-1 block font-semibold text-navy">
      {text} {required && <span className="text-red-600">*</span>}
    </span>
  );

  if (done) {
    return (
      <div className="py-10 text-center">
        <CheckCircle2 size={60} className="mx-auto text-brand-600" />
        <h3 className="mt-4 text-2xl font-extrabold">Request received</h3>
        <p className="mt-2 text-slate-600">
          Reference number: <b className="text-navy">{done.ref}</b>
        </p>
        <p className="mt-1 text-slate-600">
          {done.service} · {done.files.length} file(s)
        </p>
        <p className="mx-auto mt-3 max-w-sm text-sm text-slate-500">
          A specialist will review your case. We will contact you on {done.phone}.
        </p>
        <div className="mt-6 grid gap-3">
          <Link to="/doctors" onClick={onClose} className="btn-outline w-full">Find doctors near you</Link>
          <button onClick={onClose} className="btn-primary w-full">Done</button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-4">
      <label className="block">
        {label("Medical service")}
        <select value={slug} onChange={(event) => setSlug(event.target.value)} className="field">
          <option value="">Select a service</option>
          {allSecondOpinionServices.map((item) => (
            <option key={item.slug} value={item.slug}>{item.name}</option>
          ))}
        </select>
        {err("slug")}
      </label>

      <label className="block">
        {label("Patient name")}
        <input value={form.name} onChange={update("name")} className="field" />
        {err("name")}
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          {label("Age")}
          <input type="number" min="1" max="120" value={form.age} onChange={update("age")} className="field" />
          {err("age")}
        </label>
        <label className="block">
          {label("Gender")}
          <select value={form.gender} onChange={update("gender")} className="field">
            <option value="">Select</option>
            <option>Female</option>
            <option>Male</option>
            <option>Other</option>
          </select>
          {err("gender")}
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          {label("Mobile number")}
          <input value={form.phone} onChange={update("phone")} maxLength={10} inputMode="numeric" className="field" />
          {err("phone")}
        </label>
        <label className="block">
          {label("Email")}
          <input type="email" value={form.email} onChange={update("email")} className="field" />
          {err("email")}
        </label>
      </div>

      <label className="block">
        {label("Choose doctor")}
        <select value={doctorId} onChange={(e) => setDoctorId(e.target.value)} className="field">
          <option value="">Select doctor</option>
          {doctors.map((d) => <option key={d.id} value={String(d.id)}>{d.name} · {d.clinic}</option>)}
        </select>
        {err("doctor")}
      </label>

      <label className="block">
        {label("Current diagnosis / condition")}
        <textarea rows={3} value={form.condition} onChange={update("condition")} className="field resize-none" placeholder="What has your doctor told you so far?" />
        {err("condition")}
      </label>

      <label className="block">
        {label("Your question for the specialist")}
        <textarea rows={3} value={form.question} onChange={update("question")} className="field resize-none" placeholder="e.g. Is surgery really required? Are there other options?" />
        {err("question")}
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          {label("Preferred language", false)}
          <select value={form.language} onChange={update("language")} className="field">
            {["English", "Telugu", "Hindi", "Tamil", "Kannada"].map((language) => <option key={language}>{language}</option>)}
          </select>
        </label>
        <label className="block">
          {label("Opinion format", false)}
          <select value={form.mode} onChange={update("mode")} className="field">
            <option>Written report</option>
            <option>Video discussion</option>
          </select>
        </label>
      </div>

      <div>
        {label("Medical records", false)}
        <FileUploader files={files} setFiles={setFiles} />
      </div>

      <button type="submit" disabled={busy} className="btn-primary w-full disabled:opacity-60">
        {busy ? <><Loader2 size={20} className="animate-spin" /> Please wait...</> : <>Submit second opinion request <ArrowRight size={19} /></>}
      </button>
    </form>
  );
}

/** Right-side "Get a second opinion" popup. */
function OpinionPopup({ open, service, onClose }) {
  return (
    <SidePopup open={open} onClose={onClose} title="Get a second opinion" subtitle={service?.name}>
      {/* key makes the form start fresh every time the popup opens for a service */}
      <Form key={service?.slug || "any"} service={service} onClose={onClose} />
    </SidePopup>
  );
}

/** Shared by the 3 pages: openFor(service) -> login (if needed) -> right-side popup. */
function useOpinionPopup() {
  const requireLogin = useRequireLogin();
  const [popup, setPopup] = useState({ open: false, service: null });
  const close = () => setPopup({ open: false, service: null });

  const openFor = (service) =>
    requireLogin(() => setPopup({ open: true, service }), "Please login to get a second opinion.");

  return { openFor, popupEl: <OpinionPopup open={popup.open} service={popup.service} onClose={close} /> };
}

export default function SecondOpinion() {
  const { openFor, popupEl } = useOpinionPopup();

  return (
    <>
      <PageBanner
        title="Get a Second Opinion"
        subtitle="Confirm your diagnosis, surgery or test reports with an independent specialist before you decide."
        crumbs={[{ label: "Second Opinion" }]}
      />

      {/* How it works */}
      <section className="container-x py-8 lg:py-12">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          {howItWorks.map((step, index) => (
            <div key={step.title} className="card flex gap-3 p-4">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-700 font-bold text-white">
                {index + 1}
              </span>
              <div className="min-w-0">
                <h3 className="font-bold leading-snug text-navy">{step.title}</h3>
                <p className="mt-0.5 hidden text-sm text-slate-600 sm:block">{step.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Service sections */}
      <section className="bg-slate-50 pb-12 pt-8 lg:pb-16 lg:pt-12">
        <div className="container-x">
          <p className="eyebrow">Select medical service</p>
          <p className="mt-1 flex items-center gap-2 text-slate-600">
            <LockKeyhole size={17} className="text-brand-700" /> Login is required to submit a request.
          </p>

          {secondOpinionGroups.map((group) => {
            const shown = group.items.slice(0, group.limit);
            const more = group.items.length - shown.length;
            return (
              <div key={group.id} className="mt-9">
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <h2 className="text-2xl font-extrabold text-navy">{group.title}</h2>
                  {more > 0 && (
                    <Link to={`/second-opinion/all?group=${group.id}`} className="font-semibold text-sky-700 hover:underline">
                      View all {group.items.length}
                    </Link>
                  )}
                </div>

                <ServiceGrid items={shown} onGet={openFor} />

                {more > 0 && (
                  <div className="mt-5 text-center">
                    <Link to={`/second-opinion/all?group=${group.id}`} className="btn-outline">
                      View {more} more {group.title.toLowerCase()} <ArrowRight size={18} />
                    </Link>
                  </div>
                )}
              </div>
            );
          })}

          {/* not listed */}
          <div className="card mt-12 flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-xl font-bold text-navy">Looking for something else?</h3>
              <p className="mt-1 text-slate-600">If you don't find your speciality, send us your case anyway.</p>
            </div>
            <button onClick={() => openFor(null)} className="btn-primary w-full sm:w-auto">
              Get a second opinion
            </button>
          </div>
        </div>
      </section>

      {popupEl}
    </>
  );
}

const TABS = [
  { id: "all", label: "All", items: [...medicalSpecialities, ...surgicalSpecialities, ...testSpecialities] },
  { id: "medical", label: "Medical", items: medicalSpecialities },
  { id: "surgical", label: "Surgical", items: surgicalSpecialities },
  { id: "tests", label: "Tests & Diagnostics", items: testSpecialities },
];

/** /second-opinion/all?group=medical|surgical|tests  -> every speciality with search + filter */
export function SecondOpinionAll() {
  const [params, setParams] = useSearchParams();
  const { openFor, popupEl } = useOpinionPopup();
  const [query, setQuery] = useState("");

  const group = TABS.some((tab) => tab.id === params.get("group")) ? params.get("group") : "all";
  const tab = TABS.find((item) => item.id === group);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return tab.items;
    return tab.items.filter((item) => `${item.name} ${item.text} ${item.covers.join(" ")}`.toLowerCase().includes(q));
  }, [tab, query]);

  return (
    <>
      <PageBanner
        title="All Specialities & Services"
        subtitle="Choose the speciality, surgery or test you want a second opinion on."
        crumbs={[{ label: "Second Opinion", to: "/second-opinion" }, { label: "All services" }]}
      />

      <section className="container-x py-8 lg:py-12">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {TABS.map((item) => (
              <button
                key={item.id}
                onClick={() => setParams(item.id === "all" ? {} : { group: item.id })}
                className={`rounded-full border px-4 py-2 font-semibold transition ${
                  group === item.id
                    ? "border-brand-700 bg-brand-700 text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:border-brand-500"
                }`}
              >
                {item.label} <span className="opacity-70">({item.items.length})</span>
              </button>
            ))}
          </div>

          <label className="relative block lg:w-80">
            <Search size={19} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search speciality, surgery or test"
              className="field pl-10"
            />
          </label>
        </div>

        <p className="mt-4 text-slate-600">{list.length} service(s)</p>

        {list.length ? (
          <ServiceGrid items={list} onGet={openFor} />
        ) : (
          <div className="card mx-auto mt-6 max-w-xl p-8 text-center">
            <h3 className="text-xl font-bold">No service found</h3>
            <p className="mt-1 text-slate-600">Try a different word, or send us your case anyway.</p>
            <button onClick={() => openFor(null)} className="btn-primary mt-4">Get a second opinion</button>
          </div>
        )}
      </section>

      {popupEl}
    </>
  );
}

/** /second-opinion/:slug  -> details of one speciality */
export function SecondOpinionDetails() {
  const { slug } = useParams();
  const item = getSecondOpinionService(slug);
  const { openFor, popupEl } = useOpinionPopup();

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
              <FileUpIcon size={24} className="text-sky-700" /> What to upload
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
            <ServiceGrid items={related} onGet={openFor} />
          </div>
        </section>
      )}

      {popupEl}
    </>
  );
}












// import { useMemo, useState } from "react";
// import { Link, useParams, useSearchParams } from "react-router-dom";
// import { ArrowRight, CheckCircle2, ChevronDown, FileUp as FileUpIcon, Loader2, LockKeyhole, Search } from "lucide-react";
// import PageBanner from "../components/PageBanner";
// import { ServiceGrid, ServiceIcon } from "../components/ServiceCard";
// import { FileUploader, SidePopup, useRequireLogin } from "../components/SidePopup";
// import { useAuth } from "../context/AuthContext";
// import {
//   allSecondOpinionServices, faqs, getSecondOpinionService, groupLabels, howItWorks,
//   medicalSpecialities, secondOpinionGroups, surgicalSpecialities, testSpecialities, whatToUpload,
// } from "../data/secondOpinion";

// /**
//  * Second Opinion = 3 pages + 1 popup in this single file
//  *   /second-opinion          -> SecondOpinion         (sections + "View more")
//  *   /second-opinion/all      -> SecondOpinionAll      (every speciality, search + filter)
//  *   /second-opinion/:slug    -> SecondOpinionDetails  (details of one speciality)
//  */

// const STORAGE_KEY = "nd_second_opinions";
// const EMAIL_RE = /^\S+@\S+\.\S+$/;

// function Form({ service, onClose }) {
//   const { user } = useAuth();
//   const [slug, setSlug] = useState(service?.slug || "");
//   const [form, setForm] = useState({
//     name: user?.name || "",
//     age: user?.age || "",
//     gender: user?.gender || "",
//     phone: user?.phone || "",
//     email: user?.email || "",
//     condition: "",
//     question: "",
//     language: "English",
//     mode: "Written report",
//   });
//   const [files, setFiles] = useState([]);
//   const [errors, setErrors] = useState({});
//   const [busy, setBusy] = useState(false);
//   const [done, setDone] = useState(null);

//   const update = (key) => (event) => {
//     setForm((current) => ({ ...current, [key]: event.target.value }));
//     setErrors((current) => ({ ...current, [key]: "" }));
//   };

//   const submit = (event) => {
//     event.preventDefault();
//     const next = {};
//     if (!slug) next.slug = "Select a service.";
//     if (!form.name.trim()) next.name = "Enter patient name.";
//     if (!Number(form.age) || Number(form.age) > 120) next.age = "Enter a valid age.";
//     if (!form.gender) next.gender = "Select gender.";
//     if (!/^[6-9]\d{9}$/.test(String(form.phone).trim())) next.phone = "Enter a valid 10 digit mobile number.";
//     if (!EMAIL_RE.test(form.email)) next.email = "Enter a valid email.";
//     if (!form.condition.trim()) next.condition = "Describe the condition or diagnosis.";
//     if (!form.question.trim()) next.question = "Tell us what you want the specialist to answer.";
//     setErrors(next);
//     if (Object.keys(next).length) return;

//     setBusy(true);
//     // TODO (backend): POST the form + real files (item.file) to your API as FormData.
//     // localStorage cannot keep files, so only file names and sizes are saved in this demo.
//     const record = {
//       ref: `SO${Date.now().toString().slice(-6)}`,
//       userId: user?.id,
//       service: allSecondOpinionServices.find((item) => item.slug === slug)?.name || "Other / not listed",
//       ...form,
//       files: files.map(({ file }) => ({ name: file.name, size: file.size })),
//       status: "Submitted",
//       createdAt: new Date().toISOString(),
//     };
//     try {
//       const old = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
//       localStorage.setItem(STORAGE_KEY, JSON.stringify([record, ...old]));
//     } catch {
//       /* ignore storage errors */
//     }
//     setBusy(false);
//     setDone(record);
//   };

//   const err = (key) => errors[key] && <span className="mt-1 block text-sm text-red-600">{errors[key]}</span>;
//   const label = (text, required = true) => (
//     <span className="mb-1 block font-semibold text-navy">
//       {text} {required && <span className="text-red-600">*</span>}
//     </span>
//   );

//   if (done) {
//     return (
//       <div className="py-10 text-center">
//         <CheckCircle2 size={60} className="mx-auto text-brand-600" />
//         <h3 className="mt-4 text-2xl font-extrabold">Request received</h3>
//         <p className="mt-2 text-slate-600">
//           Reference number: <b className="text-navy">{done.ref}</b>
//         </p>
//         <p className="mt-1 text-slate-600">
//           {done.service} · {done.files.length} file(s)
//         </p>
//         <p className="mx-auto mt-3 max-w-sm text-sm text-slate-500">
//           A specialist will review your case. We will contact you on {done.phone}.
//         </p>
//         <div className="mt-6 grid gap-3">
//           <Link to="/doctors" onClick={onClose} className="btn-outline w-full">Find doctors near you</Link>
//           <button onClick={onClose} className="btn-primary w-full">Done</button>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <form onSubmit={submit} noValidate className="grid gap-4">
//       <label className="block">
//         {label("Medical service")}
//         <select value={slug} onChange={(event) => setSlug(event.target.value)} className="field">
//           <option value="">Select a service</option>
//           {allSecondOpinionServices.map((item) => (
//             <option key={item.slug} value={item.slug}>{item.name}</option>
//           ))}
//         </select>
//         {err("slug")}
//       </label>

//       <label className="block">
//         {label("Patient name")}
//         <input value={form.name} onChange={update("name")} className="field" />
//         {err("name")}
//       </label>

//       <div className="grid gap-4 sm:grid-cols-2">
//         <label className="block">
//           {label("Age")}
//           <input type="number" min="1" max="120" value={form.age} onChange={update("age")} className="field" />
//           {err("age")}
//         </label>
//         <label className="block">
//           {label("Gender")}
//           <select value={form.gender} onChange={update("gender")} className="field">
//             <option value="">Select</option>
//             <option>Female</option>
//             <option>Male</option>
//             <option>Other</option>
//           </select>
//           {err("gender")}
//         </label>
//       </div>

//       <div className="grid gap-4 sm:grid-cols-2">
//         <label className="block">
//           {label("Mobile number")}
//           <input value={form.phone} onChange={update("phone")} maxLength={10} inputMode="numeric" className="field" />
//           {err("phone")}
//         </label>
//         <label className="block">
//           {label("Email")}
//           <input type="email" value={form.email} onChange={update("email")} className="field" />
//           {err("email")}
//         </label>
//       </div>

//       <label className="block">
//         {label("Current diagnosis / condition")}
//         <textarea rows={3} value={form.condition} onChange={update("condition")} className="field resize-none" placeholder="What has your doctor told you so far?" />
//         {err("condition")}
//       </label>

//       <label className="block">
//         {label("Your question for the specialist")}
//         <textarea rows={3} value={form.question} onChange={update("question")} className="field resize-none" placeholder="e.g. Is surgery really required? Are there other options?" />
//         {err("question")}
//       </label>

//       <div className="grid gap-4 sm:grid-cols-2">
//         <label className="block">
//           {label("Preferred language", false)}
//           <select value={form.language} onChange={update("language")} className="field">
//             {["English", "Telugu", "Hindi", "Tamil", "Kannada"].map((language) => <option key={language}>{language}</option>)}
//           </select>
//         </label>
//         <label className="block">
//           {label("Opinion format", false)}
//           <select value={form.mode} onChange={update("mode")} className="field">
//             <option>Written report</option>
//             <option>Video discussion</option>
//           </select>
//         </label>
//       </div>

//       <div>
//         {label("Medical records", false)}
//         <FileUploader files={files} setFiles={setFiles} />
//       </div>

//       <button type="submit" disabled={busy} className="btn-primary w-full disabled:opacity-60">
//         {busy ? <><Loader2 size={20} className="animate-spin" /> Please wait...</> : <>Submit second opinion request <ArrowRight size={19} /></>}
//       </button>
//     </form>
//   );
// }

// /** Right-side "Get a second opinion" popup. */
// function OpinionPopup({ open, service, onClose }) {
//   return (
//     <SidePopup open={open} onClose={onClose} title="Get a second opinion" subtitle={service?.name}>
//       {/* key makes the form start fresh every time the popup opens for a service */}
//       <Form key={service?.slug || "any"} service={service} onClose={onClose} />
//     </SidePopup>
//   );
// }

// /** Shared by the 3 pages: openFor(service) -> login (if needed) -> right-side popup. */
// function useOpinionPopup() {
//   const requireLogin = useRequireLogin();
//   const [popup, setPopup] = useState({ open: false, service: null });
//   const close = () => setPopup({ open: false, service: null });

//   const openFor = (service) =>
//     requireLogin(() => setPopup({ open: true, service }), "Please login to get a second opinion.");

//   return { openFor, popupEl: <OpinionPopup open={popup.open} service={popup.service} onClose={close} /> };
// }

// export default function SecondOpinion() {
//   const { openFor, popupEl } = useOpinionPopup();

//   return (
//     <>
//       <PageBanner
//         title="Get a Second Opinion"
//         subtitle="Confirm your diagnosis, surgery or test reports with an independent specialist before you decide."
//         crumbs={[{ label: "Second Opinion" }]}
//       />

//       {/* How it works */}
//       <section className="container-x py-8 lg:py-12">
//         <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
//           {howItWorks.map((step, index) => (
//             <div key={step.title} className="card flex gap-3 p-4">
//               <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-700 font-bold text-white">
//                 {index + 1}
//               </span>
//               <div className="min-w-0">
//                 <h3 className="font-bold leading-snug text-navy">{step.title}</h3>
//                 <p className="mt-0.5 hidden text-sm text-slate-600 sm:block">{step.text}</p>
//               </div>
//             </div>
//           ))}
//         </div>
//       </section>

//       {/* Service sections */}
//       <section className="bg-slate-50 pb-12 pt-8 lg:pb-16 lg:pt-12">
//         <div className="container-x">
//           <p className="eyebrow">Select medical service</p>
//           <p className="mt-1 flex items-center gap-2 text-slate-600">
//             <LockKeyhole size={17} className="text-brand-700" /> Login is required to submit a request.
//           </p>

//           {secondOpinionGroups.map((group) => {
//             const shown = group.items.slice(0, group.limit);
//             const more = group.items.length - shown.length;
//             return (
//               <div key={group.id} className="mt-9">
//                 <div className="flex flex-wrap items-end justify-between gap-2">
//                   <h2 className="text-2xl font-extrabold text-navy">{group.title}</h2>
//                   {more > 0 && (
//                     <Link to={`/second-opinion/all?group=${group.id}`} className="font-semibold text-sky-700 hover:underline">
//                       View all {group.items.length}
//                     </Link>
//                   )}
//                 </div>

//                 <ServiceGrid items={shown} onGet={openFor} />

//                 {more > 0 && (
//                   <div className="mt-5 text-center">
//                     <Link to={`/second-opinion/all?group=${group.id}`} className="btn-outline">
//                       View {more} more {group.title.toLowerCase()} <ArrowRight size={18} />
//                     </Link>
//                   </div>
//                 )}
//               </div>
//             );
//           })}

//           {/* not listed */}
//           <div className="card mt-12 flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
//             <div>
//               <h3 className="text-xl font-bold text-navy">Looking for something else?</h3>
//               <p className="mt-1 text-slate-600">If you don't find your speciality, send us your case anyway.</p>
//             </div>
//             <button onClick={() => openFor(null)} className="btn-primary w-full sm:w-auto">
//               Get a second opinion
//             </button>
//           </div>
//         </div>
//       </section>

//       {popupEl}
//     </>
//   );
// }

// const TABS = [
//   { id: "all", label: "All", items: [...medicalSpecialities, ...surgicalSpecialities, ...testSpecialities] },
//   { id: "medical", label: "Medical", items: medicalSpecialities },
//   { id: "surgical", label: "Surgical", items: surgicalSpecialities },
//   { id: "tests", label: "Tests & Diagnostics", items: testSpecialities },
// ];

// /** /second-opinion/all?group=medical|surgical|tests  -> every speciality with search + filter */
// export function SecondOpinionAll() {
//   const [params, setParams] = useSearchParams();
//   const { openFor, popupEl } = useOpinionPopup();
//   const [query, setQuery] = useState("");

//   const group = TABS.some((tab) => tab.id === params.get("group")) ? params.get("group") : "all";
//   const tab = TABS.find((item) => item.id === group);

//   const list = useMemo(() => {
//     const q = query.trim().toLowerCase();
//     if (!q) return tab.items;
//     return tab.items.filter((item) => `${item.name} ${item.text} ${item.covers.join(" ")}`.toLowerCase().includes(q));
//   }, [tab, query]);

//   return (
//     <>
//       <PageBanner
//         title="All Specialities & Services"
//         subtitle="Choose the speciality, surgery or test you want a second opinion on."
//         crumbs={[{ label: "Second Opinion", to: "/second-opinion" }, { label: "All services" }]}
//       />

//       <section className="container-x py-8 lg:py-12">
//         <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
//           <div className="flex flex-wrap gap-2">
//             {TABS.map((item) => (
//               <button
//                 key={item.id}
//                 onClick={() => setParams(item.id === "all" ? {} : { group: item.id })}
//                 className={`rounded-full border px-4 py-2 font-semibold transition ${
//                   group === item.id
//                     ? "border-brand-700 bg-brand-700 text-white"
//                     : "border-slate-200 bg-white text-slate-700 hover:border-brand-500"
//                 }`}
//               >
//                 {item.label} <span className="opacity-70">({item.items.length})</span>
//               </button>
//             ))}
//           </div>

//           <label className="relative block lg:w-80">
//             <Search size={19} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
//             <input
//               value={query}
//               onChange={(event) => setQuery(event.target.value)}
//               placeholder="Search speciality, surgery or test"
//               className="field pl-10"
//             />
//           </label>
//         </div>

//         <p className="mt-4 text-slate-600">{list.length} service(s)</p>

//         {list.length ? (
//           <ServiceGrid items={list} onGet={openFor} />
//         ) : (
//           <div className="card mx-auto mt-6 max-w-xl p-8 text-center">
//             <h3 className="text-xl font-bold">No service found</h3>
//             <p className="mt-1 text-slate-600">Try a different word, or send us your case anyway.</p>
//             <button onClick={() => openFor(null)} className="btn-primary mt-4">Get a second opinion</button>
//           </div>
//         )}
//       </section>

//       {popupEl}
//     </>
//   );
// }

// /** /second-opinion/:slug  -> details of one speciality */
// export function SecondOpinionDetails() {
//   const { slug } = useParams();
//   const item = getSecondOpinionService(slug);
//   const { openFor, popupEl } = useOpinionPopup();

//   if (!item) {
//     return (
//       <section className="container-x py-20 text-center">
//         <h1 className="text-3xl font-extrabold">Service not found</h1>
//         <p className="mt-2 text-slate-600">We could not find this speciality.</p>
//         <Link to="/second-opinion/all" className="btn-primary mt-6">View all services</Link>
//       </section>
//     );
//   }

//   const related = allSecondOpinionServices.filter((x) => x.group === item.group && x.slug !== item.slug).slice(0, 4);

//   return (
//     <>
//       <PageBanner
//         title={`${item.name} Second Opinion`}
//         subtitle={item.text}
//         crumbs={[
//           { label: "Second Opinion", to: "/second-opinion" },
//           { label: groupLabels[item.group], to: `/second-opinion/all?group=${item.group}` },
//           { label: item.name },
//         ]}
//       />

//       <section className="container-x grid gap-8 py-8 lg:grid-cols-[1fr_340px] lg:py-12">
//         {/* left: content */}
//         <div className="grid min-w-0 content-start gap-8">
//           <div className="card p-5 sm:p-7">
//             <h2 className="text-2xl font-extrabold text-navy">What our specialists review</h2>
//             <ul className="mt-4 grid gap-3 sm:grid-cols-2">
//               {item.covers.map((cover) => (
//                 <li key={cover} className="flex items-start gap-2 text-slate-700">
//                   <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-brand-600" /> {cover}
//                 </li>
//               ))}
//             </ul>
//           </div>

//           <div className="card p-5 sm:p-7">
//             <h2 className="flex items-center gap-2 text-2xl font-extrabold text-navy">
//               <FileUpIcon size={24} className="text-sky-700" /> What to upload
//             </h2>
//             <ul className="mt-4 grid gap-2 text-slate-700">
//               {whatToUpload[item.group].map((line) => (
//                 <li key={line} className="flex items-start gap-2">
//                   <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-brand-600" /> {line}
//                 </li>
//               ))}
//             </ul>
//             <p className="mt-3 text-sm text-slate-500">Images, PDFs and documents are all accepted, any number of files.</p>
//           </div>

//           <div className="card p-5 sm:p-7">
//             <h2 className="text-2xl font-extrabold text-navy">How it works</h2>
//             <ol className="mt-4 grid gap-4 sm:grid-cols-2">
//               {howItWorks.map((step, index) => (
//                 <li key={step.title} className="flex gap-3">
//                   <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-700 font-bold text-white">{index + 1}</span>
//                   <span>
//                     <b className="block text-navy">{step.title}</b>
//                     <span className="text-slate-600">{step.text}</span>
//                   </span>
//                 </li>
//               ))}
//             </ol>
//           </div>

//           <div className="card p-5 sm:p-7">
//             <h2 className="text-2xl font-extrabold text-navy">Common questions</h2>
//             <div className="mt-3 divide-y divide-slate-100">
//               {faqs.map((faq) => (
//                 <details key={faq.q} className="group py-3">
//                   <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-semibold text-navy">
//                     {faq.q}
//                     <ChevronDown size={20} className="shrink-0 transition group-open:rotate-180" />
//                   </summary>
//                   <p className="mt-2 text-slate-600">{faq.a}</p>
//                 </details>
//               ))}
//             </div>
//           </div>
//         </div>

//         {/* right: sticky action card */}
//         <aside className="lg:sticky lg:top-28 lg:self-start">
//           <div className="card p-5 sm:p-6">
//             <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-700">
//               <ServiceIcon name={item.icon} size={30} />
//             </span>
//             <h3 className="mt-3 text-xl font-bold text-navy">{item.name}</h3>
//             {item.price > 0 && (
//               <p className="mt-1 text-slate-600">
//                 Starting from <b className="text-2xl text-brand-800">₹{item.price.toLocaleString("en-IN")}</b>
//               </p>
//             )}
//             <button onClick={() => openFor(item)} className="btn-primary mt-4 w-full">
//               Get a second opinion <ArrowRight size={19} />
//             </button>
//             <Link to="/request-quote" className="btn-outline mt-3 w-full">Request a quote</Link>
//             <p className="mt-3 text-xs text-slate-500">
//               A second opinion helps you decide. It does not replace a consultation with your own doctor.
//             </p>
//           </div>
//         </aside>
//       </section>

//       {related.length > 0 && (
//         <section className="bg-slate-50 py-10 lg:py-14">
//           <div className="container-x">
//             <div className="flex flex-wrap items-end justify-between gap-2">
//               <h2 className="text-2xl font-extrabold text-navy">Other {groupLabels[item.group].toLowerCase()} services</h2>
//               <Link to={`/second-opinion/all?group=${item.group}`} className="font-semibold text-sky-700 hover:underline">
//                 View all
//               </Link>
//             </div>
//             <ServiceGrid items={related} onGet={openFor} />
//           </div>
//         </section>
//       )}

//       {popupEl}
//     </>
//   );
// }


