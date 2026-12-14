import { useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { CalendarDays, CalendarClock, ClipboardList, FileSearch, Settings, LayoutDashboard, LogOut, Menu, UserRound, X } from "lucide-react";
import { doctorFromUser, useAuth } from "../../context/AuthContext";

const TABS = [
  { to: "/doctor", label: "Dashboard", icon: LayoutDashboard },
  { to: "/doctor/appointments", label: "Appointments", icon: CalendarDays },
  { to: "/doctor/calendar", label: "Calendar", icon: CalendarClock },
  { to: "/doctor/opinions", label: "Second opinions", icon: FileSearch },
  { to: "/doctor/quotes", label: "Quote requests", icon: ClipboardList },
  { to: "/doctor/profile", label: "My profile", icon: UserRound },
  { to: "/doctor/settings", label: "Settings", icon: Settings },
];

export default function DoctorLayout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const title = TABS.find((t) => t.to === pathname)?.label || "Dashboard";
  const signOut = () => { navigate("/"); logout(); };

  return (
    <div className="min-h-screen bg-slate-50 lg:pl-64">
      {open && <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-slate-900 p-4 text-white transition-transform lg:visible lg:translate-x-0 ${open ? "" : "invisible -translate-x-full"}`}>
        <div className="mb-6 flex items-center justify-between">
          <Link to="/" className="rounded-lg bg-white px-2 py-1.5"><img src="/images/nearby-doctors-logo.png" alt="NearBy Doctors" className="h-10 w-auto max-w-[170px] object-contain" /></Link>
          <button onClick={() => setOpen(false)} aria-label="Close menu" className="lg:hidden"><X /></button>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto">
          {TABS.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end onClick={() => setOpen(false)}
              className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 font-semibold ${isActive ? "bg-brand-700 text-white" : "text-slate-300 hover:bg-white/10"}`}>
              <Icon size={19} /> {label}
            </NavLink>
          ))}
        </nav>
        <button onClick={signOut} className="flex items-center gap-3 px-3 py-2.5 font-semibold text-red-300"><LogOut size={19} /> Logout</button>
      </aside>

      <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
        <button onClick={() => setOpen(true)} aria-label="Open menu" className="lg:hidden"><Menu /></button>
        <h1 className="text-xl font-extrabold text-navy">{title}</h1>
        <Link to="/doctor/profile" className="ml-auto max-w-[45%] truncate font-semibold text-brand-800">{doctorFromUser(user).name}</Link>
      </header>
      <main className="p-4 sm:p-6"><Outlet /></main>
    </div>
  );
}








// import { useState } from "react";
// import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
// import { CalendarDays, CalendarClock, ClipboardList, Globe, LayoutDashboard, LogOut, Menu, UserRound, Users, X } from "lucide-react";
// import { doctorFromUser, useAuth } from "../../context/AuthContext";

// const TABS = [
//   { to: "/doctor", label: "Dashboard", icon: LayoutDashboard },
//   { to: "/doctor/appointments", label: "Appointments", icon: CalendarDays },
//   { to: "/doctor/calendar", label: "Calendar", icon: CalendarClock },
//   { to: "/doctor/patients", label: "Patients", icon: Users },
//   { to: "/doctor/quotes", label: "Quote requests", icon: ClipboardList },
//   { to: "/doctor/profile", label: "My profile", icon: UserRound },
// ];

// export default function DoctorLayout() {
//   const { user, logout } = useAuth();
//   const [open, setOpen] = useState(false);
//   const { pathname } = useLocation();
//   const navigate = useNavigate();
//   const title = TABS.find((t) => t.to === pathname)?.label || "Dashboard";
//   const signOut = () => { navigate("/"); logout(); };

//   return (
//     <div className="min-h-screen bg-slate-50 lg:pl-64">
//       {open && <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setOpen(false)} />}
//       <aside className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-slate-900 p-4 text-white transition-transform lg:visible lg:translate-x-0 ${open ? "" : "invisible -translate-x-full"}`}>
//         <div className="mb-6 flex items-center justify-between">
//           <Link to="/" className="rounded-lg bg-white px-2 py-1.5"><img src="/images/nearby-doctors-logo.png" alt="NearBy Doctors" className="h-10 w-auto max-w-[170px] object-contain" /></Link>
//           <button onClick={() => setOpen(false)} aria-label="Close menu" className="lg:hidden"><X /></button>
//         </div>
//         <nav className="flex-1 space-y-1 overflow-y-auto">
//           {TABS.map(({ to, label, icon: Icon }) => (
//             <NavLink key={to} to={to} end onClick={() => setOpen(false)}
//               className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 font-semibold ${isActive ? "bg-brand-700 text-white" : "text-slate-300 hover:bg-white/10"}`}>
//               <Icon size={19} /> {label}
//             </NavLink>
//           ))}
//           <Link to={`/doctors/${user.id}`} className="flex items-center gap-3 rounded-lg px-3 py-2.5 font-semibold text-slate-300 hover:bg-white/10"><Globe size={19} /> Website profile</Link>
//         </nav>
//         <button onClick={signOut} className="flex items-center gap-3 px-3 py-2.5 font-semibold text-red-300"><LogOut size={19} /> Logout</button>
//       </aside>

//       <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
//         <button onClick={() => setOpen(true)} aria-label="Open menu" className="lg:hidden"><Menu /></button>
//         <h1 className="text-xl font-extrabold text-navy">{title}</h1>
//         <Link to="/doctor/profile" className="ml-auto max-w-[45%] truncate font-semibold text-brand-800">{doctorFromUser(user).name}</Link>
//       </header>
//       <main className="p-4 sm:p-6"><Outlet /></main>
//     </div>
//   );
// }
