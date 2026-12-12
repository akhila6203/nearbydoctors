import { useState } from "react";
import { formatDay, money, updateQuoteRequest } from "../../utils/quoteStore";

export default function QuoteRow({ request, doctorKey }) {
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

