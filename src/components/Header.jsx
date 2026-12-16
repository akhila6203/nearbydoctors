import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  CalendarDays,
  ChevronDown,
  ClipboardList,
  FileText,
  Facebook,
  Hospital,
  Instagram,
  Linkedin,
  LogOut,
  MapPin,
  Menu,
  Search,
  Stethoscope,
  Twitter,
  UserRound,
  Video,
  X,
  Youtube,
} from "lucide-react";
import TopHeader from "./TopHeader";
import SearchBox from "./SearchBox";
import { useLocationContext } from "../context/LocationContext";
import { useAuth } from "../context/AuthContext";
import { useQuote } from "../context/QuoteContext";
import { specialities } from "../data/specialities";
import { mainLinks, resourceLinks, site } from "../data/site";

const LOGO = "/images/nearby-doctors-logo.png";

// "Home" menu is not shown; the logo takes the user to the home page
const navLinks = mainLinks.filter((item) => item.to !== "/");

const navClass = ({ isActive }) =>
  `inline-flex items-center gap-1 whitespace-nowrap py-2 font-semibold transition hover:text-[#00866a] ${
    isActive ? "text-[#00866a]" : "text-[#002757]"
  }`;

/** Login button (before login) / profile avatar + menu (after login) */

/** Login dropdown (before login) / profile menu (after login) */
function ProfileMenu() {
  const { user, openAuth, logout, isDoctor } = useAuth();
  const { openQuote } = useQuote();
  const [open, setOpen] = useState(false);

  // BEFORE LOGIN: Login button with Patient / Doctor dropdown
  if (!user) {
    return (
      <div
        className="relative"
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
      >
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-haspopup="true"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-brand-700 bg-white px-4 font-semibold text-brand-800 transition hover:bg-brand-50 sm:px-5"
        >
          Login
          <ChevronDown
            size={16}
            className={`transition ${open ? "rotate-180" : ""}`}
          />
        </button>

        {open && (
          <div className="absolute right-0 top-full z-50 w-52 pt-2">
            <div className="overflow-hidden rounded-xl border border-slate-100 bg-white p-2 shadow-xl">
              <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                Continue as
              </p>

              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  openAuth({ tab: "login", role: "patient" });
                }}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-[18px] font-semibold text-navy transition hover:bg-brand-50 hover:text-brand-700"
              >
                <UserRound size={19} className="text-brand-700" />
                Patient / User
              </button>

              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  openAuth({ tab: "login", role: "doctor" });
                }}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-[18px] font-semibold text-navy transition hover:bg-brand-50 hover:text-brand-700"
              >
                <Stethoscope size={19} className="text-brand-700" />
                Doctor
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // AFTER LOGIN: keep existing profile menu
  const firstName = user.name.replace(/^dr\.?\s+/i, "").split(" ")[0];

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="Account menu"
        className="inline-flex items-center gap-2 rounded-full border border-brand-700 bg-white py-1.5 pl-1.5 pr-1.5 font-semibold text-brand-800 transition hover:bg-brand-50 sm:pr-3"
      >
        <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-700 font-bold uppercase text-white">
          {firstName.charAt(0)}
        </span>
        <span className="hidden max-w-[90px] truncate sm:inline">{firstName}</span>
        <ChevronDown
          size={16}
          className={`hidden sm:block ${open ? "rotate-180 transition" : "transition"}`}
        />
      </button>

      {open && (
        <>
          <button
            className="fixed inset-0 z-40 cursor-default"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
          />
          <div className="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-slate-100 bg-white p-2 shadow-xl">
            <div className="border-b border-slate-100 px-3 pb-3 pt-2">
              <p className="truncate font-bold text-navy">{user.name}</p>
              <p className="truncate text-sm text-slate-500">{user.email}</p>
              <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-brand-50 px-3 py-0.5 text-sm font-semibold capitalize text-brand-800">
                {isDoctor ? <Stethoscope size={14} /> : <UserRound size={14} />}
                {user.role}
              </span>
            </div>

            {isDoctor && (
              <Link
                to={`/doctors/${user.id}`}
                onClick={() => setOpen(false)}
                className="mt-1 flex items-center gap-3 rounded-lg px-3 py-2.5 font-semibold text-navy hover:bg-brand-50 hover:text-brand-800"
              >
                <Stethoscope size={19} className="text-brand-700" />
                My doctor profile
              </Link>
            )}

            {isDoctor ? (
              <Link
                to="/doctor"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 rounded-lg bg-brand-50 px-3 py-2.5 font-bold text-brand-800"
              >
                <ClipboardList size={19} className="text-brand-700" />
                Doctor dashboard
              </Link>
            ) : (
              <>
                {[
                  { to: "/profile", label: "My profile", icon: UserRound },
                  { to: "/profile?tab=opinions", label: "My second opinions", icon: FileText },
                ].map(({ to, label, icon: Icon }) => (
                  <Link
                    key={to}
                    to={to}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 font-semibold text-navy hover:bg-brand-50 hover:text-brand-800"
                  >
                    <Icon size={19} className="text-brand-700" />
                    {label}
                  </Link>
                ))}

                <button
                  onClick={() => {
                    setOpen(false);
                    openQuote();
                  }}
                  className="mt-1 flex w-full items-center gap-3 rounded-lg bg-brand-50 px-3 py-2.5 text-left font-bold text-brand-800 hover:bg-brand-100"
                >
                  <ClipboardList size={19} className="text-brand-700" />
                  Request a quote
                </button>
              </>
            )}

            <button
              onClick={() => {
                setOpen(false);
                logout();
              }}
              className="mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left font-semibold text-red-600 hover:bg-red-50"
            >
              <LogOut size={19} />
              Logout
            </button>
          </div>
        </>
      )}
    </div>
  );
}

