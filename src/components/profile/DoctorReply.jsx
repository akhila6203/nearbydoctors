import { formatDay } from "../../utils/quoteStore";

const LABEL = { fixed: "Appointment fixed", continuous: "Treatment continuing", completed: "Completed", rejected: "Not accepted" };

/** What the doctor replied, shown to the patient */
export default function DoctorReply({ item }) {
  if (!item.stage) return null;
  return (
    <div className="mt-3 rounded-xl border border-brand-200 bg-brand-50 p-3 text-sm">
      <p className="font-bold text-navy">{LABEL[item.stage]}{item.date && item.stage === "fixed" && ` · ${formatDay(item.date)} ${item.slot} · ${item.type}`}</p>
      {item.doctorReply && <p className="mt-1 whitespace-pre-line break-words">{item.doctorReply}</p>}
      {item.nextVisit && <p className="mt-1 font-semibold">Visit again on {formatDay(item.nextVisit)}</p>}
    </div>
  );
}
