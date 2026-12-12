import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import DoctorLayout from "../components/doctor/DoctorLayout";
import Overview from "../components/doctor/Overview";
import Appointments from "../components/doctor/Appointments";
import Patients from "../components/doctor/Patients";
import Quotes from "../components/doctor/Quotes";
import Calendar from "../components/doctor/Calendar";
import MyProfile from "../components/doctor/MyProfile";

/** Doctor-only area: /doctor/... */
export default function DoctorPortal() {
  const { user } = useAuth();
  if (user?.role !== "doctor") return <Navigate to="/" replace />;
  return (
    <Routes>
      <Route element={<DoctorLayout />}>
        <Route index element={<Overview />} />
        <Route path="appointments" element={<Appointments />} />
        <Route path="patients" element={<Patients />} />
        <Route path="quotes" element={<Quotes />} />
        <Route path="calendar" element={<Calendar />} />
        <Route path="profile" element={<MyProfile />} />
        <Route path="*" element={<Navigate to="/doctor" replace />} />
      </Route>
    </Routes>
  );
}

