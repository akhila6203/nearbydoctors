import { useEffect, useState } from "react";
import { doctorFromUser, useAuth } from "../../context/AuthContext";

const read = (key) => {
  try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; }
};

/** Everything that belongs to the logged-in doctor; refreshes every 5s */
export default function useDoctorData() {
  const { user } = useAuth();
  const [, setTick] = useState(0);
  useEffect(() => {
    const refresh = () => setTick((n) => n + 1);
    window.addEventListener("storage", refresh);
    const timer = setInterval(refresh, 5000);
    return () => { window.removeEventListener("storage", refresh); clearInterval(timer); };
  }, []);

  const id = String(user.id);
  const name = doctorFromUser(user).name;
  const today = new Date().toLocaleDateString("en-CA");
  const visits = read("nd_appointments").filter((a) => (String(a.doctor) === id || a.doctorName === name) && !a.cancelled && a.stage !== "rejected");
  const quotes = read("nd_quote_requests").filter((r) => r.doctors?.some((d) => d.key === id));
  return {
    user, id, name, visits, quotes,
    todays: visits.filter((a) => a.date === today),
    upcoming: visits.filter((a) => a.date > today),
    past: visits.filter((a) => a.date < today),
  };
}










// import { useEffect, useState } from "react";
// import { doctorFromUser, useAuth } from "../../context/AuthContext";

// const read = (key) => {
//   try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; }
// };

// /** Everything that belongs to the logged-in doctor; refreshes every 5s */
// export default function useDoctorData() {
//   const { user } = useAuth();
//   const [, setTick] = useState(0);
//   useEffect(() => {
//     const refresh = () => setTick((n) => n + 1);
//     window.addEventListener("storage", refresh);
//     const timer = setInterval(refresh, 5000);
//     return () => { window.removeEventListener("storage", refresh); clearInterval(timer); };
//   }, []);

//   const id = String(user.id);
//   const name = doctorFromUser(user).name;
//   const today = new Date().toLocaleDateString("en-CA");
//   const visits = read("nd_appointments").filter((a) => (String(a.doctor) === id || a.doctorName === name) && !a.cancelled);
//   const quotes = read("nd_quote_requests").filter((r) => r.doctors?.some((d) => d.key === id));
//   return {
//     user, id, name, visits, quotes,
//     todays: visits.filter((a) => a.date === today),
//     upcoming: visits.filter((a) => a.date > today),
//     past: visits.filter((a) => a.date < today),
//   };
// }