// function ProfileMenu() {
//   const { user, openAuth, logout, isDoctor } = useAuth();
//   const { openQuote } = useQuote();
//   const [open, setOpen] = useState(false);

//   // BEFORE LOGIN: plain "Login" button, no profile symbol
//   if (!user) {
//     return (
//       <button
//         onClick={() => openAuth({ tab: "login", role: "patient" })}
//         className="inline-flex h-10 items-center justify-center rounded-full border border-brand-700 bg-white px-4 font-semibold text-brand-800 transition hover:bg-brand-50 sm:px-5"
//         aria-label="Login"
//       >
//         Login
//       </button>
//     );
//   }

//   // AFTER LOGIN: profile symbol is visible directly
//   const firstName = user.name.replace(/^dr\.?\s+/i, "").split(" ")[0];

//   return (
//     <div className="relative">
//       <button
//         onClick={() => setOpen((v) => !v)}
//         aria-expanded={open}
//         aria-label="Account menu"
//         // className="inline-flex items-center gap-2 border-0 bg-transparent py-1.5 font-semibold text-brand-800 transition hover:text-brand-600"
//         className="inline-flex items-center gap-2 rounded-full border border-brand-700 bg-white py-1.5 pl-1.5 pr-1.5 font-semibold text-brand-800 transition hover:bg-brand-50 sm:pr-3"
//       >
//         <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-700 font-bold uppercase text-white">
//           {firstName.charAt(0)}
//         </span>
//         <span className="hidden max-w-[90px] truncate sm:inline">{firstName}</span>
//         <ChevronDown size={16} className={`hidden sm:block ${open ? "rotate-180 transition" : "transition"}`} />
//       </button>

//       {open && (
//         <>
//           <button className="fixed inset-0 z-40 cursor-default" aria-label="Close menu" onClick={() => setOpen(false)} />
//           <div className="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-slate-100 bg-white p-2 shadow-xl">
//             <div className="border-b border-slate-100 px-3 pb-3 pt-2">
//               <p className="truncate font-bold text-navy">{user.name}</p>
//               <p className="truncate text-sm text-slate-500">{user.email}</p>
//               <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-brand-50 px-3 py-0.5 text-sm font-semibold capitalize text-brand-800">
//                 {isDoctor ? <Stethoscope size={14} /> : <UserRound size={14} />} {user.role}
//               </span>
//             </div>
//             {isDoctor && (
//               <Link
//                 to={`/doctors/${user.id}`}
//                 onClick={() => setOpen(false)}
//                 className="mt-1 flex items-center gap-3 rounded-lg px-3 py-2.5 font-semibold text-navy hover:bg-brand-50 hover:text-brand-800"
//               >
//                 <Stethoscope size={19} className="text-brand-700" /> My doctor profile
//               </Link>
//             )}
//                         {isDoctor ? (
//               <Link to="/doctor" onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-lg bg-brand-50 px-3 py-2.5 font-bold text-brand-800">
//                 <ClipboardList size={19} className="text-brand-700" /> Doctor dashboard
//               </Link>
//             ) : (
//               <>
//             {/* account links: profile, quotes, second opinions */}
//             {[
//               { to: "/profile", label: "My profile", icon: UserRound },
//               { to: "/profile?tab=opinions", label: "My second opinions", icon: FileText },
//             ].map(({ to, label, icon: Icon }) => (
//               <Link
//                 key={to}
//                 to={to}
//                 onClick={() => setOpen(false)}
//                 className="flex items-center gap-3 rounded-lg px-3 py-2.5 font-semibold text-navy hover:bg-brand-50 hover:text-brand-800"
//               >
//                 <Icon size={19} className="text-brand-700" /> {label}
//               </Link>
//             ))}
//             <button
//               onClick={() => {
//                 setOpen(false);
//                 openQuote();
//               }}
//               className="mt-1 flex w-full items-center gap-3 rounded-lg bg-brand-50 px-3 py-2.5 text-left font-bold text-brand-800 hover:bg-brand-100"
//             >
//               <ClipboardList size={19} className="text-brand-700" /> Request a quote
//             </button>
//               </>
//             )}
//             <button
//               onClick={() => {
//                 setOpen(false);
//                 logout();
//               }}
//               className="mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left font-semibold text-red-600 hover:bg-red-50"
//             >
//               <LogOut size={19} /> Logout
//             </button>
           
