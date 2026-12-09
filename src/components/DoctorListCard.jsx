import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Award,
  BadgeCheck,
  CalendarDays,
  Check,
  FileText,
  Hospital,
  IndianRupee,
  Info,
  MapPin,
  Navigation,
  PhoneCall,
  Share2,
  Star,
  Stethoscope,
  Video,
} from "lucide-react";
import DoctorAvatar from "./DoctorAvatar";
import { specialityName } from "./DoctorCard";
import { getSpecialitySlug } from "../utils/speciality";
import { site } from "../data/site";

/** limits long names / addresses to 2 lines */
const CLAMP_2 = {
  display: "-webkit-box",
  WebkitLineClamp: 2,
  WebkitBoxOrient: "vertical",
  overflow: "hidden",
};

/**
 * Which consultation types a doctor offers.
 * Registered doctors: set  consultation: "clinic" | "online" | "both"  (or an array like ["clinic","online"]).
 * If nothing is set, the doctor is treated as "clinic". Google listings are always clinic.
 */
export function getConsultModes(doctor) {
  if (doctor.source === "google") return { clinic: true, online: false };

  const raw = doctor.consultation ?? doctor.consultationType ?? doctor.consultationModes;
  const list = (Array.isArray(raw) ? raw : raw ? [raw] : []).map((item) => String(item).toLowerCase());

  const both = list.includes("both");
  const online = doctor.online === true || both || list.some((item) => /online|video|tele/.test(item));
  const clinic = both || list.some((item) => /clinic|person|offline/.test(item)) || !online;

  return { clinic, online };
}

const platform = site.platformFee || { price: 99, mrp: 299, note: "For Pre-Estimate of Treatment Cost" };
const platformOff = platform.mrp > platform.price ? Math.round(((platform.mrp - platform.price) / platform.mrp) * 100) : 0;

const modeLabel = (modes) => (modes.clinic && modes.online ? "Clinic & Online" : modes.online ? "Online only" : "Clinic only");
const feeNote = (modes) =>
  modes.clinic && modes.online ? "Clinic & online consultation" : modes.online ? "Online consultation" : "In-clinic consultation";

function Chip({ icon: Icon, children }) {
  return (
    <span className="inline-flex max-w-full items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[13px] font-medium text-slate-700">
      <Icon size={13} className="shrink-0 text-brand-700" />
      <span className="truncate">{children}</span>
    </span>
  );
}

function RatingPill({ doctor }) {
  const google = doctor.source === "google";
  if (doctor.rating === null || doctor.rating === undefined) return null;

  if (!google && !doctor.reviews) {
    return <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-1 text-[13px] font-bold text-amber-700">New</span>;
  }

  const count = doctor.reviews;
  const word = google ? "reviews" : count === 1 ? "Feedback" : "Feedbacks";

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[13px] font-bold text-amber-700 ring-1 ring-amber-100">
      <Star size={13} fill="currentColor" />
      {Number(doctor.rating).toFixed(1)}
      {count !== null && count !== undefined && <span className="font-medium text-amber-700/80">· {count} {word}</span>}
    </span>
  );
}

