import { useState } from "react";
import { formatDay } from "../../utils/quoteStore";
import CaseCard from "./CaseCard";
import PagedList from "./PagedList";
import Tabs from "./Tabs";
import { read } from "./caseStore";
import useDoctorData from "./useDoctorData";

const STAGES = ["pending", "fixed", "continuous", "completed", "rejected"];

export default function CaseBoard({ storeKey, belongs, empty }) {
  const data = useDoctorData(); // also refreshes every 5 seconds
  const [tab, setTab] = useState("pending");
  const [search, setSearch] = useState("");
  const items = read(storeKey).filter((x) => !x.cancelled && belongs(x, data));
  const counts = Object.fromEntries(STAGES.map((s) => [s, items.filter((x) => (x.stage || "pending") === s).length]));
  const shown = items.filter((x) => (x.stage || "pending") === tab && `${x.name} ${x.phone} ${x.ref}`.toLowerCase().includes(search.toLowerCase()));
  // waiting and fixed: earliest visit first. Others: newest first.
  const key = (x) => x.date || x.createdAt || "";
  shown.sort((a, b) => (tab === "pending" || tab === "fixed" ? key(a).localeCompare(key(b)) : key(b).localeCompare(key(a))));

  return (
    <div>
      <Tabs tabs={STAGES} active={tab} onChange={setTab} counts={counts} />
      <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search patient name, mobile or ID" aria-label="Search" className="field mb-4 w-full max-w-md py-2" />
      {/* key: go back to page 1 when the tab or search changes */}
      <PagedList
        key={`${tab}-${search}`}
        items={shown}
        empty={empty}
        summary={(x) => [
          x.name,
          [x.date ? `${formatDay(x.date)} ${x.slot}` : `Sent ${formatDay(x.createdAt)}`, x.service || x.reason, x.phone].filter(Boolean).join(" · "),
          x.type || x.mode,
        ]}
        detail={(x) => <CaseCard item={x} storeKey={storeKey} stage={tab} doctorId={data.id} followDays={data.user.followDays || 7} />}
      />
    </div>
  );
}