//           </div>
//         </>
//       )}
//     </div>
//   );
// }

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [accordion, setAccordion] = useState("");
  const { pathname } = useLocation();
  const { location, openPopup } = useLocationContext();
  const { user, openAuth, logout } = useAuth();
  const { openQuote } = useQuote();
  const searchRef = useRef(null);

  useEffect(() => {
    setMobileOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  // search panel: focus the input when it opens, close with the Esc key
  useEffect(() => {
    if (!searchOpen) return undefined;

    searchRef.current?.querySelector("input")?.focus();

    const onKey = (event) => {
      if (event.key === "Escape") setSearchOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [searchOpen]);

  return (
    <>
      {/* top header + main header stay together at the top while scrolling */}
      <div className="sticky top-0 z-50">
        <TopHeader />

        <header className="relative z-10 border-b border-[#dcece7] bg-white shadow-[0_4px_18px_rgba(0,39,87,.08)]">
          <div className="container-x flex items-center justify-between gap-3 py-2.5">
            {/* LEFT: logo */}
            <Link to="/" className="shrink-0" aria-label="NearBy Doctors home">
              <img src={LOGO} alt="NearBy Doctors" className="h-11 w-auto object-contain sm:h-14" />
            </Link>

            {/* MIDDLE: menus (desktop 1280px and above) */}
            <nav className="hidden flex-1 items-center justify-center gap-5 xl:flex 2xl:gap-8" aria-label="Main">
              {navLinks.map((item) =>
                item.dropdown ? (
                  <div key={item.label} className="group relative">
                    <NavLink to={item.to} className={navClass}>
                      {item.label}
                      <ChevronDown size={16} className="transition group-hover:rotate-180" />
                    </NavLink>
                    <div className="invisible absolute left-1/2 top-full z-50 -translate-x-1/2 pt-3 opacity-0 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                      {item.dropdown === "specialities" ? (
                        <div className="w-[520px] rounded-2xl border border-slate-100 bg-white p-4 shadow-soft">
                          <div className="grid grid-cols-2 gap-1">
                            {specialities.map(({ slug, name, icon: Icon }) => (
                              <Link
                                key={slug}
                                to={`/doctors?speciality=${slug}`}
                                className="flex items-center gap-3 rounded-xl px-3 py-2.5 font-medium text-navy hover:bg-brand-50 hover:text-brand-800"
                              >
                                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-slate-50">
                                  <Icon size={34} />
                                </span>
                                {name}
                              </Link>
                            ))}
                          </div>
                          <Link
                            to="/specialities"
                            className="mt-3 block rounded-xl bg-brand-50 px-4 py-3 text-center font-semibold text-brand-800 hover:bg-brand-100"
                          >
                            View all specialities
                          </Link>
                        </div>
                      ) : (
                        <div className="w-56 rounded-2xl border border-slate-100 bg-white p-2 shadow-soft">
                          {resourceLinks.map((r) => (
                            <Link
                              key={r.label}
                              to={r.to}
                              className="block rounded-xl px-4 py-3 font-medium text-navy hover:bg-brand-50 hover:text-brand-800"
                            >
                              {r.label}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <NavLink key={item.label} to={item.to} end={item.to === "/"} className={navClass}>
                    {item.label}
                  </NavLink>
                )
              )}
            </nav>

            {/* RIGHT: search icon | login / profile | Book Appointment | mobile menu button */}
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
              {/* SEARCH ICON (opens the search panel below the header) */}
              <button
                type="button"
                onClick={() => setSearchOpen((value) => !value)}
                aria-label={searchOpen ? "Close search" : "Open search"}
                aria-expanded={searchOpen}
                title="Search"
                className="grid h-10 w-10 place-items-center rounded-full border border-[#002757]/20 bg-white text-[#002757] transition hover:border-[#00866a] hover:bg-[#eaf7f2] hover:text-[#00866a]"
              >
                {searchOpen ? <X size={19} /> : <Search size={19} />}
              </button>

              <ProfileMenu />

              {/* <BookingMenu /> */}

              <button
                onClick={() => setMobileOpen(true)}
                aria-label="Open menu"
                className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 text-navy xl:hidden"
              >
                <Menu size={22} />
              </button>
            </div>
          </div>
        </header>

        {/* SEARCH PANEL */}
        {searchOpen && (
          <div
            ref={searchRef}
            className="relative z-0 border-b border-[#dcece7] bg-[#f7fbf9] py-3 shadow-[0_6px_16px_rgba(0,39,87,.06)]"
          >
            <div className="container-x">
              <SearchBox
                compact
                className="mx-auto w-full max-w-2xl border-[#cbded6] bg-white"
                onDone={() => setSearchOpen(false)}
              />
            </div>
          </div>
        )}
      </div>

      {/* Mobile / tablet side menu */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[70] xl:hidden">
          <button
            aria-label="Close menu"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 h-full w-full cursor-default bg-navy/50"
          />
          <aside className="drawer-panel absolute left-0 top-0 flex h-full w-[88%] max-w-sm flex-col overflow-y-auto bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between">
              <Link to="/" onClick={() => setMobileOpen(false)} aria-label="Home">
                <img src={LOGO} alt="NearBy Doctors" className="h-11 w-auto" />
              </Link>
              <button
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="grid h-10 w-10 place-items-center rounded-full text-brand-700 hover:bg-brand-50"
              >
                <X size={24} />
              </button>
            </div>

            <button
              onClick={() => {
                setMobileOpen(false);
                openPopup();
              }}
              className="mt-5 flex items-center gap-3 rounded-xl border border-[#dcece7] bg-[#f0f8f5] px-4 py-3 text-left font-semibold text-[#002757]"
            >
              <MapPin className="shrink-0 text-brand-700" />
              <span className="min-w-0 flex-1 truncate">{location.label}</span>
              <ChevronDown size={18} className="text-brand-700" />
            </button>

            {/* MOBILE DRAWER SEARCH - BELOW LOCATION */}
            <div className="mt-3 block w-full md:hidden">
              <SearchBox
                compact
                className="!flex w-full border-[#cbded6] bg-white"
                onDone={() => setMobileOpen(false)}
              />
            </div>

            <SearchBox
              className="mt-3 w-full border-[#cbded6] bg-white"
              onDone={() => setMobileOpen(false)}
            />

            <nav className="mt-3 flex-1" aria-label="Mobile">
              {navLinks.map((item) =>
                item.dropdown ? (
                  <div key={item.label} className="border-b border-slate-100">
                    <button
                      onClick={() => setAccordion(accordion === item.label ? "" : item.label)}
                      className="flex w-full items-center justify-between py-4 font-semibold text-navy"
                      aria-expanded={accordion === item.label}
                    >
                      {item.label}
                      <ChevronDown size={19} className={`transition ${accordion === item.label ? "rotate-180" : ""}`} />
                    </button>
                    {accordion === item.label && (
                      <div className="grid gap-1 pb-3 pl-3">
                        {item.dropdown === "specialities" ? (
                          <>
                            {specialities.map(({ slug, name }) => (
                              <Link
                                key={slug}
                                to={`/doctors?speciality=${slug}`}
                                className="rounded-lg px-3 py-2.5 text-slate-700 hover:bg-brand-50"
                              >
                                {name}
                              </Link>
                            ))}
                            <Link to="/specialities" className="rounded-lg px-3 py-2.5 font-semibold text-brand-700">
                              View all specialities
                            </Link>
                          </>
                        ) : (
                          resourceLinks.map((r) => (
                            <Link key={r.label} to={r.to} className="rounded-lg px-3 py-2.5 text-slate-700 hover:bg-brand-50">
                              {r.label}
                            </Link>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <NavLink
                    key={item.label}
                    to={item.to}
                    end={item.to === "/"}
                    className={({ isActive }) =>
                      `block border-b border-slate-100 py-4 font-semibold ${isActive ? "text-brand-700" : "text-navy"}`
                    }
                  >
                    {item.label}
                  </NavLink>
                )
              )}
            </nav>

            <Link to="/appointment" className="btn-primary mt-5 w-full">
              <CalendarDays size={20} /> Book Appointment
            </Link>

            <button
              onClick={() => {
                setMobileOpen(false);
                openQuote();
              }}
              className="btn-outline mt-3 w-full"
            >
              <ClipboardList size={20} /> Request a Quote
            </button>

            {user && (
              <Link to="/profile" onClick={() => setMobileOpen(false)} className="btn-outline mt-3 w-full">
                <UserRound size={19} /> My Account
              </Link>
            )}

            {user ? (
              <button
                onClick={() => {
                  setMobileOpen(false);
                  logout();
                }}
                className="btn-outline mt-3 w-full border-red-300 text-red-600 hover:bg-red-50"
              >
                <LogOut size={19} /> Logout ({user.name.split(" ")[0]})
              </button>
            ) : (
              <button
                onClick={() => {
                  setMobileOpen(false);
                  openAuth({ tab: "login", role: "patient" });
                }}
                className="btn-navy mt-3 w-full"
              >
                <UserRound size={19} /> Login / Sign up
              </button>
            )}

            <div className="mt-6 flex gap-3 border-t border-dashed border-slate-300 pt-5">
              {[Facebook, Twitter, Youtube, Instagram, Linkedin].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  aria-label="Social link"
                  className="grid h-10 w-10 place-items-center rounded-md bg-brand-700 text-white hover:bg-brand-800"
                >
                  <Icon size={19} />
                </a>
              ))}
            </div>
            <p className="mt-4 text-slate-600">{site.phone}</p>
          </aside>
        </div>
      )}
    </>
  );
}














// import { useEffect, useRef, useState } from "react";
// import { Link, NavLink, useLocation } from "react-router-dom";
// import {
//   CalendarDays,
//   ChevronDown,
//   ClipboardList,
//   FileText,
//   Facebook,
//   Hospital,
//   Instagram,
//   Linkedin,
//   LogOut,
//   MapPin,
//   Menu,
//   Search,
//   Stethoscope,
//   Twitter,
//   UserRound,
//   Video,
//   X,
//   Youtube,
// } from "lucide-react";
// import TopHeader from "./TopHeader";
// import SearchBox from "./SearchBox";
// import { useLocationContext } from "../context/LocationContext";
// import { useAuth } from "../context/AuthContext";
// import { useQuote } from "../context/QuoteContext";
// import { specialities } from "../data/specialities";
// import { mainLinks, resourceLinks, site } from "../data/site";

// const LOGO = "/images/nearby-doctors-logo.png";

// // "Home" menu is not shown; the logo takes the user to the home page
// const navLinks = mainLinks.filter((item) => item.to !== "/");

// const navClass = ({ isActive }) =>
//   `inline-flex items-center gap-1 whitespace-nowrap py-2 font-semibold transition hover:text-[#00866a] ${
//     isActive ? "text-[#00866a]" : "text-[#002757]"
//   }`;

// /** Login button (before login) / profile avatar + menu (after login) */
// function ProfileMenu() {
//   const { user, openAuth, logout, isDoctor } = useAuth();
//   const { openQuote } = useQuote();
//   const [open, setOpen] = useState(false);

//   // BEFORE LOGIN: plain "Login" button, no profile symbol
//   if (!user) {
//     return (
//       <button
//         onClick={() => openAuth({ tab: "login", role: "patient" })}
//         className="inline-flex h-10 items-center justify-center rounded-full border border-brand-700 bg-white px-4 font-semibold text-brand-800 transition hover:bg-brand-50 sm:px-5"
//         aria-label="Login"
//       >
//         Login
//       </button>
//     );
//   }

//   // AFTER LOGIN: profile symbol is visible directly
//   const firstName = user.name.replace(/^dr\.?\s+/i, "").split(" ")[0];

//   return (
//     <div className="relative">
//       <button
//         onClick={() => setOpen((v) => !v)}
//         aria-expanded={open}
//         aria-label="Account menu"
//         // className="inline-flex items-center gap-2 border-0 bg-transparent py-1.5 font-semibold text-brand-800 transition hover:text-brand-600"
//         className="inline-flex items-center gap-2 rounded-full border border-brand-700 bg-white py-1.5 pl-1.5 pr-1.5 font-semibold text-brand-800 transition hover:bg-brand-50 sm:pr-3"
//       >
//         <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-700 font-bold uppercase text-white">
//           {firstName.charAt(0)}
//         </span>
//         <span className="hidden max-w-[90px] truncate sm:inline">{firstName}</span>
//         <ChevronDown size={16} className={`hidden sm:block ${open ? "rotate-180 transition" : "transition"}`} />
//       </button>

//       {open && (
//         <>
//           <button className="fixed inset-0 z-40 cursor-default" aria-label="Close menu" onClick={() => setOpen(false)} />
//           <div className="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-slate-100 bg-white p-2 shadow-xl">
//             <div className="border-b border-slate-100 px-3 pb-3 pt-2">
//               <p className="truncate font-bold text-navy">{user.name}</p>
//               <p className="truncate text-sm text-slate-500">{user.email}</p>
//               <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-brand-50 px-3 py-0.5 text-sm font-semibold capitalize text-brand-800">
//                 {isDoctor ? <Stethoscope size={14} /> : <UserRound size={14} />} {user.role}
//               </span>
//             </div>
//             {isDoctor && (
//               <Link
//                 to={`/doctors/${user.id}`}
//                 onClick={() => setOpen(false)}
//                 className="mt-1 flex items-center gap-3 rounded-lg px-3 py-2.5 font-semibold text-navy hover:bg-brand-50 hover:text-brand-800"
//               >
//                 <Stethoscope size={19} className="text-brand-700" /> My doctor profile
//               </Link>
//             )}
//                         {/* account links: profile, quotes, second opinions */}
//             {[
//               { to: "/profile", label: "My profile", icon: UserRound },
//               { to: "/profile?tab=opinions", label: "My second opinions", icon: FileText },
//             ].map(({ to, label, icon: Icon }) => (
//               <Link
//                 key={to}
//                 to={to}
//                 onClick={() => setOpen(false)}
//                 className="flex items-center gap-3 rounded-lg px-3 py-2.5 font-semibold text-navy hover:bg-brand-50 hover:text-brand-800"
//               >
//                 <Icon size={19} className="text-brand-700" /> {label}
//               </Link>
//             ))}
//             <button
//               onClick={() => {
//                 setOpen(false);
//                 openQuote();
//               }}
//               className="mt-1 flex w-full items-center gap-3 rounded-lg bg-brand-50 px-3 py-2.5 text-left font-bold text-brand-800 hover:bg-brand-100"
//             >
//               <ClipboardList size={19} className="text-brand-700" /> Request a quote
//             </button>
//             <button
//               onClick={() => {
//                 setOpen(false);
//                 logout();
//               }}
//               className="mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left font-semibold text-red-600 hover:bg-red-50"
//             >
//               <LogOut size={19} /> Logout
//             </button>
//             {/* <Link
//               to="/second-opinion"
//               onClick={() => setOpen(false)}
//               className="flex items-center gap-3 rounded-lg px-3 py-2.5 font-semibold text-navy hover:bg-brand-50 hover:text-brand-800"
//             >
//               <FileText size={19} className="text-brand-700" /> Second opinion
//             </Link>
//             <button
//               onClick={() => {
//                 setOpen(false);
//                 logout();
//               }}
//               className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left font-semibold text-red-600 hover:bg-red-50"
//             >
//               <LogOut size={19} /> Logout
//             </button> */}
//           </div>
//         </>
//       )}
//     </div>
//   );
// }

// /** Book Appointment dropdown (moved here from the top header). Hidden on small phones: the bottom bar + side menu have it. */
// // function BookingMenu() {
// //   const [open, setOpen] = useState(false);

// //   return (
// //     <div className="relative hidden sm:block">
// //       <button
// //         type="button"
// //         onClick={() => setOpen((value) => !value)}
// //         aria-expanded={open}
// //         className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#00866a] px-4 text-sm font-bold text-white shadow-sm transition hover:bg-[#006e58]"
// //       >
// //         <CalendarDays size={17} />
// //         <span>Book Appointment</span>
// //         <ChevronDown size={15} className={`transition ${open ? "rotate-180" : ""}`} />
// //       </button>

// //       {open && (
// //         <>
// //           <button
// //             type="button"
// //             className="fixed inset-0 z-40 cursor-default"
// //             aria-label="Close appointment menu"
// //             onClick={() => setOpen(false)}
// //           />

// //           <div className="absolute right-0 top-full z-50 mt-2 w-[260px] overflow-hidden rounded-xl border border-[#dcece7] bg-white p-2 text-[#002757] shadow-xl">
// //             <Link
// //               to="/appointment?mode=video"
// //               onClick={() => setOpen(false)}
// //               className="flex items-center gap-3 rounded-lg px-4 py-3 font-semibold transition hover:bg-[#eaf7f2] hover:text-[#006e58]"
// //             >
// //               <Video size={20} className="text-[#00866a]" />
// //               <span>Teleconsultation Request</span>
// //             </Link>

// //             <Link
// //               to="/appointment?mode=in-person"
// //               onClick={() => setOpen(false)}
// //               className="flex items-center gap-3 rounded-lg px-4 py-3 font-semibold transition hover:bg-[#eaf7f2] hover:text-[#006e58]"
// //             >
// //               <Hospital size={20} className="text-[#00866a]" />
// //               <span>Book In-Person Appointment</span>
// //             </Link>
// //           </div>
// //         </>
// //       )}
// //     </div>
// //   );
// // }

// export default function Header() {
//   const [mobileOpen, setMobileOpen] = useState(false);
//   const [searchOpen, setSearchOpen] = useState(false);
//   const [accordion, setAccordion] = useState("");
//   const { pathname } = useLocation();
//   const { location, openPopup } = useLocationContext();
//   const { user, openAuth, logout } = useAuth();
//   const { openQuote } = useQuote();
//   const searchRef = useRef(null);

//   useEffect(() => {
//     setMobileOpen(false);
//     setSearchOpen(false);
//   }, [pathname]);

//   useEffect(() => {
//     document.body.style.overflow = mobileOpen ? "hidden" : "";
//     return () => {
//       document.body.style.overflow = "";
//     };
//   }, [mobileOpen]);

//   // search panel: focus the input when it opens, close with the Esc key
//   useEffect(() => {
//     if (!searchOpen) return undefined;

//     searchRef.current?.querySelector("input")?.focus();

//     const onKey = (event) => {
//       if (event.key === "Escape") setSearchOpen(false);
//     };
//     document.addEventListener("keydown", onKey);
//     return () => document.removeEventListener("keydown", onKey);
//   }, [searchOpen]);

//   return (
//     <>
//       {/* top header + main header stay together at the top while scrolling */}
//       <div className="sticky top-0 z-50">
//         <TopHeader />

//         <header className="relative z-10 border-b border-[#dcece7] bg-white shadow-[0_4px_18px_rgba(0,39,87,.08)]">
//           <div className="container-x flex items-center justify-between gap-3 py-2.5">
//             {/* LEFT: logo */}
//             <Link to="/" className="shrink-0" aria-label="NearBy Doctors home">
//               <img src={LOGO} alt="NearBy Doctors" className="h-11 w-auto object-contain sm:h-14" />
//             </Link>

//             {/* MIDDLE: menus (desktop 1280px and above) */}
//             <nav className="hidden flex-1 items-center justify-center gap-5 xl:flex 2xl:gap-8" aria-label="Main">
//               {navLinks.map((item) =>
//                 item.dropdown ? (
//                   <div key={item.label} className="group relative">
//                     <NavLink to={item.to} className={navClass}>
//                       {item.label}
//                       <ChevronDown size={16} className="transition group-hover:rotate-180" />
//                     </NavLink>
//                     <div className="invisible absolute left-1/2 top-full z-50 -translate-x-1/2 pt-3 opacity-0 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
//                       {item.dropdown === "specialities" ? (
//                         <div className="w-[520px] rounded-2xl border border-slate-100 bg-white p-4 shadow-soft">
//                           <div className="grid grid-cols-2 gap-1">
//                             {specialities.map(({ slug, name, icon: Icon }) => (
//                               <Link
//                                 key={slug}
//                                 to={`/doctors?speciality=${slug}`}
//                                 className="flex items-center gap-3 rounded-xl px-3 py-2.5 font-medium text-navy hover:bg-brand-50 hover:text-brand-800"
//                               >
//                                 <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-slate-50">
//                                   <Icon size={34} />
//                                 </span>
//                                 {name}
//                               </Link>
//                             ))}
//                           </div>
//                           <Link
//                             to="/specialities"
//                             className="mt-3 block rounded-xl bg-brand-50 px-4 py-3 text-center font-semibold text-brand-800 hover:bg-brand-100"
//                           >
//                             View all specialities
//                           </Link>
//                         </div>
//                       ) : (
//                         <div className="w-56 rounded-2xl border border-slate-100 bg-white p-2 shadow-soft">
//                           {resourceLinks.map((r) => (
//                             <Link
//                               key={r.label}
//                               to={r.to}
//                               className="block rounded-xl px-4 py-3 font-medium text-navy hover:bg-brand-50 hover:text-brand-800"
//                             >
//                               {r.label}
//                             </Link>
//                           ))}
//                         </div>
//                       )}
//                     </div>
//                   </div>
//                 ) : (
//                   <NavLink key={item.label} to={item.to} end={item.to === "/"} className={navClass}>
//                     {item.label}
//                   </NavLink>
//                 )
//               )}
//             </nav>

//             {/* RIGHT: search icon | login / profile | Book Appointment | mobile menu button */}
//             <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
//               {/* SEARCH ICON (opens the search panel below the header) */}
//               <button
//                 type="button"
//                 onClick={() => setSearchOpen((value) => !value)}
//                 aria-label={searchOpen ? "Close search" : "Open search"}
//                 aria-expanded={searchOpen}
//                 title="Search"
//                 className="grid h-10 w-10 place-items-center rounded-full border border-[#002757]/20 bg-white text-[#002757] transition hover:border-[#00866a] hover:bg-[#eaf7f2] hover:text-[#00866a]"
//               >
//                 {searchOpen ? <X size={19} /> : <Search size={19} />}
//               </button>

//               <ProfileMenu />

//               {/* <BookingMenu /> */}

//               <button
//                 onClick={() => setMobileOpen(true)}
//                 aria-label="Open menu"
//                 className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 text-navy xl:hidden"
//               >
//                 <Menu size={22} />
//               </button>
//             </div>
//           </div>
//         </header>

//         {/* SEARCH PANEL */}
//         {searchOpen && (
//           <div
//             ref={searchRef}
//             className="relative z-0 border-b border-[#dcece7] bg-[#f7fbf9] py-3 shadow-[0_6px_16px_rgba(0,39,87,.06)]"
//           >
//             <div className="container-x">
//               <SearchBox
//                 compact
//                 className="mx-auto w-full max-w-2xl border-[#cbded6] bg-white"
//                 onDone={() => setSearchOpen(false)}
//               />
//             </div>
//           </div>
//         )}
//       </div>

//       {/* Mobile / tablet side menu */}
//       {mobileOpen && (
//         <div className="fixed inset-0 z-[70] xl:hidden">
//           <button
//             aria-label="Close menu"
//             onClick={() => setMobileOpen(false)}
//             className="absolute inset-0 h-full w-full cursor-default bg-navy/50"
//           />
//           <aside className="drawer-panel absolute left-0 top-0 flex h-full w-[88%] max-w-sm flex-col overflow-y-auto bg-white p-5 shadow-xl">
//             <div className="flex items-center justify-between">
//               <Link to="/" onClick={() => setMobileOpen(false)} aria-label="Home">
//                 <img src={LOGO} alt="NearBy Doctors" className="h-11 w-auto" />
//               </Link>
//               <button
//                 onClick={() => setMobileOpen(false)}
//                 aria-label="Close menu"
//                 className="grid h-10 w-10 place-items-center rounded-full text-brand-700 hover:bg-brand-50"
//               >
//                 <X size={24} />
//               </button>
//             </div>

//             <button
//               onClick={() => {
//                 setMobileOpen(false);
//                 openPopup();
//               }}
//               className="mt-5 flex items-center gap-3 rounded-xl border border-[#dcece7] bg-[#f0f8f5] px-4 py-3 text-left font-semibold text-[#002757]"
//             >
//               <MapPin className="shrink-0 text-brand-700" />
//               <span className="min-w-0 flex-1 truncate">{location.label}</span>
//               <ChevronDown size={18} className="text-brand-700" />
//             </button>

//             {/* MOBILE DRAWER SEARCH - BELOW LOCATION */}
//             <div className="mt-3 block w-full md:hidden">
//               <SearchBox
//                 compact
//                 className="!flex w-full border-[#cbded6] bg-white"
//                 onDone={() => setMobileOpen(false)}
//               />
//             </div>

//             <SearchBox
//               className="mt-3 w-full border-[#cbded6] bg-white"
//               onDone={() => setMobileOpen(false)}
//             />

//             <nav className="mt-3 flex-1" aria-label="Mobile">
//               {navLinks.map((item) =>
//                 item.dropdown ? (
//                   <div key={item.label} className="border-b border-slate-100">
//                     <button
//                       onClick={() => setAccordion(accordion === item.label ? "" : item.label)}
//                       className="flex w-full items-center justify-between py-4 font-semibold text-navy"
//                       aria-expanded={accordion === item.label}
//                     >
//                       {item.label}
//                       <ChevronDown size={19} className={`transition ${accordion === item.label ? "rotate-180" : ""}`} />
//                     </button>
//                     {accordion === item.label && (
//                       <div className="grid gap-1 pb-3 pl-3">
//                         {item.dropdown === "specialities" ? (
//                           <>
//                             {specialities.map(({ slug, name }) => (
//                               <Link
//                                 key={slug}
//                                 to={`/doctors?speciality=${slug}`}
//                                 className="rounded-lg px-3 py-2.5 text-slate-700 hover:bg-brand-50"
//                               >
//                                 {name}
//                               </Link>
//                             ))}
//                             <Link to="/specialities" className="rounded-lg px-3 py-2.5 font-semibold text-brand-700">
//                               View all specialities
//                             </Link>
//                           </>
//                         ) : (
//                           resourceLinks.map((r) => (
//                             <Link key={r.label} to={r.to} className="rounded-lg px-3 py-2.5 text-slate-700 hover:bg-brand-50">
//                               {r.label}
//                             </Link>
//                           ))
//                         )}
//                       </div>
//                     )}
//                   </div>
//                 ) : (
//                   <NavLink
//                     key={item.label}
//                     to={item.to}
//                     end={item.to === "/"}
//                     className={({ isActive }) =>
//                       `block border-b border-slate-100 py-4 font-semibold ${isActive ? "text-brand-700" : "text-navy"}`
//                     }
//                   >
//                     {item.label}
//                   </NavLink>
//                 )
//               )}
//             </nav>

//             <Link to="/appointment" className="btn-primary mt-5 w-full">
//               <CalendarDays size={20} /> Book Appointment
//             </Link>

//             <button
//               onClick={() => {
//                 setMobileOpen(false);
//                 openQuote();
//               }}
//               className="btn-outline mt-3 w-full"
//             >
//               <ClipboardList size={20} /> Request a Quote
//             </button>

//             {user && (
//               <Link to="/profile" onClick={() => setMobileOpen(false)} className="btn-outline mt-3 w-full">
//                 <UserRound size={19} /> My Account
//               </Link>
//             )}

//             {user ? (
//               <button
//                 onClick={() => {
//                   setMobileOpen(false);
//                   logout();
//                 }}
//                 className="btn-outline mt-3 w-full border-red-300 text-red-600 hover:bg-red-50"
//               >
//                 <LogOut size={19} /> Logout ({user.name.split(" ")[0]})
//               </button>
//             ) : (
//               <button
//                 onClick={() => {
//                   setMobileOpen(false);
//                   openAuth({ tab: "login", role: "patient" });
//                 }}
//                 className="btn-navy mt-3 w-full"
//               >
//                 <UserRound size={19} /> Login / Sign up
//               </button>
//             )}

//             <div className="mt-6 flex gap-3 border-t border-dashed border-slate-300 pt-5">
//               {[Facebook, Twitter, Youtube, Instagram, Linkedin].map((Icon, i) => (
//                 <a
//                   key={i}
//                   href="#"
//                   aria-label="Social link"
//                   className="grid h-10 w-10 place-items-center rounded-md bg-brand-700 text-white hover:bg-brand-800"
//                 >
//                   <Icon size={19} />
//                 </a>
//               ))}
//             </div>
//             <p className="mt-4 text-slate-600">{site.phone}</p>
//           </aside>
//         </div>
//       )}
//     </>
//   );
// }



