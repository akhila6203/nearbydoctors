import CaseBoard from "./CaseBoard";

export default function Appointments() {
  return (
    <CaseBoard
      storeKey="nd_appointments"
      empty="No appointments in this tab."
      belongs={(a, d) => String(a.doctor) === d.id || a.doctorName === d.name}
    />
  );
}









// import useDoctorData from "./useDoctorData";
// import VisitList from "./VisitList";

// export default function Appointments() {
//   const { todays, upcoming } = useDoctorData();
//   return (
//     <div className="grid gap-6">
//       <section><h2 className="mb-3 text-lg font-bold text-navy">Today</h2><VisitList items={todays} /></section>
//       <section><h2 className="mb-3 text-lg font-bold text-navy">Upcoming</h2><VisitList items={upcoming} /></section>
//     </div>
//   );
// }
