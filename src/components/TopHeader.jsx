 import { Link } from "react-router-dom";
import { CalendarDays, ChevronDown, MapPin, Phone, PhoneCall } from "lucide-react";
import { useLocationContext } from "../context/LocationContext";
import { site } from "../data/site";



/** Top bar (green): location (opens right side popup) + mobile number on the left, Call Now + Book Appointment on the right. */
export default function TopHeader() {
  const { location, openPopup } = useLocationContext();

  return (
    <div className="bg-gradient-to-r from-brand-900 via-brand-800 to-brand-700 text-white">
      <div className="container-x flex min-h-[48px] items-center justify-between gap-3 py-2 lg:min-h-[52px]">
        <div className="flex min-w-0 items-center gap-4 lg:gap-6">
          <button onClick={openPopup} className="flex min-w-0 max-w-[230px] items-center gap-2 font-semibold transition hover:text-brand-200 sm:max-w-[360px]" aria-label="Change location">
            <MapPin size={21} className="shrink-0 text-brand-300" />
            <span className="truncate">{location.label}</span>
            <ChevronDown size={18} className="shrink-0" />
          </button>
          <a href={site.phoneHref} className="hidden items-center gap-2 border-l border-white/25 pl-4 font-semibold transition hover:text-brand-200 md:flex lg:pl-6">
            <Phone size={19} className="text-brand-300" /> {site.phone}
          </a>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <a href={site.phoneHref} className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 font-semibold text-brand-900 transition hover:bg-brand-50 sm:px-4" aria-label="Call now">
            <PhoneCall size={19} /> <span className="hidden sm:inline">Call Now</span>
          </a>
          <Link to="/appointment" className="hidden items-center gap-2 rounded-full bg-brand-500 px-4 py-1.5 font-semibold text-navy transition hover:bg-brand-400 sm:inline-flex">
            <CalendarDays size={19} /> Book Appointment
          </Link>
        </div>
      </div>
    </div>
  );
}
