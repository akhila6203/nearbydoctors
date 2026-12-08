import { Link } from "react-router-dom";
import {
  Activity, ArrowRight, Baby, Bone, Brain, Droplets, Ear, Eye, HeartPulse, Microscope,
  Pill, ScanLine, Scissors, ShieldCheck, Smile, Stethoscope, Syringe,
} from "lucide-react";

const ICONS = {
  heart: HeartPulse, brain: Brain, bone: Bone, eye: Eye, baby: Baby, scan: ScanLine,
  microscope: Microscope, syringe: Syringe, scissors: Scissors, activity: Activity,
  droplets: Droplets, pill: Pill, ear: Ear, smile: Smile, stethoscope: Stethoscope, shield: ShieldCheck,
};

export const ServiceIcon = ({ name, size = 26 }) => {
  const Icon = ICONS[name] || Stethoscope;
  return <Icon size={size} />;
};

const CLAMP_3 = { display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" };

/** One service card. onGet(item) is called when "Get a second opinion" is clicked. */
export function ServiceCard({ item, onGet }) {
  return (
    <article className="card flex h-full min-w-0 flex-col p-5 transition hover:-translate-y-1 hover:shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
          <ServiceIcon name={item.icon} />
        </span>
        {item.price > 0 && (
          <span className="rounded-full bg-sky-50 px-3 py-1 text-sm font-semibold text-sky-700">
            from ₹{item.price.toLocaleString("en-IN")}
          </span>
        )}
      </div>

      <h3 className="mt-3 text-lg font-bold leading-snug text-navy">{item.name}</h3>
      <p style={CLAMP_3} className="mt-1 flex-1 text-slate-600">{item.text}</p>

      <Link
        to={`/second-opinion/${item.slug}`}
        className="mt-3 inline-flex items-center gap-1 font-semibold text-sky-700 hover:underline"
      >
        Read more <ArrowRight size={16} />
      </Link>
      <button onClick={() => onGet(item)} className="btn-primary mt-3 w-full">
        Get a second opinion
      </button>
    </article>
  );
}

/** Responsive grid of cards: 1 column on mobile, 2 on tablet, 3-4 on desktop. */
export function ServiceGrid({ items, onGet }) {
  return (
    <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {items.map((item) => (
        <ServiceCard key={item.slug} item={item} onGet={onGet} />
      ))}
    </div>
  );
}
