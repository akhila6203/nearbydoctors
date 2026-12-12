import QuoteRow from "./QuoteRow";
import useDoctorData from "./useDoctorData";

export default function Quotes() {
  const { quotes, id } = useDoctorData();
  if (!quotes.length) return <p className="text-slate-600">Quote requests sent to you appear here.</p>;
  return (
    <div className="grid gap-3 xl:grid-cols-2">
      {quotes.map((r) => <QuoteRow key={r.ref} request={r} doctorKey={id} />)}
    </div>
  );
}
