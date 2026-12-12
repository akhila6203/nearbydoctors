import { Link } from "react-router-dom";
import FlipCard from "./FlipCard";
import useDoctorData from "./useDoctorData";

export default function Overview() {
  const { todays, upcoming, past, quotes, id } = useDoctorData();
  const waiting = quotes.filter((r) => !r.cancelled && !r.quotes?.[id]?.amount);
  const accepted = quotes.filter((r) => r.quotes?.[id]?.status === "accepted");
  const cards = [
    ["Today's appointments", todays, "appointments"],
    ["Upcoming", upcoming, "appointments"],
    ["Past patients", past, "patients"],
    ["Quotes to reply", waiting, "quotes"],
    ["Accepted quotes", accepted, "quotes"],
  ];
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {cards.map(([title, items, to]) => (
        <FlipCard key={title} title={title} count={items.length}>
          {items.map((item) => <p key={item.ref} className="rounded-lg bg-white p-2 font-semibold">{item.name || item.person?.name || item.ref}</p>)}
          <Link to={`/doctor/${to}`} className="block font-bold text-brand-700">View all</Link>
        </FlipCard>
      ))}
    </div>
  );
}
