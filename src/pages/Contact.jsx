
import { useState } from "react";
import {
  CheckCircle2,
  Mail,
  Send,
  ArrowUpRight,
} from "lucide-react";

import PageBanner from "../components/PageBanner";
import { site } from "../data/site";

const SUBJECTS = [
  "Quotation Question",
  "Doctor or Appointment",
  "Reports & Prescriptions",
  "Payments & Refunds",
  "Technical Issue",
  "Feedback",
  "Other",
];

const EMPTY = {
  name: "",
  email: "",
  phone: "",
  subject: "",
  message: "",
};

function Field({ label, required, error, span = "", children }) {
  return (
    <label className={`block min-w-0 ${span}`}>
      <span className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
        {required && <span className="text-red-600"> *</span>}
      </span>

      {children}

      {error && (
        <span className="mt-1 block text-sm text-red-600">
          {error}
        </span>
      )}
    </label>
  );
}

export default function Contact() {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);

  const contactEmail = site.email?.trim();

  const update = (key) => (e) => {
    setForm((current) => ({
      ...current,
      [key]: e.target.value,
    }));

    setErrors((current) => ({
      ...current,
      [key]: "",
    }));

    setSent(false);
  };

  const submit = (e) => {
    e.preventDefault();

    const next = {};

    if (!form.name.trim())
      next.name = "Please enter your full name.";

    if (!form.email.trim())
      next.email = "Please enter your email address.";
    else if (!/^\S+@\S+\.\S+$/.test(form.email.trim()))
      next.email = "Enter a valid email address.";

    if (
      form.phone.trim() &&
      !/^[6-9]\d{9}$/.test(form.phone.replace(/\s+/g, ""))
    ) {
      next.phone = "Enter a valid 10 digit mobile number.";
    }

    if (!form.message.trim())
      next.message = "Please write your message.";

    setErrors(next);

    if (Object.keys(next).length) return;

    // Connect your contact API here.
    setSent(true);
    setForm(EMPTY);
  };

  const control =
    "w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-base text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-100";

  return (
    <>
      <PageBanner
        compact
        title="Contact Us"
        subtitle="Questions, feedback or want to list your clinic? We are happy to help."
        crumbs={[{ label: "Contact" }]}
      />

      <section className="container-x py-9 sm:py-12 lg:py-14">

        <div className="grid items-start gap-6 lg:grid-cols-[0.85fr_1.5fr] lg:gap-8">

          {/* LEFT: Contact Information */}
          <div className="space-y-5">

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 sm:p-7">

              <div className="mb-4 grid h-12 w-12 place-items-center rounded-lg bg-brand-50 text-brand-700">
                <Mail size={25} />
              </div>

              <h2 className="text-2xl font-bold text-navy">
                Get in Touch
              </h2>

              <p className="mt-3 text-base leading-7 text-slate-600">
                Have questions about finding doctors, appointments,
                second opinions or our services? Feel free to contact
                our team. We are happy to assist you.
              </p>

            </div>

            {/* Email Card */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-200">

              <div className="flex items-center gap-4">

                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-700">
                  <Mail size={23} />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="font-bold text-navy">
                    Email Us
                  </h3>

                  {contactEmail ? (
                    <a
                      href={`mailto:${contactEmail}`}
                      className="mt-1 block break-all text-base text-slate-600 hover:text-brand-700"
                    >
                      {contactEmail}
                    </a>
                  ) : (
                    <p className="mt-1 text-sm text-slate-500">
                      Email details coming soon.
                    </p>
                  )}
                </div>

                {contactEmail && (
                  <a
                    href={`mailto:${contactEmail}`}
                    aria-label="Send email"
                    className="text-brand-700 hover:text-brand-900"
                  >
                    <ArrowUpRight size={20} />
                  </a>
                )}

              </div>
            </div>

          </div>

          {/* RIGHT: Contact Form */}
          <form
            onSubmit={submit}
            noValidate
            className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 lg:p-8"
          >

            <h2 className="text-2xl font-bold text-navy">
              Send us a Message
            </h2>

            <p className="mt-2 text-base text-slate-600">
              Fill in the details below and our team will get back to you.
            </p>

            {sent && (
              <p
                role="status"
                className="mt-4 flex items-center gap-2 rounded-lg bg-brand-50 p-4 font-semibold text-brand-800"
              >
                <CheckCircle2 size={20} />
                Thank you! We will get back to you soon.
              </p>
            )}

            <div className="mt-6 grid gap-x-4 gap-y-5 sm:grid-cols-2">

              <Field label="Full Name" required error={errors.name}>
                <input
                  value={form.name}
                  onChange={update("name")}
                  className={control}
                  placeholder="Enter your full name"
                  autoComplete="name"
                />
              </Field>

              <Field label="Email Address" required error={errors.email}>
                <input
                  type="email"
                  value={form.email}
                  onChange={update("email")}
                  className={control}
                  placeholder="you@example.com"
                  autoComplete="email"
                />
              </Field>

              <Field label="Phone Number" error={errors.phone}>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={update("phone")}
                  inputMode="numeric"
                  maxLength={10}
                  className={control}
                  placeholder="98765 43210"
                  autoComplete="tel"
                />
              </Field>

              <Field label="Subject">
                <select
                  value={form.subject}
                  onChange={update("subject")}
                  className={control}
                >
                  <option value="">Select a subject</option>

                  {SUBJECTS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </Field>

              <Field
                label="Message"
                required
                error={errors.message}
                span="sm:col-span-2"
              >
                <textarea
                  rows={5}
                  value={form.message}
                  onChange={update("message")}
                  className={`${control} resize-y`}
                  placeholder="Tell us about your enquiry..."
                />
              </Field>

            </div>

            <button
              type="submit"
              className="btn-primary mt-6 inline-flex w-full items-center justify-center gap-2 sm:w-auto"
            >
              <Send size={18} />
              Send Message
            </button>

          </form>

        </div>
      </section>
    </>
  );
}











// import { useState } from "react";
// import { CheckCircle2, Mail, MapPin, MessageCircle, Phone, Send } from "lucide-react";
// import PageBanner from "../components/PageBanner";
// import { site } from "../data/site";

// const SUBJECTS = [
//   "Quotation Question",
//   "Doctor or Appointment",
//   "Reports & Prescriptions",
//   "Payments & Refunds",
//   "Technical Issue",
//   "Feedback",
//   "Other",
// ];

// const EMPTY = { name: "", email: "", phone: "", subject: "", message: "" };

// /** Label + input wrapper. `span` lets a field take the full row. */
// function Field({ label, required, error, span = "", children }) {
//   return (
//     <label className={`block min-w-0 ${span}`}>
//       <span className="mb-1.5 block text-[13px] font-bold uppercase tracking-wide text-slate-600">
//         {label}
//         {required && <span className="text-red-600"> *</span>}
//       </span>
//       {children}
//       {error && <span className="mt-1 block text-sm font-medium text-red-600">{error}</span>}
//     </label>
//   );
// }

// export default function Contact() {
//   const [form, setForm] = useState(EMPTY);
//   const [errors, setErrors] = useState({});
//   const [sent, setSent] = useState(false);

//   const update = (key) => (e) => {
//     const value = e.target.value;
//     setForm((current) => ({ ...current, [key]: value }));
//     setErrors((current) => ({ ...current, [key]: "" }));
//     setSent(false);
//   };

//   const submit = (e) => {
//     e.preventDefault();

//     const next = {};
//     if (!form.name.trim()) next.name = "Please enter your full name.";
//     if (!form.email.trim()) next.email = "Please enter your email address.";
//     else if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = "Enter a valid email address.";
//     if (form.phone.trim() && !/^[6-9]\d{9}$/.test(form.phone.replace(/\s+/g, ""))) {
//       next.phone = "Enter a valid 10 digit mobile number.";
//     }
//     if (!form.message.trim()) next.message = "Please write your message.";

//     setErrors(next);
//     if (Object.keys(next).length) return;

//     // TODO: send to your backend, e.g. POST {VITE_API_BASE_URL}/api/contact
//     setSent(true);
//     setForm(EMPTY);
//   };

//   // Left side cards: Email, Call us, WhatsApp, Visit us
//   const info = [
//     { icon: Mail, title: "Email us", text: site.email, href: `mailto:${site.email}` },
//     // { icon: Phone, title: "Call us", text: site.phone, href: site.phoneHref },
//     // { icon: MessageCircle, title: "WhatsApp", text: site.phone, href: site.whatsappHref, external: true },
//     { icon: MapPin, title: "Visit us", text: site.address },
//   ];

//   const control = "field py-2.5";

//   return (
//     <>
//       <PageBanner
//         compact
//         title="Contact Us"
//         subtitle="Questions, feedback or want to list your clinic? We are happy to help."
//         crumbs={[{ label: "Contact" }]}
//       />

//       <section className="container-x py-8 sm:py-10 lg:py-12">
//         <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
//           {/* LEFT: contact details */}
//           <div className="grid content-start gap-4">
//             {info.map(({ icon: Icon, title, text, href, external }) => {
//               const body = (
//                 <>
//                   <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700 transition group-hover:bg-brand-700 group-hover:text-white">
//                     <Icon size={24} />
//                   </span>
//                   <span className="min-w-0">
//                     <span className="block font-bold text-navy">{title}</span>
//                     <span className="block break-words text-slate-600">{text}</span>
//                   </span>
//                 </>
//               );

//               const cardClass = "card group flex items-start gap-4 p-5";

//               return href ? (
//                 <a
//                   key={title}
//                   href={href}
//                   className={`${cardClass} transition hover:border-brand-200 hover:shadow-soft`}
//                   {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
//                 >
//                   {body}
//                 </a>
//               ) : (
//                 <div key={title} className={cardClass}>
//                   {body}
//                 </div>
//               );
//             })}
//           </div>

//           {/* RIGHT: form */}
//           <form onSubmit={submit} noValidate className="card min-w-0 p-5 sm:p-7">
//             <h2 className="text-2xl font-extrabold text-navy">Send us a message</h2>
//             <p className="mt-1 text-slate-600">Fill in the details below and our team will get back to you.</p>

//             {sent && (
//               <p
//                 role="status"
//                 className="mt-4 flex items-center gap-2 rounded-xl bg-brand-50 p-4 font-semibold text-brand-800"
//               >
//                 <CheckCircle2 size={20} className="shrink-0" /> Thank you! We will get back to you soon.
//               </p>
//             )}

//             <div className="mt-5 grid gap-x-4 gap-y-4 sm:grid-cols-2">
//               <Field label="Full name" required error={errors.name}>
//                 <input
//                   value={form.name}
//                   onChange={update("name")}
//                   className={control}
//                   placeholder="e.g. Riya Sharma"
//                   autoComplete="name"
//                 />
//               </Field>

//               <Field label="Email address" required error={errors.email}>
//                 <input
//                   type="email"
//                   value={form.email}
//                   onChange={update("email")}
//                   className={control}
//                   placeholder="you@example.com"
//                   autoComplete="email"
//                 />
//               </Field>

//               <Field label="Phone number" error={errors.phone}>
//                 <input
//                   value={form.phone}
//                   onChange={update("phone")}
//                   inputMode="numeric"
//                   maxLength={10}
//                   className={control}
//                   placeholder="98765 43210"
//                   autoComplete="tel"
//                 />
//               </Field>

//               <Field label="Subject">
//                 <select value={form.subject} onChange={update("subject")} className={control}>
//                   <option value="">Select a subject</option>
//                   {SUBJECTS.map((item) => (
//                     <option key={item} value={item}>
//                       {item}
//                     </option>
//                   ))}
//                 </select>
//               </Field>

//               <Field label="Message" required error={errors.message} span="sm:col-span-2">
//                 <textarea
//                   rows={5}
//                   value={form.message}
//                   onChange={update("message")}
//                   className={`${control} resize-none`}
//                   placeholder="Tell us about your question, treatment or quotation..."
//                 />
//               </Field>
//             </div>

//             <button type="submit" className="btn-primary mt-5 w-full uppercase tracking-wide sm:w-auto">
//               <Send size={19} /> Send message
//             </button>
//           </form>
//         </div>
//       </section>
//     </>
//   );
// }



