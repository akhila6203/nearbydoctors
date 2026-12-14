import { useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";

/** Compact rows + Previous / Next. Only one row is open at a time. */
export default function PagedList({ items, summary, detail, empty }) {
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [open, setOpen] = useState("");
  const pages = Math.max(1, Math.ceil(items.length / size));
  const current = Math.min(page, pages);
  const start = (current - 1) * size;
  const go = (n) => { setPage(n); setOpen(""); };

  if (!items.length) return <p className="card p-6 text-center text-slate-600">{empty}</p>;
  return (
    <div>
      <ul className="grid gap-2">
        {items.slice(start, start + size).map((item) => {
          const [title, sub, tag] = summary(item);
          const isOpen = open === item.ref;
          return (
            <li key={item.ref} className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white">
              <button aria-expanded={isOpen} onClick={() => setOpen(isOpen ? "" : item.ref)} className="flex w-full items-center gap-3 p-3 text-left hover:bg-slate-50">
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-bold text-navy">{title}</span>
                  <span className="block truncate text-sm text-slate-500">{sub}</span>
                </span>
                {tag && <span className="shrink-0 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-800">{tag}</span>}
                <ChevronDown size={18} className={`shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} />
              </button>
              {isOpen && <div className="border-t border-slate-100 bg-slate-50 p-2 sm:p-3">{detail(item)}</div>}
            </li>
          );
        })}
      </ul>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
        <span className="text-slate-600">Showing {start + 1}–{Math.min(start + size, items.length)} of {items.length}</span>
        <select value={size} onChange={(e) => { setSize(Number(e.target.value)); go(1); }} aria-label="Rows per page" className="field w-auto py-1.5">
          {[10, 25, 50].map((n) => <option key={n} value={n}>{n} per page</option>)}
        </select>
        <div className="flex items-center gap-2">
          <button disabled={current === 1} onClick={() => go(current - 1)} className="btn-outline px-3 py-1.5 disabled:opacity-40"><ChevronLeft size={16} /> Previous</button>
          <b className="text-navy">{current} / {pages}</b>
          <button disabled={current === pages} onClick={() => go(current + 1)} className="btn-outline px-3 py-1.5 disabled:opacity-40">Next <ChevronRight size={16} /></button>
        </div>
      </div>
    </div>
  );
}
