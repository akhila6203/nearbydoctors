import { useState } from "react";
import { CheckCircle2, Mail, MapPin, MessageCircle, Phone, Send } from "lucide-react";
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

const EMPTY = { name: "", email: "", phone: "", subject: "", message: "" };

/** Label + input wrapper. `span` lets a field take the full row. */
function Field({ label, required, error, span = "", children }) {
  return (
    <label className={`block min-w-0 ${span}`}>
      <span className="mb-1.5 block text-[13px] font-bold uppercase tracking-wide text-slate-600">
        {label}
        {required && <span className="text-red-600"> *</span>}
      </span>
      {children}
      {error && <span className="mt-1 block text-sm font-medium text-red-600">{error}</span>}
    </label>
  );
}

export default function Contact() {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);

  const update = (key) => (e) => {
    const value = e.target.value;
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: "" }));
    setSent(false);
  };

  const submit = (e) => {
    e.preventDefault();

    const next = {};
    if (!form.name.trim()) next.name = "Please enter your full name.";
    if (!form.email.trim()) next.email = "Please enter your email address.";
    else if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = "Enter a valid email address.";
    if (form.phone.trim() && !/^[6-9]\d{9}$/.test(form.phone.replace(/\s+/g, ""))) {
      next.phone = "Enter a valid 10 digit mobile number.";
    }
    if (!form.message.trim()) next.message = "Please write your message.";

    setErrors(next);
    if (Object.keys(next).length) return;

    // TODO: send to your backend, e.g. POST {VITE_API_BASE_URL}/api/contact
    setSent(true);
    setForm(EMPTY);
  };

  // Left side cards: Email, Call us, WhatsApp, Visit us
  const info = [
    { icon: Mail, title: "Email us", text: site.email, href: `mailto:${site.email}` },
    { icon: Phone, title: "Call us", text: site.phone, href: site.phoneHref },
    { icon: MessageCircle, title: "WhatsApp", text: site.phone, href: site.whatsappHref, external: true },
    { icon: MapPin, title: "Visit us", text: site.address },
  ];

  const control = "field py-2.5";

  return (
    <>
      <PageBanner
        compact
        title="Contact Us"
        subtitle="Questions, feedback or want to list your clinic? We are happy to help."
        crumbs={[{ label: "Contact" }]}
      />

      <section className="container-x py-8 sm:py-10 lg:py-12">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
          {/* LEFT: contact details */}
          <div className="grid content-start gap-4">
            {info.map(({ icon: Icon, title, text, href, external }) => {
              const body = (
                <>
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700 transition group-hover:bg-brand-700 group-hover:text-white">
                    <Icon size={24} />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-bold text-navy">{title}</span>
                    <span className="block break-words text-slate-600">{text}</span>
                  </span>
                </>
              );

              const cardClass = "card group flex items-start gap-4 p-5";

              return href ? (
                <a
                  key={title}
                  href={href}
                  className={`${cardClass} transition hover:border-brand-200 hover:shadow-soft`}
                  {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
                >
                  {body}
                </a>
              ) : (
                <div key={title} className={cardClass}>
                  {body}
                </div>
              );
            })}
          </div>

          {/* RIGHT: form */}
          <form onSubmit={submit} noValidate className="card min-w-0 p-5 sm:p-7">
            <h2 className="text-2xl font-extrabold text-navy">Send us a message</h2>
            <p className="mt-1 text-slate-600">Fill in the details below and our team will get back to you.</p>

            {sent && (
              <p
                role="status"
                className="mt-4 flex items-center gap-2 rounded-xl bg-brand-50 p-4 font-semibold text-brand-800"
              >
                <CheckCircle2 size={20} className="shrink-0" /> Thank you! We will get back to you soon.
              </p>
            )}

            <div className="mt-5 grid gap-x-4 gap-y-4 sm:grid-cols-2">
              <Field label="Full name" required error={errors.name}>
                <input
                  value={form.name}
                  onChange={update("name")}
                  className={control}
                  placeholder="e.g. Riya Sharma"
                  autoComplete="name"
                />
              </Field>

              <Field label="Email address" required error={errors.email}>
                <input
                  type="email"
                  value={form.email}
                  onChange={update("email")}
                  className={control}
                  placeholder="you@example.com"
                  autoComplete="email"
                />
              </Field>

              <Field label="Phone number" error={errors.phone}>
                <input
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
                <select value={form.subject} onChange={update("subject")} className={control}>
                  <option value="">Select a subject</option>
                  {SUBJECTS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Message" required error={errors.message} span="sm:col-span-2">
                <textarea
                  rows={5}
                  value={form.message}
                  onChange={update("message")}
                  className={`${control} resize-none`}
                  placeholder="Tell us about your question, treatment or quotation..."
                />
              </Field>
            </div>

            <button type="submit" className="btn-primary mt-5 w-full uppercase tracking-wide sm:w-auto">
              <Send size={19} /> Send message
            </button>
          </form>
        </div>
      </section>
    </>
  );
}








// import { useState } from "react";
// import { CheckCircle2, Clock3, Mail, MapPin, Phone, Send } from "lucide-react";
// import PageBanner from "../components/PageBanner";
// import { site } from "../data/site";

// export default function Contact() {
//   const [form, setForm] = useState({ name: "", phone: "", email: "", message: "" });
//   const [sent, setSent] = useState(false);
//   const update = (k) => (e) => setForm({ ...form, [k]: e.target.value });

//   const submit = (e) => {
//     e.preventDefault();
//     // TODO: send to your backend, e.g. POST {VITE_API_BASE_URL}/api/contact
//     setSent(true);
//     setForm({ name: "", phone: "", email: "", message: "" });
//   };

//   const info = [
//     { icon: Phone, title: "Call us", text: site.phone, href: site.phoneHref },
//     { icon: Mail, title: "Email us", text: site.email, href: `mailto:${site.email}` },
//     { icon: MapPin, title: "Visit us", text: site.address },
//     { icon: Clock3, title: "Working hours", text: site.hours }
//   ];

//   return (
//     <>
//       <PageBanner title="Contact Us" subtitle="Questions, feedback or want to list your clinic? We are happy to help." crumbs={[{ label: "Contact" }]} />
//       <section className="container-x py-14">
//         <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
//           <div className="grid content-start gap-4">
//             {info.map(({ icon: Icon, title, text, href }) => (
//               <div key={title} className="card flex items-start gap-4 p-5">
//                 <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700"><Icon size={24} /></span>
//                 <div><p className="font-bold text-navy">{title}</p>{href ? <a href={href} className="text-slate-600 hover:text-brand-700">{text}</a> : <p className="text-slate-600">{text}</p>}</div>
//               </div>
//             ))}
//             <iframe title="Our location" loading="lazy" className="h-64 w-full rounded-2xl border-0 bg-brand-50" src="https://www.openstreetmap.org/export/embed.html?bbox=78.49%2C17.29%2C78.51%2C17.31&layer=mapnik&marker=17.2987%2C78.5008" />
//           </div>

//           <form onSubmit={submit} className="card grid gap-5 p-6 sm:grid-cols-2 sm:p-8">
//             <h2 className="text-2xl font-extrabold sm:col-span-2">Send us a message</h2>
//             {sent && <p className="flex items-center gap-2 rounded-xl bg-brand-50 p-4 font-semibold text-brand-800 sm:col-span-2"><CheckCircle2 size={20} /> Thank you! We will get back to you soon.</p>}
//             <div><label htmlFor="c-name" className="font-semibold text-navy">Name *</label><input id="c-name" required value={form.name} onChange={update("name")} className="field mt-2" /></div>
//             <div><label htmlFor="c-phone" className="font-semibold text-navy">Mobile number *</label><input id="c-phone" required inputMode="numeric" pattern="[6-9][0-9]{9}" title="10 digit mobile number" value={form.phone} onChange={update("phone")} className="field mt-2" /></div>
//             <div className="sm:col-span-2"><label htmlFor="c-email" className="font-semibold text-navy">Email</label><input id="c-email" type="email" value={form.email} onChange={update("email")} className="field mt-2" /></div>
//             <div className="sm:col-span-2"><label htmlFor="c-msg" className="font-semibold text-navy">Message *</label><textarea id="c-msg" required rows={5} value={form.message} onChange={update("message")} className="field mt-2" /></div>
//             <div className="sm:col-span-2"><button type="submit" className="btn-primary"><Send size={19} /> Send message</button></div>
//           </form>
//         </div>
//       </section>
//     </>
//   );
// }
