import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { CalendarDays, ChevronDown, Facebook, Instagram, Linkedin, MapPin, Menu, Search, Twitter, X, Youtube } from "lucide-react";
import TopHeader from "./TopHeader";
import LocationPopup from "./LocationPopup";
import { useLocationContext } from "../context/LocationContext";
import { specialities } from "../data/specialities";
import { mainLinks, resourceLinks, site } from "../data/site";

const LOGO = "/images/nearby-doctors-logo.png";

function SearchBox({ className = "", onDone }) {
  const [q, setQ] = useState("");
  const navigate = useNavigate();
  const submit = (e) => {
    e.preventDefault();
    navigate(q.trim() ? `/doctors?q=${encodeURIComponent(q.trim())}` : "/doctors");
    setQ("");
    onDone?.();
  };
  return (
    <form onSubmit={submit} className={`flex items-center rounded-full border border-slate-200 bg-white pl-4 pr-1 transition focus-within:border-brand-500 ${className}`} role="search">
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search doctors, specialities..." className="w-full min-w-0 bg-transparent py-2.5 outline-none" aria-label="Search doctors or specialities" />
      <button type="submit" aria-label="Search" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-700 text-white hover:bg-brand-800"><Search size={19} /></button>
    </form>
  );
}

const navClass = ({ isActive }) =>
  `inline-flex items-center gap-1 whitespace-nowrap py-2 font-semibold transition hover:text-brand-700 ${isActive ? "text-brand-700" : "text-navy"}`;

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [accordion, setAccordion] = useState("");
  const { pathname } = useLocation();
  const { location, openPopup } = useLocationContext();

  useEffect(() => { setMobileOpen(false); setSearchOpen(false); }, [pathname]);
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  return (
    <>
      <TopHeader />

      <header className="sticky top-0 z-50 border-b border-slate-100 bg-white shadow-[0_4px_18px_rgba(0,36,74,.05)]">
        <div className="container-x flex items-center justify-between gap-4 py-3">
          <Link to="/" className="shrink-0" aria-label="NearBy Doctors home">
            <img src={LOGO} alt="NearBy Doctors" className="h-12 w-auto object-contain sm:h-14" />
          </Link>

          {/* Desktop menu (1024px and above) */}
          <div className="hidden flex-1 items-center justify-end gap-4 lg:flex xl:gap-6 2xl:gap-8">
            <nav className="flex items-center gap-4 xl:gap-6 2xl:gap-8" aria-label="Main">
              {mainLinks.map((item) =>
                item.dropdown ? (
                  <div key={item.label} className="group relative">
                    <NavLink to={item.to} className={navClass}>{item.label}<ChevronDown size={16} className="transition group-hover:rotate-180" /></NavLink>
                    <div className="invisible absolute left-0 top-full z-50 pt-3 opacity-0 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                      {item.dropdown === "specialities" ? (
                        <div className="w-[520px] rounded-2xl border border-slate-100 bg-white p-4 shadow-soft">
                          <div className="grid grid-cols-2 gap-1">
                            {specialities.map(({ slug, name, icon: Icon }) => (
                              <Link key={slug} to={`/doctors?speciality=${slug}`} className="flex items-center gap-3 rounded-xl px-3 py-2.5 font-medium text-navy hover:bg-brand-50 hover:text-brand-800">
                                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-slate-50"><Icon size={34} /></span>{name}
                              </Link>
                            ))}
                          </div>
                          <Link to="/specialities" className="mt-3 block rounded-xl bg-brand-50 px-4 py-3 text-center font-semibold text-brand-800 hover:bg-brand-100">View all specialities</Link>
                        </div>
                      ) : (
                        <div className="w-56 rounded-2xl border border-slate-100 bg-white p-2 shadow-soft">
                          {resourceLinks.map((r) => <Link key={r.label} to={r.to} className="block rounded-xl px-4 py-3 font-medium text-navy hover:bg-brand-50 hover:text-brand-800">{r.label}</Link>)}
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <NavLink key={item.label} to={item.to} end={item.to === "/"} className={navClass}>{item.label}</NavLink>
                )
              )}
            </nav>
            <SearchBox className="hidden w-60 xl:flex 2xl:w-72" />
            <button onClick={() => setSearchOpen((v) => !v)} aria-label="Search" className="grid h-11 w-11 place-items-center rounded-full bg-brand-50 text-brand-800 hover:bg-brand-100 xl:hidden"><Search size={20} /></button>
          </div>

          {/* Mobile / tablet buttons (below 1024px) */}
          <div className="flex items-center gap-2 lg:hidden">
            <button onClick={() => setSearchOpen((v) => !v)} aria-label="Search" className="grid h-11 w-11 place-items-center rounded-full bg-brand-50 text-brand-800"><Search size={20} /></button>
            <button onClick={() => setMobileOpen(true)} aria-label="Open menu" className="grid h-11 w-11 place-items-center rounded-full border border-slate-200 text-navy"><Menu size={22} /></button>
          </div>
        </div>

        {searchOpen && (
          <div className="border-t border-slate-100 bg-white py-3 xl:hidden">
            <div className="container-x"><SearchBox onDone={() => setSearchOpen(false)} /></div>
          </div>
        )}
      </header>

      {/* Mobile side menu */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <button aria-label="Close menu" onClick={() => setMobileOpen(false)} className="absolute inset-0 h-full w-full cursor-default bg-navy/50" />
          <aside className="drawer-panel absolute left-0 top-0 flex h-full w-[88%] max-w-sm flex-col overflow-y-auto bg-white p-5 shadow-soft">
            <div className="flex items-center justify-between">
              <img src={LOGO} alt="NearBy Doctors" className="h-11 w-auto" />
              <button onClick={() => setMobileOpen(false)} aria-label="Close menu" className="grid h-10 w-10 place-items-center rounded-full text-brand-700 hover:bg-brand-50"><X size={24} /></button>
            </div>

            <button onClick={() => { setMobileOpen(false); openPopup(); }} className="mt-5 flex items-center gap-3 rounded-xl bg-brand-50 px-4 py-3 text-left font-semibold text-navy">
              <MapPin className="shrink-0 text-brand-700" /> <span className="min-w-0 flex-1 truncate">{location.label}</span> <ChevronDown size={18} className="text-brand-700" />
            </button>

            <nav className="mt-3 flex-1" aria-label="Mobile">
              {mainLinks.map((item) =>
                item.dropdown ? (
                  <div key={item.label} className="border-b border-slate-100">
                    <button onClick={() => setAccordion(accordion === item.label ? "" : item.label)} className="flex w-full items-center justify-between py-4 font-semibold text-navy" aria-expanded={accordion === item.label}>
                      {item.label}<ChevronDown size={19} className={`transition ${accordion === item.label ? "rotate-180" : ""}`} />
                    </button>
                    {accordion === item.label && (
                      <div className="grid gap-1 pb-3 pl-3">
                        {item.dropdown === "specialities" ? (
                          <>
                            {specialities.map(({ slug, name }) => <Link key={slug} to={`/doctors?speciality=${slug}`} className="rounded-lg px-3 py-2.5 text-slate-700 hover:bg-brand-50">{name}</Link>)}
                            <Link to="/specialities" className="rounded-lg px-3 py-2.5 font-semibold text-brand-700">View all specialities</Link>
                          </>
                        ) : resourceLinks.map((r) => <Link key={r.label} to={r.to} className="rounded-lg px-3 py-2.5 text-slate-700 hover:bg-brand-50">{r.label}</Link>)}
                      </div>
                    )}
                  </div>
                ) : (
                  <NavLink key={item.label} to={item.to} end={item.to === "/"} className={({ isActive }) => `block border-b border-slate-100 py-4 font-semibold ${isActive ? "text-brand-700" : "text-navy"}`}>{item.label}</NavLink>
                )
              )}
            </nav>

            <Link to="/appointment" className="btn-primary mt-5 w-full"><CalendarDays size={20} /> Book Appointment</Link>
            <div className="mt-6 flex gap-3 border-t border-dashed border-slate-300 pt-5">
              {[Facebook, Twitter, Youtube, Instagram, Linkedin].map((Icon, i) => (
                <a key={i} href="#" aria-label="Social link" className="grid h-10 w-10 place-items-center rounded-md bg-brand-700 text-white hover:bg-brand-800"><Icon size={19} /></a>
              ))}
            </div>
            <p className="mt-4 text-slate-600">{site.phone}</p>
          </aside>
        </div>
      )}

      <LocationPopup />
    </>
  );
}
