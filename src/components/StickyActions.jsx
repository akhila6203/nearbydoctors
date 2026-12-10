import { Link, useLocation } from "react-router-dom";
import { CalendarDays, FileText, PhoneCall } from "lucide-react";
import { site } from "../data/site";

function WhatsAppIcon({ size = 28 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  );
}

/** Round floating button used on tablet / desktop (tooltip shows on hover). */
function SideButton({ to, href, label, tone = "brand", active = false, external = false, children }) {
  const colors =
    tone === "whatsapp"
      ? "h-14 w-14 bg-[#25D366] hover:bg-[#1ebe5a]"
      : `h-12 w-12 ${active ? "bg-[#002757]" : "bg-[#00866a] hover:bg-[#006e58]"}`;

  const className = `group relative grid place-items-center rounded-full text-white shadow-lg transition hover:scale-105 ${colors}`;

  const tip = (
    <span className="pointer-events-none absolute right-full mr-3 whitespace-nowrap rounded-md bg-[#002757] px-3 py-1.5 text-sm font-semibold text-white opacity-0 shadow transition group-hover:opacity-100 group-focus-visible:opacity-100">
      {label}
    </span>
  );

  if (to) {
    return (
      <Link to={to} aria-label={label} className={className}>
        {children}
        {tip}
      </Link>
    );
  }

  return (
    <a
      href={href}
      aria-label={label}
      className={className}
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
    >
      {children}
      {tip}
    </a>
  );
}

const barItem = (active) =>
  `flex flex-col items-center justify-center gap-1 px-1 py-2.5 text-center text-[13px] font-semibold leading-tight transition ${
    active ? "bg-brand-50 text-brand-800" : "text-[#002757] hover:bg-brand-50"
  }`;

/**
 * Sticky quick actions (always visible):
 *  - tablet / desktop (768px+): floating column at bottom-right -> Call, Appointment, Request a Quote, WhatsApp
 *  - mobile (below 768px): bottom bar -> Call Now | Appointment | Request a Quote + floating WhatsApp button
 *  To show the bottom bar on tablets also, change every  md:  below to  lg:
 */
export default function StickyActions() {
  const { pathname } = useLocation();
  const onAppointment = pathname.startsWith("/appointment");
  const onQuote = pathname.startsWith("/request-quote");

  return (
    <>
      {/* TABLET + DESKTOP */}
      <div className="fixed bottom-6 right-4 z-40 hidden flex-col items-end gap-3 md:flex lg:right-6">
        <SideButton href={site.phoneHref} label="Call Now">
          <PhoneCall size={22} />
        </SideButton>

        <SideButton to="/request-quote" label="Request a Quote" active={onQuote}>
          <FileText size={22} />
        </SideButton>

        <SideButton to="/appointment" label="Appointments" active={onAppointment}>
          <CalendarDays size={22} />
        </SideButton>

        <SideButton href={site.whatsappHref} label="WhatsApp" tone="whatsapp" external>
          <WhatsAppIcon size={30} />
        </SideButton>
      </div>

      {/* MOBILE: floating WhatsApp above the bar */}
      <a
        href={site.whatsappHref}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed right-4 z-40 grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:bg-[#1ebe5a] md:hidden"
        style={{ bottom: "calc(4.75rem + env(safe-area-inset-bottom))" }}
      >
        <WhatsAppIcon size={30} />
      </a>

      {/* MOBILE: bottom bar */}
      <nav
        aria-label="Quick actions"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-[#dcece7] bg-white shadow-[0_-4px_18px_rgba(0,39,87,.10)] md:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <a href={site.phoneHref} className={barItem(false)}>
          <PhoneCall size={22} />
          Call Now
        </a>
        <Link to="/appointment" className={barItem(onAppointment)}>
          <CalendarDays size={22} />
          Appointment
        </Link>
        <Link to="/request-quote" className={barItem(onQuote)}>
          <FileText size={22} />
          Request a Quote
        </Link>
      </nav>
    </>
  );
}