export default function DoctorListCard({ doctor }) {
  const [copied, setCopied] = useState(false);

  const google = doctor.source === "google";
  const profile = `/doctors/${doctor.id}`;
  const book = `/appointment?doctor=${doctor.id}`;
  const quote = `/request-quote?doctor=${doctor.id}`;
  const mapLink = doctor.mapUrl || doctor.directionsUrl || "";
  const speciality = specialityName(getSpecialitySlug(doctor));
  const modes = getConsultModes(doctor);
  const ModeIcon = modes.online && !modes.clinic ? Video : Hospital;
  const place = [doctor.area, doctor.city].filter(Boolean).join(", ");
  const fee = doctor.fee === null || doctor.fee === undefined || doctor.fee === "" ? null : Number(doctor.fee);

  const share = async () => {
    const url = google ? mapLink || window.location.href : `${window.location.origin}${profile}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: doctor.name, text: `${doctor.name} - ${speciality}`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* share cancelled */
    }
  };

  const nameClass = "break-words text-[17px] font-bold leading-snug text-navy transition hover:text-brand-700 sm:text-lg";

  const nameNode = google ? (
    mapLink ? (
      <a href={mapLink} target="_blank" rel="noreferrer" title={doctor.name} style={CLAMP_2} className={nameClass}>
        {doctor.name}
      </a>
    ) : (
      <span title={doctor.name} style={CLAMP_2} className={nameClass}>{doctor.name}</span>
    )
  ) : (
    <Link to={profile} title={doctor.name} style={CLAMP_2} className={nameClass}>
      {doctor.name}
    </Link>
  );

  const viewProfileClass = "text-sm font-semibold text-brand-700 hover:underline";

  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card transition hover:shadow-soft">
      {/* top: photo + details */}
      <div className="flex gap-3 bg-gradient-to-br from-white via-white to-[#f0faf6] p-3.5 sm:p-4">
        {/* photo + view profile */}
        <div className="flex w-[88px] shrink-0 flex-col items-center gap-1.5 sm:w-24">
          <div className="relative">
            <DoctorAvatar doctor={doctor} className="h-[88px] w-[88px] sm:h-24 sm:w-24" />
            {!google && (
              <span className="absolute -bottom-1 -right-1 grid h-6 w-6 place-items-center rounded-full bg-white shadow">
                <BadgeCheck size={19} className="text-[#00866a]" />
              </span>
            )}
          </div>

          {google ? (
            mapLink && (
              <a href={mapLink} target="_blank" rel="noreferrer" className={viewProfileClass}>
                View Profile
              </a>
            )
          ) : (
            <Link to={profile} className={viewProfileClass}>
              View Profile
            </Link>
          )}
        </div>

        {/* details */}
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="min-w-0">{nameNode}</h3>
            <button
              type="button"
              onClick={share}
              aria-label="Share doctor"
              title={copied ? "Link copied" : "Share"}
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:border-brand-500 hover:text-brand-700"
            >
              {copied ? <Check size={16} className="text-brand-700" /> : <Share2 size={16} />}
            </button>
          </div>

          <p className="text-[15px] font-semibold text-brand-700">{speciality}</p>
          {!google && doctor.qualification && (
            <p className="text-sm text-slate-500" style={CLAMP_2}>{doctor.qualification}</p>
          )}

          <div className="mt-2 flex flex-wrap gap-1.5">
            <RatingPill doctor={doctor} />
            {!google && doctor.experience !== undefined && doctor.experience !== null && (
              <Chip icon={Award}>{doctor.experience} yrs exp</Chip>
            )}
            {!google && place && <Chip icon={MapPin}>{place}</Chip>}
            {typeof doctor.distance === "number" && <Chip icon={Navigation}>{doctor.distance.toFixed(1)} km</Chip>}
            {!google && <Chip icon={ModeIcon}>{modeLabel(modes)}</Chip>}
          </div>

          <div className="mt-2 grid gap-1 text-sm text-slate-600">
            {!google && doctor.clinic && (
              <p className="flex items-start gap-1.5">
                <Stethoscope size={15} className="mt-0.5 shrink-0 text-brand-700" />
                <span style={CLAMP_2} className="break-words">{doctor.clinic}</span>
              </p>
            )}
            {doctor.address && (
              <p className="flex items-start gap-1.5">
                <MapPin size={15} className="mt-0.5 shrink-0 text-brand-700" />
                <span style={CLAMP_2} className="break-words">{doctor.address}</span>
              </p>
            )}
            {google && (doctor.phone || mapLink) && (
              <p className="mt-0.5 flex flex-wrap items-center gap-x-4 gap-y-1 font-semibold">
                {doctor.phone && (
                  <a href={`tel:${doctor.phone}`} className="inline-flex items-center gap-1 text-brand-800 hover:underline">
                    <PhoneCall size={14} /> Call
                  </a>
                )}
                {mapLink && (
                  <a href={mapLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-brand-800 hover:underline">
                    <MapPin size={14} /> Directions
                  </a>
                )}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* fees: registered doctors only */}
      {!google && (
        <div className="grid grid-cols-2 gap-2.5 border-t border-dashed border-slate-200 px-3.5 py-3 sm:px-4">
          <div className="min-w-0 rounded-xl border border-[#bfe9d8] bg-gradient-to-br from-[#e9f9f2] to-white p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-brand-800">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-[#cdf0e1] text-brand-700">
                <IndianRupee size={14} />
              </span>
              <span className="truncate">Platform Fee</span>
              <span title={platform.note} className="shrink-0 text-slate-400">
                <Info size={13} />
              </span>
            </div>
            <div className="mt-1.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-1">
              <span className="text-xl font-extrabold text-navy">₹{platform.price}</span>
              {platformOff > 0 && (
                <>
                  <span className="text-xs text-slate-400 line-through">₹{platform.mrp}</span>
                  <span className="rounded-full bg-rose-50 px-1.5 py-0.5 text-[11px] font-bold text-rose-600">{platformOff}% OFF</span>
                </>
              )}
            </div>
            <p className="mt-1 text-xs leading-snug text-slate-500">{platform.note}</p>
          </div>

          <div className="min-w-0 rounded-xl border border-[#cfe8f3] bg-gradient-to-br from-[#eef8fc] to-white p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-navy">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-[#d6ecf6] text-[#1d6f93]">
                <CalendarDays size={14} />
              </span>
              <span className="truncate">Appointment Fee</span>
            </div>
            <div className="mt-1.5">
              <span className="text-xl font-extrabold text-navy">
                {fee === null || Number.isNaN(fee) ? "On request" : fee > 0 ? `₹${fee}` : "Free"}
              </span>
            </div>
            <p className="mt-1 text-xs leading-snug text-slate-500">{feeNote(modes)}</p>
          </div>
        </div>
      )}

      {/* buttons: every doctor (registered + Google) */}
      <div className="mt-auto grid grid-cols-2 gap-2.5 border-t border-slate-100 bg-slate-50/60 p-3 sm:px-4">
        <Link
          to={quote}
          className="btn border border-slate-300 bg-white px-2 py-2.5 text-[13px] text-navy hover:border-brand-600 hover:text-brand-800 sm:text-sm"
        >
          <FileText size={16} className="hidden sm:block" /> Request a Quote
        </Link>
        <Link
          to={book}
          className="btn bg-gradient-to-r from-[#007a62] to-[#06c586] px-2 py-2.5 text-[13px] text-white shadow-[0_8px_18px_-8px_rgba(0,134,106,.7)] hover:brightness-95 sm:text-sm"
        >
          <CalendarDays size={16} className="hidden sm:block" /> Book Appointment
        </Link>
      </div>
    </article>
  );
}