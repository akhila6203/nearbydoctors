/** Generic horizontal tracker: steps[] + index of the active step (cancelled = grey). */
export function Tracker({ steps, active, cancelled }) {
  return (
    <ol className="grid gap-1" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
      {steps.map((label, index) => {
        const reached = !cancelled && index <= active;
        return (
          <li key={label} className="text-center">
            <div className="flex items-center">
              <span className={`h-0.5 flex-1 ${index === 0 ? "bg-transparent" : reached ? "bg-brand-600" : "bg-slate-200"}`} />
              <span className={`grid h-7 w-7 place-items-center rounded-full text-xs font-bold ${reached ? "bg-brand-700 text-white" : "bg-slate-200 text-slate-500"}`}>{index + 1}</span>
              <span className={`h-0.5 flex-1 ${index === steps.length - 1 ? "bg-transparent" : !cancelled && index < active ? "bg-brand-600" : "bg-slate-200"}`} />
            </div>
            <span className={`mt-1 block text-[11px] leading-tight sm:text-xs ${reached ? "font-semibold text-brand-800" : "text-slate-500"}`}>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}

export const Empty = ({ icon: Icon, title, text, action }) => (
  <div className="card mx-auto max-w-xl p-8 text-center">
    <Icon size={38} className="mx-auto text-brand-700" />
    <h3 className="mt-3 text-xl font-bold">{title}</h3>
    <p className="mt-1 text-slate-600">{text}</p>
    {action}
  </div>
);

export const Badge = ({ cls, children }) => <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${cls}`}>{children}</span>;
