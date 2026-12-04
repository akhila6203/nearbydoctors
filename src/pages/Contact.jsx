import { useState } from "react";
import { CheckCircle2, Clock3, Mail, MapPin, Phone, Send } from "lucide-react";
import PageBanner from "../components/PageBanner";
import { site } from "../data/site";

export default function Contact() {
  const [form, setForm] = useState({ name: "", phone: "", email: "", message: "" });
  const [sent, setSent] = useState(false);
  const update = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    // TODO: send to your backend, e.g. POST {VITE_API_BASE_URL}/api/contact
    setSent(true);
    setForm({ name: "", phone: "", email: "", message: "" });
  };

  const info = [
    { icon: Phone, title: "Call us", text: site.phone, href: site.phoneHref },
    { icon: Mail, title: "Email us", text: site.email, href: `mailto:${site.email}` },
    { icon: MapPin, title: "Visit us", text: site.address },
    { icon: Clock3, title: "Working hours", text: site.hours }
  ];

  return (
    <>
      <PageBanner title="Contact Us" subtitle="Questions, feedback or want to list your clinic? We are happy to help." crumbs={[{ label: "Contact" }]} />
      <section className="container-x py-14">
        <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <div className="grid content-start gap-4">
            {info.map(({ icon: Icon, title, text, href }) => (
              <div key={title} className="card flex items-start gap-4 p-5">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700"><Icon size={24} /></span>
                <div><p className="font-bold text-navy">{title}</p>{href ? <a href={href} className="text-slate-600 hover:text-brand-700">{text}</a> : <p className="text-slate-600">{text}</p>}</div>
              </div>
            ))}
            <iframe title="Our location" loading="lazy" className="h-64 w-full rounded-2xl border-0 bg-brand-50" src="https://www.openstreetmap.org/export/embed.html?bbox=78.49%2C17.29%2C78.51%2C17.31&layer=mapnik&marker=17.2987%2C78.5008" />
          </div>

          <form onSubmit={submit} className="card grid gap-5 p-6 sm:grid-cols-2 sm:p-8">
            <h2 className="text-2xl font-extrabold sm:col-span-2">Send us a message</h2>
            {sent && <p className="flex items-center gap-2 rounded-xl bg-brand-50 p-4 font-semibold text-brand-800 sm:col-span-2"><CheckCircle2 size={20} /> Thank you! We will get back to you soon.</p>}
            <div><label htmlFor="c-name" className="font-semibold text-navy">Name *</label><input id="c-name" required value={form.name} onChange={update("name")} className="field mt-2" /></div>
            <div><label htmlFor="c-phone" className="font-semibold text-navy">Mobile number *</label><input id="c-phone" required inputMode="numeric" pattern="[6-9][0-9]{9}" title="10 digit mobile number" value={form.phone} onChange={update("phone")} className="field mt-2" /></div>
            <div className="sm:col-span-2"><label htmlFor="c-email" className="font-semibold text-navy">Email</label><input id="c-email" type="email" value={form.email} onChange={update("email")} className="field mt-2" /></div>
            <div className="sm:col-span-2"><label htmlFor="c-msg" className="font-semibold text-navy">Message *</label><textarea id="c-msg" required rows={5} value={form.message} onChange={update("message")} className="field mt-2" /></div>
            <div className="sm:col-span-2"><button type="submit" className="btn-primary"><Send size={19} /> Send message</button></div>
          </form>
        </div>
      </section>
    </>
  );
}
