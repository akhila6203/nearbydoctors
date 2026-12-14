export default function Tabs({ tabs, active, onChange, counts }) {
  return (
    <div role="tablist" className="mb-4 flex flex-wrap gap-2">
      {tabs.map((t) => (
        <button key={t} role="tab" aria-selected={t === active} onClick={() => onChange(t)}
          className={`rounded-full px-4 py-2 text-sm font-semibold capitalize ${t === active ? "bg-brand-700 text-white" : "bg-white text-navy hover:bg-brand-50"}`}>
          {t} ({counts[t] || 0})
        </button>
      ))}
    </div>
  );
}
