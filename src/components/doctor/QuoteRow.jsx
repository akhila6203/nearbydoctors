import { useState } from "react";
import { formatDay, money, updateQuoteRequest } from "../../utils/quoteStore";
import { addDays, read } from "./caseStore";

export default function QuoteRow({ request, doctorKey, stage }) {
  const quote = request.quotes?.[doctorKey] || {};
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(addDays(1));
  const [slot, setSlot] = useState("");
  const person = request.person || {};
  const update = (patch) => {
    updateQuoteRequest(request.ref, (r) => ({ ...r, quotes: { ...r.quotes, [doctorKey]: { ...r.quotes?.[doctorKey], ...patch } } }));
    window.dispatchEvent(new Event("storage"));
  };
  const send = (e) => {
    e.preventDefault();
    update({ status: "quoted", amount: Number(amount), note, quotedAt: new Date().toISOString(), validTill: new Date(Date.now() + 14 * 86400000).toISOString() });
  };
  const confirm = (e) => {
    e.preventDefault();
    const visit = { ref: `ND${Date.now().toString().slice(-6)}`, userId: request.userId, doctor: doctorKey, name: person.name, phone: person.phone, age: person.age, reason: `Quote ${request.ref}`, date, slot, type: "In clinic", stage: "fixed", createdAt: new Date().toISOString() };
    localStorage.setItem("nd_appointments", JSON.stringify([visit, ...read("nd_appointments")]));
    update({ confirmed: true });
  };

  return (
    <article className="card min-w-0 p-4">
      <p className="font-bold text-navy">{person.name || "Patient"} <span className="text-sm text-slate-500">{request.ref} · {formatDay(request.createdAt)}</span></p>
      <p className="text-sm text-slate-600">{[person.age && `${person.age} yrs`, person.gender, person.phone].filter(Boolean).join(" · ")}</p>
      <p className="text-sm text-slate-600">{request.treatment?.items?.join(", ")}</p>
      {quote.amount && <p className="mt-2 rounded-lg bg-slate-50 p-2 text-sm"><b>{money(quote.amount)}</b><br />{quote.note}</p>}
      {stage === "new" && (
        <form onSubmit={send} className="mt-3 grid gap-2">
          <input type="number" min="1" required value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Amount ₹" aria-label="Amount" className="field py-2" />
          <textarea rows={3} required value={note} onChange={(e) => setNote(e.target.value)} placeholder="Explain what is included, stay, tests, recovery" aria-label="Explanation" className="field py-2" />
          <button className="btn-primary px-4 py-2 text-sm">Send quote</button>
        </form>
      )}
      {stage === "accepted" && (
        <form onSubmit={confirm} className="mt-3 grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
          <input type="date" required min={addDays(0)} value={date} onChange={(e) => setDate(e.target.value)} aria-label="Date" className="field py-2" />
          <input type="time" required value={slot} onChange={(e) => setSlot(e.target.value)} aria-label="Time" className="field py-2" />
          <button className="btn-primary px-4 py-2 text-sm">Fix appointment</button>
        </form>
      )}
    </article>
  );
}













// import { useState } from "react";
// import { formatDay, money, updateQuoteRequest } from "../../utils/quoteStore";

// export default function QuoteRow({ request, doctorKey }) {
//   const quote = request.quotes?.[doctorKey] || { status: "awaiting" };
//   const [amount, setAmount] = useState("");
//   const [note, setNote] = useState("");
//   const send = (event) => {
//     event.preventDefault();
//     if (!(Number(amount) > 0)) return;
//     updateQuoteRequest(request.ref, (r) => ({
//       ...r,
//       quotes: { ...r.quotes, [doctorKey]: { status: "quoted", amount: Number(amount), note, quotedAt: new Date().toISOString(), validTill: new Date(Date.now() + 14 * 86400000).toISOString() } },
//     }));
//     window.dispatchEvent(new Event("storage"));
//   };
//   return (
//     <article className="card p-4">
//       <p className="font-bold text-navy">{request.ref} <span className="text-sm font-semibold capitalize text-brand-700">{request.cancelled ? "cancelled" : quote.status}</span></p>
//       <p className="text-sm text-slate-600">{request.person?.name || request.summary?.person || "Patient"} · {formatDay(request.createdAt)}</p>
//       <p className="text-sm text-slate-600">{request.treatment?.items?.join(", ")}</p>
//       {quote.amount ? (
//         <p className="mt-2 font-semibold">Your quote: {money(quote.amount)}</p>
//       ) : !request.cancelled && (
//         <form onSubmit={send} className="mt-3 grid gap-2 sm:grid-cols-[140px_1fr_auto]">
//           <input type="number" min="1" required value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Amount ₹" aria-label="Quote amount" className="field py-2" />
//           <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Reply to patient" aria-label="Reply" className="field py-2" />
//           <button className="btn-primary px-4 py-2 text-sm">Send quote</button>
//         </form>
//       )}
//     </article>
//   );
// }

