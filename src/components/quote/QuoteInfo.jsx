import { AlertCircle, CheckCircle2, FileText, FolderOpen, Scale, Stethoscope, Users } from "lucide-react";

/**
 * LEFT SIDE of the Request a Quote page: what is needed before and while filling the form.
 * Edit the arrays below to change the content.
 */
const STEPS = [
  { icon: Stethoscope, title: "Choose doctors", text: "Pick one doctor, or select many to compare." },
  { icon: FileText, title: "Share details", text: "Patient details, treatment needed and reports." },
  { icon: Scale, title: "Compare and choose", text: "See every quote side by side and choose the doctor you want." },
];

const REQUIRED = [
  "At least one doctor",
  "Patient full name, age and gender",
  "A mobile number doctors can reach (10 digits)",
  "Treatment, surgery or test you need a quote for",
  "Whether the patient is taking any treatment now (Yes / No)",
  "Your agreement to share the details with the doctors",
];

const OPTIONAL = [
  "Date of birth, email and address",
  "Health conditions, allergies and insurance",
  "Vitals: height, weight, BP, sugar, pulse, SpO2",
  "Reports, scans and prescriptions",
];

const BY_TYPE = [
  { title: "Surgery or procedure", items: ["Doctor's advice or diagnosis note", "Recent scans and blood reports", "Earlier surgery or hospital records", "Insurance details, if any"] },
  { title: "Test or scan", items: ["Doctor's prescription or test request", "Earlier reports, to compare with"] },
  { title: "Consultation", items: ["Latest prescription", "Reports you already have"] },
];

const Block = ({ icon: Icon, title, tone = "brand", children }) => (
  <section className="rounded-2xl border border-slate-100 bg-white p-4 shadow-card sm:p-5">
    <h3 className="flex items-center gap-2 text-base font-extrabold text-navy sm:text-lg">
      <span className={`grid h-8 w-8 place-items-center rounded-lg ${tone === "amber" ? "bg-amber-50 text-amber-700" : "bg-brand-50 text-brand-700"}`}>
        <Icon size={18} />
      </span>
      {title}
    </h3>
    <div className="mt-3">{children}</div>
  </section>
);

const Tick = ({ items, tone = "brand" }) => (
  <ul className="grid gap-2">
    {items.map((item) => (
      <li key={item} className="flex items-start gap-2.5 text-sm leading-6 text-slate-700 sm:text-[15px]">
        <CheckCircle2 size={18} className={`mt-0.5 shrink-0 ${tone === "amber" ? "text-amber-600" : "text-brand-600"}`} />
        <span>{item}</span>
      </li>
    ))}
  </ul>
);

export default function QuoteInfo() {
  return (
    <div className="grid gap-4">
      {/* how it works */}
      <section className="rounded-2xl bg-gradient-to-br from-[#002757] via-[#0b4a82] to-[#00866a] p-5 text-white shadow-soft sm:p-6">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#9ce8cd]">How it works</p>
        <h2 className="mt-1 text-xl font-extrabold text-white sm:text-2xl">Get quotes, compare, then decide</h2>
        <ol className="mt-4 grid gap-3">
          {STEPS.map(({ icon: Icon, title, text }, index) => (
            <li key={title} className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/15 text-white">
                <Icon size={20} />
              </span>
              <span>
                <span className="block font-bold text-white">{index + 1}. {title}</span>
                <span className="block text-sm leading-5 text-white/85">{text}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <Block icon={AlertCircle} title="Must fill (required)" tone="amber">
        <Tick items={REQUIRED} tone="amber" />
        <p className="mt-3 text-xs text-slate-500">Fields marked * in the form are required. Everything else is optional.</p>
      </Block>

      <Block icon={FileText} title="Optional, but gives a better quote">
        <Tick items={OPTIONAL} />
      </Block>

      <Block icon={FolderOpen} title="Keep these documents ready">
        <div className="grid gap-4">
          {BY_TYPE.map((group) => (
            <div key={group.title}>
              <p className="text-sm font-bold text-brand-800">{group.title}</p>
              <ul className="mt-1.5 grid gap-1 text-sm leading-6 text-slate-700">
                {group.items.map((item) => (
                  <li key={item} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-slate-500">Photos or PDFs are fine. Clear, readable copies help doctors the most.</p>
      </Block>

      <Block icon={Users} title="One doctor or many?">
        <ul className="grid gap-2 text-sm leading-6 text-slate-700 sm:text-[15px]">
          <li><b className="text-navy">One doctor:</b> choose this when you already know who you want to consult.</li>
          <li><b className="text-navy">Many doctors:</b> the same request goes to everyone you select. Each doctor replies with their own quote.</li>
          <li><b className="text-navy">You decide:</b> compare the quotes you receive and choose any one doctor. You can change your choice later.</li>
        </ul>
        <p className="mt-3 rounded-xl bg-sky-50 px-3 py-2 text-xs leading-5 text-sky-900 sm:text-sm">
          A quote is an estimate from the doctor. The final cost is confirmed after consultation.
        </p>
      </Block>
    </div>
  );
}
