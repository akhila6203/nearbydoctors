import { useEffect, useState } from "react";
import { useAuth, doctorFromUser } from "../context/AuthContext";
import { formatDay, money, updateQuoteRequest } from "../utils/quoteStore";

const read = (key) => {
  try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; }
};
const todayKey = () => new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD

function FlipCard({ title, count, children }) {
  const [flipped, setFlipped] = useState(false);
  const face = "col-start-1 row-start-1 rounded-2xl border p-5 [backface-visibility:hidden]";
  return (
    <div className="[perspective:1000px]">
      <div className={`grid transition-transform duration-500 [transform-style:preserve-3d] ${flipped ? "[transform:rotateY(180deg)]" : ""}`}>
        <button onClick={() => setFlipped(true)} tabIndex={flipped ? -1 : 0} className={`${face} border-slate-200 bg-white text-left shadow-card`}>
          <span className="block text-4xl font-extrabold text-brand-700">{count}</span>
          <span className="font-bold text-navy">{title}</span>
        </button>
        <div className={`${face} border-brand-200 bg-brand-50 [transform:rotateY(180deg)] ${flipped ? "" : "invisible"}`}>
          <button onClick={() => setFlipped(false)} className="mb-2 text-sm font-semibold text-brand-700">Back</button>
          <div className="max-h-56 space-y-2 overflow-y-auto text-sm">{count ? children : "Nothing here yet."}</div>
        </div>
      </div>
    </div>
  );
}

function QuoteRow({ request, doctorKey }) {
  const quote = request.quotes?.[doctorKey] || { status: "awaiting" };
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const send = (event) => {
    event.preventDefault();
    if (!(Number(amount) > 0)) return;
    updateQuoteRequest(request.ref, (r) => ({
      ...r,
      quotes: { ...r.quotes, [doctorKey]: { status: "quoted", amount: Number(amount), note, quotedAt: new Date().toISOString(), validTill: new Date(Date.now() + 14 * 86400000).toISOString() } },
    }));
    window.dispatchEvent(new Event("storage"));
  };
  return (
    <article className="card p-4">
      <p className="font-bold text-navy">{request.ref} <span className="text-sm font-semibold capitalize text-brand-700">{request.cancelled ? "cancelled" : quote.status}</span></p>
      <p className="text-sm text-slate-600">{request.person?.name || request.summary?.person || "Patient"} · {formatDay(request.createdAt)}</p>
      <p className="text-sm text-slate-600">{request.treatment?.items?.join(", ")}</p>
      {quote.amount ? (
        <p className="mt-2 font-semibold">Your quote: {money(quote.amount)}</p>
      ) : !request.cancelled && (
        <form onSubmit={send} className="mt-3 grid gap-2 sm:grid-cols-[140px_1fr_auto]">
          <input type="number" min="1" required value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Amount ₹" aria-label="Quote amount" className="field py-2" />
          <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Reply to patient" aria-label="Reply" className="field py-2" />
          <button className="btn-primary px-4 py-2 text-sm">Send quote</button>
        </form>
      )}
    </article>
  );
}

export default function DoctorDashboard() {
  const { user } = useAuth();
  const [, setTick] = useState(0);

  // live refresh (same browser: other tabs + every 5 seconds)
  useEffect(() => {
    const refresh = () => setTick((n) => n + 1);
    window.addEventListener("storage", refresh);
    const timer = setInterval(refresh, 5000);
    return () => { window.removeEventListener("storage", refresh); clearInterval(timer); };
  }, []);

  const name = doctorFromUser(user).name;
  const visits = read("nd_appointments").filter((a) => a.doctorName === name && !a.cancelled);
  const today = todayKey();
  const requests = read("nd_quote_requests").filter((r) => r.doctors?.some((d) => d.key === String(user.id)));
  const accepted = requests.filter((r) => r.quotes?.[user.id]?.status === "accepted");
  const list = (items) => items.map((a) => (
    <p key={a.ref} className="rounded-lg bg-white p-2"><b>{a.name}</b><br />{formatDay(a.date)} {a.slot} · {a.type}</p>
  ));
  const groups = [
    ["Today's appointments", visits.filter((a) => a.date === today)],
    ["Upcoming", visits.filter((a) => a.date > today)],
    ["Past patients", visits.filter((a) => a.date < today)],
  ];

  return (
    <div className="grid gap-6">
      <div className="card p-5">
        <h2 className="text-2xl font-extrabold text-navy">{name}</h2>
        <p className="text-slate-600">{[user.speciality, user.email, user.phone].filter(Boolean).join(" · ")}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {groups.map(([title, items]) => <FlipCard key={title} title={title} count={items.length}>{list(items)}</FlipCard>)}
        <FlipCard title="Accepted quotes" count={accepted.length}>
          {accepted.map((r) => <p key={r.ref} className="rounded-lg bg-white p-2"><b>{r.ref}</b> · {money(r.quotes[user.id].amount)}</p>)}
        </FlipCard>
      </div>
      <section>
        <h3 className="mb-3 text-xl font-extrabold text-navy">Quote requests from patients</h3>
        <div className="grid gap-3 lg:grid-cols-2">
          {requests.map((r) => <QuoteRow key={r.ref} request={r} doctorKey={String(user.id)} />)}
        </div>
        {!requests.length && <p className="text-slate-600">New requests sent to you appear here.</p>}
      </section>
    </div>
  );
}
