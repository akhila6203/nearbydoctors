import { formatDay } from "../../utils/quoteStore";

export default function VisitList({ items, empty = "No appointments." }) {
  if (!items.length) return <p className="text-slate-600">{empty}</p>;
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((a) => (
        <article key={a.ref} className="card p-4">
          <p className="font-bold text-navy">{a.name}</p>
          <p className="text-sm text-slate-600">{formatDay(a.date)} {a.slot} · {a.type}</p>
          {a.reason && <p className="mt-1 text-sm text-slate-600">{a.reason}</p>}
        </article>
      ))}
    </div>
  );
}
