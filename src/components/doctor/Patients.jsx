import useDoctorData from "./useDoctorData";
import VisitList from "./VisitList";

export default function Patients() {
  const { past } = useDoctorData();
  return <VisitList items={past} empty="Past patients appear here after their visit date." />;
}
