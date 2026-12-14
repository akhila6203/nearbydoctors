import { useState } from "react";
import { formatDay, money } from "../../utils/quoteStore";
import PagedList from "./PagedList";
import QuoteRow from "./QuoteRow";
import Tabs from "./Tabs";
import useDoctorData from "./useDoctorData";

const TABS = ["new", "quoted", "accepted", "confirmed", "closed"];

export default function Quotes() {
  const { quotes, id } = useDoctorData();
  const [tab, setTab] = useState("new");
  const [search, setSearch] = useState("");
  const stageOf = (r) => {
    const q = r.quotes?.[id];
    if (r.cancelled || q?.status === "declined") return "closed";
    if (q?.confirmed) return "confirmed";
    if (q?.status === "accepted") return "accepted";
    return q?.amount ? "quoted" : "new";
  };
  const counts = Object.fromEntries(TABS.map((t) => [t, quotes.filter((r) => stageOf(r) === t).length]));
  const shown = quotes.filter((r) => stageOf(r) === tab && `${r.person?.name} ${r.person?.phone} ${r.ref}`.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  return (
    <div>
      <Tabs tabs={TABS} active={tab} onChange={setTab} counts={counts} />
      <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search patient name, mobile or ID" aria-label="Search" className="field mb-4 w-full max-w-md py-2" />
      <PagedList
        key={`${tab}-${search}`}
        items={shown}
        empty="No quote requests in this tab."
        summary={(r) => [
          r.person?.name || "Patient",
          [formatDay(r.createdAt), r.treatment?.items?.join(", "), r.ref].filter(Boolean).join(" · "),
          r.quotes?.[id]?.amount ? money(r.quotes[id].amount) : "",
        ]}
        detail={(r) => <QuoteRow request={r} doctorKey={id} stage={stageOf(r)} />}
      />
    </div>
  );
}










// import QuoteRow from "./QuoteRow";
// import useDoctorData from "./useDoctorData";

// export default function Quotes() {
//   const { quotes, id } = useDoctorData();
//   if (!quotes.length) return <p className="text-slate-600">Quote requests sent to you appear here.</p>;
//   return (
//     <div className="grid gap-3 xl:grid-cols-2">
//       {quotes.map((r) => <QuoteRow key={r.ref} request={r} doctorKey={id} />)}
//     </div>
//   );
// }
