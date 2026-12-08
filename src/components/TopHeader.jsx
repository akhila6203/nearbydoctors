
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  ChevronDown,
  Hospital,
  MapPin,
  PhoneCall,
  Search,
  Video,
  X,
} from "lucide-react";

import { useLocationContext } from "../context/LocationContext";
import { site } from "../data/site";
import LanguageSelector from "./LanguageSelector";
import SearchBox from "./SearchBox";

export default function TopHeader() {
  const { location, openPopup } = useLocationContext();

  const [bookingOpen, setBookingOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    // <div className="relative z-20 border-b border-brand-100 bg-brand-50 text-navy">
    <div className="relative z-30 border-b border-[#dcece7] bg-white text-[#002757]">
      <div className="container-x flex min-h-[44px] items-center justify-between gap-2 py-1 sm:gap-3">

        {/* LEFT: LOCATION */}
        <button
          onClick={openPopup}
          aria-label="Change location"
          className={`min-w-0 items-center gap-1.5 font-semibold text-[#002757] transition hover:text-[#00866a]
            ${searchOpen ? "hidden md:flex" : "flex"}
            max-w-[125px] sm:max-w-[220px] lg:max-w-[280px]`}
        >
          <MapPin size={18} className="shrink-0 text-[#00866a]" />

          <span className="truncate text-xs sm:text-sm">
            {location.label}
          </span>

          <ChevronDown size={15} className="shrink-0" />
        </button>

        {/* DESKTOP / TABLET SEARCH */}
        <SearchBox
          compact
          className="mx-auto hidden w-full max-w-xl flex-1 md:flex"
        />

        {/* RIGHT ACTIONS */}
        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2.5 md:ml-0">

          {/* MOBILE SEARCH ICON */}
          <button
            type="button"
            onClick={() => setSearchOpen((value) => !value)}
            aria-label={searchOpen ? "Close search" : "Open search"}
            aria-expanded={searchOpen}
            className="grid h-9 w-9 place-items-center rounded-full border border-[#002757]/20 bg-white text-[#002757] transition hover:border-[#00866a] hover:bg-[#eaf7f2] hover:text-[#00866a] md:hidden"
          >
            {searchOpen ? <X size={19} /> : <Search size={19} />}
          </button>

          {/* CALL NOW */}
          <a
            href={site.phoneHref}
            aria-label="Call now"
            title="Call now"
            className="inline-flex h-9 w-9 items-center justify-center gap-2 rounded-full border border-[#002757]/20 bg-white font-semibold text-[#002757] transition hover:border-[#00866a] hover:bg-[#eaf7f2] hover:text-[#00866a] lg:w-auto lg:px-4"
          >
            <PhoneCall size={17} />
            <span className="hidden lg:inline">Call Now</span>
          </a>

          {/* BOOK APPOINTMENT */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setBookingOpen((value) => !value)}
              aria-expanded={bookingOpen}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#00866a] px-3 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#006e58] sm:px-4 sm:text-sm"
            >
              <CalendarDays size={16} />

              <span className="hidden sm:inline">
                Book Appointment
              </span>

              <span className="sm:hidden">Book</span>

              <ChevronDown
                size={15}
                className={`transition ${bookingOpen ? "rotate-180" : ""}`}
              />
            </button>

            {bookingOpen && (
              <>
                <button
                  type="button"
                  className="fixed inset-0 z-40 cursor-default"
                  aria-label="Close appointment menu"
                  onClick={() => setBookingOpen(false)}
                />

                <div className="absolute right-0 top-full z-50 mt-2 w-[260px] overflow-hidden rounded-xl border border-[#dcece7] bg-white p-2 text-[#002757] shadow-xl">
                  <Link
                    to="/appointment?mode=video"
                    onClick={() => setBookingOpen(false)}
                    className="flex items-center gap-3 rounded-lg px-4 py-3 font-semibold transition hover:bg-[#eaf7f2] hover:text-[#006e58]"
                  >
                    <Video size={20} className="text-[#00866a]" />
                    <span>Teleconsultation Request</span>
                  </Link>

                  <Link
                    to="/appointment?mode=in-person"
                    onClick={() => setBookingOpen(false)}
                    className="flex items-center gap-3 rounded-lg px-4 py-3 font-semibold transition hover:bg-[#eaf7f2] hover:text-[#006e58]"
                  >
                    <Hospital size={20} className="text-[#00866a]" />
                    <span>Book In-Person Appointment</span>
                  </Link>
                </div>
              </>
            )}
          </div>

          {/* LANGUAGE */}
          <LanguageSelector />
        </div>
      </div>

      {/* MOBILE SEARCH + LOCATION ROW */}
      {searchOpen && (
        <div className="border-t border-[#dcece7] bg-[#f7fbf9] px-4 py-3 md:hidden">
          <div className="mx-auto flex w-full max-w-xl flex-col gap-3">

            <SearchBox
              compact
              className="w-full border-[#cbded6] bg-white"
              onDone={() => setSearchOpen(false)}
            />

            {/* LOCATION BELOW SEARCH */}
            <button
              type="button"
              onClick={openPopup}
              className="flex min-h-[44px] w-full items-center gap-2 rounded-xl border border-[#dcece7] bg-white px-3 py-2 text-left text-sm font-semibold text-[#002757] transition hover:border-[#00866a] hover:bg-[#eaf7f2]"
            >
              <MapPin size={19} className="shrink-0 text-[#00866a]" />

              <span className="min-w-0 flex-1 truncate">
                {location.label}
              </span>

              <span className="shrink-0 text-xs font-bold text-[#00866a]">
                Change
              </span>

              <ChevronDown size={16} className="shrink-0 text-[#00866a]" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}








// import { useState } from "react";
// import { Link } from "react-router-dom";
// import { CalendarDays, ChevronDown, Hospital, MapPin, PhoneCall, Search, Video } from "lucide-react";
// import { useLocationContext } from "../context/LocationContext";
// import { site } from "../data/site";
// import LanguageSelector from "./LanguageSelector";
// import SearchBox from "./SearchBox";

// /**
//  * Slim top bar (light brand tint):
//  * left = location, middle = search box,
//  * right = call icon, Book Appointment, language icon.
//  * Always visible (never hides on scroll).
//  * Call: icon only on mobile / tablet, icon + "Call Now" on desktop (1024px and above).
//  */
// export default function TopHeader() {
//   const { location, openPopup } = useLocationContext();
//   const [bookingOpen, setBookingOpen] = useState(false);
//   const [searchOpen, setSearchOpen] = useState(false);

//   return (
//     <div className="relative z-20 border-b border-brand-100 bg-brand-50 text-navy">
//       <div className="container-x flex min-h-[48px] items-center justify-between gap-2 py-1.5 sm:gap-3">
//         {/* LEFT: location */}
//         <button
//           onClick={openPopup}
//           className="flex min-w-0 max-w-[120px] items-center gap-1.5 font-semibold hover:text-brand-700 sm:max-w-[220px] lg:max-w-[240px] xl:max-w-[300px]"
//           aria-label="Change location"
//         >
//           <MapPin size={19} className="shrink-0 text-brand-700" />
//           <span className="truncate">{location.label}</span>
//           <ChevronDown size={16} className="shrink-0" />
//         </button>

//         {/* MIDDLE: search box (tablet and above) */}
//         <SearchBox compact className="mx-auto hidden w-full max-w-xl flex-1 md:flex" />

//         {/* RIGHT: search icon (mobile), call, Book Appointment, language icon */}
//         <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2.5 md:ml-0">
//           <button
//             onClick={() => setSearchOpen((v) => !v)}
//             aria-label="Search"
//             className="grid h-9 w-9 place-items-center rounded-full border border-navy/25 bg-white text-navy hover:border-brand-500 hover:text-brand-700 md:hidden"
//           >
//             <Search size={18} />
//           </button>

//           {/* call: icon only on mobile/tablet, icon + "Call Now" on desktop */}
//           <a
//             href={site.phoneHref}
//             aria-label="Call now"
//             title="Call now"
//             className="inline-flex h-9 w-9 items-center justify-center gap-2 rounded-full border border-navy/25 bg-white font-semibold text-navy transition hover:border-brand-500 hover:text-brand-700 lg:w-auto lg:px-4"
//           >
//             <PhoneCall size={18} />
//             <span className="hidden lg:inline">Call Now</span>
//           </a>

//           {/* Book appointment dropdown */}
//           <div className="relative">
//             <button
//               type="button"
//               onClick={() => setBookingOpen((v) => !v)}
//               aria-expanded={bookingOpen}
//               className="inline-flex items-center gap-1.5 rounded-full bg-navy px-3 py-1.5 font-bold text-white shadow-md transition hover:bg-navy-light sm:px-4"
//             >
//               <CalendarDays size={17} />
//               <span className="hidden sm:inline">Book Appointment</span>
//               <span className="sm:hidden">Book</span>
//               <ChevronDown size={16} className={bookingOpen ? "rotate-180 transition" : "transition"} />
//             </button>

//             {bookingOpen && (
//               <>
//                 <button
//                   className="fixed inset-0 z-40 cursor-default"
//                   aria-label="Close appointment menu"
//                   onClick={() => setBookingOpen(false)}
//                 />
//                 <div className="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-xl border border-slate-100 bg-white p-2 text-navy shadow-xl">
//                   <Link
//                     to="/appointment?mode=video"
//                     onClick={() => setBookingOpen(false)}
//                     className="flex items-center gap-3 rounded-lg px-4 py-3 font-semibold hover:bg-brand-50 hover:text-brand-800"
//                   >
//                     <Video size={21} className="text-brand-700" />
//                     <span>Teleconsultation Request</span>
//                   </Link>
//                   <Link
//                     to="/appointment?mode=in-person"
//                     onClick={() => setBookingOpen(false)}
//                     className="flex items-center gap-3 rounded-lg px-4 py-3 font-semibold hover:bg-brand-50 hover:text-brand-800"
//                   >
//                     <Hospital size={21} className="text-brand-700" />
//                     <span>Book In-Person Appointment</span>
//                   </Link>
//                 </div>
//               </>
//             )}
//           </div>

//           {/* language: right side of Book Appointment, symbol only */}
//           <LanguageSelector />
//         </div>
//       </div>

//       {/* mobile search row */}
//       {searchOpen && (
//         <div className="border-t border-brand-100 px-4 pb-2.5 pt-2.5 md:hidden">
//           <SearchBox compact onDone={() => setSearchOpen(false)} />
//         </div>
//       )}
//     </div>
//   );
// }








// import { useState } from "react";
// import { Link } from "react-router-dom";
// import {
//   CalendarDays,
//   ChevronDown,
//   MapPin,
//   PhoneCall,
//   Video,
//   Hospital
// } from "lucide-react";
// import { useLocationContext } from "../context/LocationContext";
// import { site } from "../data/site";

// export default function TopHeader() {
//   const { location, openPopup } = useLocationContext();
//   const [bookingOpen, setBookingOpen] = useState(false);

//   return (
//     <div className="relative z-[60] bg-gradient-to-r from-brand-900 via-brand-800 to-brand-700 text-white">
//       <div className="container-x flex min-h-[52px] items-center justify-between gap-3 py-2">

//         {/* Location - mobile number removed */}
//         <button
//           onClick={openPopup}
//           className="flex min-w-0 max-w-[230px] items-center gap-2 font-semibold hover:text-brand-200 sm:max-w-[360px]"
//           aria-label="Change location"
//         >
//           <MapPin size={20} className="shrink-0 text-white" />
//           <span className="truncate">{location.label}</span>
//           <ChevronDown size={17} />
//         </button>

//         {/* Call Now and Book Appointment */}
//         <div className="flex shrink-0 items-center gap-2 sm:gap-3">

//           <a
//             href={site.phoneHref}
//             className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 font-bold text-brand-900 transition hover:bg-brand-100"
//           >
//             <PhoneCall size={18} />
//             <span>Call Now</span>
//           </a>

//           {/* Appointment dropdown */}
//           <div className="relative">
//             <button
//               type="button"
//               onClick={() => setBookingOpen((v) => !v)}
//               aria-expanded={bookingOpen}
//               className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-3 py-2 font-bold text-white shadow-md transition hover:bg-brand-400 sm:px-5"
//             >
//               <CalendarDays size={18} />
//               <span className="hidden sm:inline">Book Appointment</span>
//               <span className="sm:hidden">Book</span>
//               <ChevronDown
//                 size={17}
//                 className={bookingOpen ? "rotate-180 transition" : "transition"}
//               />
//             </button>

//             {bookingOpen && (
//               <>
//                 <button
//                   className="fixed inset-0 z-40 cursor-default"
//                   aria-label="Close appointment menu"
//                   onClick={() => setBookingOpen(false)}
//                 />

//                 <div className="absolute right-0 top-full z-50 mt-3 w-64 overflow-hidden rounded-xl border border-slate-100 bg-white p-2 text-navy shadow-xl">

//                   <Link
//                     to="/appointment?mode=video"
//                     onClick={() => setBookingOpen(false)}
//                     className="flex items-center gap-3 rounded-lg px-4 py-3 font-semibold hover:bg-brand-50 hover:text-brand-800"
//                   >
//                     <Video size={21} className="text-brand-700" />
//                     <span>Teleconsultation Request</span>
//                   </Link>

//                   <Link
//                     to="/appointment?mode=in-person"
//                     onClick={() => setBookingOpen(false)}
//                     className="flex items-center gap-3 rounded-lg px-4 py-3 font-semibold hover:bg-brand-50 hover:text-brand-800"
//                   >
//                     <Hospital size={21} className="text-brand-700" />
//                     <span>Book In-Person Appointment</span>
//                   </Link>

//                 </div>
//               </>
//             )}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }


