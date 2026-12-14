import { useState } from "react";
import { getFiles } from "../../utils/fileStore";
import { slotsFor } from "../../utils/availability";
import { formatDay } from "../../utils/quoteStore";
import { addDays, patchCase } from "./caseStore";

const SLOTS = ["09:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", "04:00 PM", "05:00 PM", "06:00 PM"];
const field = "field w-full py-2";

export default function CaseCard({ item, storeKey, stage, doctorId, followDays }) {
  const [date, setDate] = useState(item.date || addDays(1));
  const [slot, setSlot] = useState(item.slot || "");
  const [mode, setMode] = useState(item.type || (item.mode === "Video discussion" ? "Online" : "In clinic"));
  const [reply, setReply] = useState("");
  const [kind, setKind] = useState("Consultation");
  const [days, setDays] = useState(followDays);
  const [files, setFiles] = useState(null);
  const [error, setError] = useState("");
  const save = (patch) => patchCase(storeKey, item.ref, {
    doctorId, ...patch,
    // keeps the patient's second opinion progress bar up to date
    ...(storeKey === "nd_second_opinions" && { status: patch.stage === "completed" || patch.stage === "continuous" ? "Opinion ready" : "In review" }),
  });

  const fix = () => {
    if (!date || !slot) return setError("Choose date and time.");
    save({ stage: "fixed", date, slot, type: mode, doctorReply: reply || item.doctorReply || "" });
  };
  const record = (nextStage) => {
    if (!reply.trim()) return setError("Write your findings or advice.");
    if (nextStage === "continuous" && !(days > 0)) return setError("Enter after how many days to return.");
    const nextVisit = nextStage === "continuous" ? addDays(Number(days)) : "";
    save({ stage: nextStage, doctorReply: reply, nextVisit, history: [...(item.history || []), { on: addDays(0), kind, note: reply, nextVisit }] });
    setReply(""); setError("");
  };
  const showFiles = async () => setFiles((await getFiles(item.ref)).map((f) => ({ name: f.name, url: URL.createObjectURL(f) })));
  const details = [["Age", item.age], ["Gender", item.gender], ["Mobile", item.phone], ["Email", item.email], ["Service", item.service], ["Reason", item.reason || item.condition], ["Question", item.question]];

  return (
    <article className="card min-w-0 p-4">
      <p className="font-bold text-navy">{item.name} <span className="text-sm font-semibold text-slate-500">{item.ref}</span></p>
      {item.date && <p className="text-sm font-semibold text-brand-800">{formatDay(item.date)} {item.slot} · {item.type}</p>}
      <dl className="mt-2 grid gap-x-4 gap-y-1 text-sm sm:grid-cols-2">
        {details.filter(([, v]) => v).map(([k, v]) => <div key={k} className="min-w-0 break-words"><dt className="inline text-slate-500">{k}: </dt><dd className="inline text-navy">{v}</dd></div>)}
      </dl>
      {item.files?.length > 0 && (
        <div className="mt-2 text-sm">
          {files ? files.map((f) => <a key={f.url} href={f.url} download={f.name} className="mr-3 break-all font-semibold text-brand-700 underline">{f.name}</a>)
            : <button onClick={showFiles} className="font-semibold text-brand-700">View {item.files.length} report(s)</button>}
          {files && !files.length && <span className="text-slate-500">Files are not available on this device.</span>}
        </div>
      )}
      {item.history?.map((h, i) => <p key={i} className="mt-2 rounded-lg bg-slate-50 p-2 text-sm"><b>{formatDay(h.on)} · {h.kind}</b><br />{h.note}{h.nextVisit && ` (Return on ${formatDay(h.nextVisit)})`}</p>)}

      {(stage === "pending" || stage === "fixed" || stage === "continuous") && (
        <div className="mt-3 grid gap-2 border-t border-slate-100 pt-3">
          <div className="grid gap-2 sm:grid-cols-3">
            <input type="date" min={addDays(0)} value={date} onChange={(e) => { setDate(e.target.value); setSlot(""); }} aria-label="Date" className={field} />
            <select value={slot} onChange={(e) => setSlot(e.target.value)} aria-label="Time" className={field}>
              <option value="">Time</option>
              {[...new Set([item.date === date && item.slot, ...slotsFor(doctorId, date, SLOTS)].filter(Boolean))].map((s) => <option key={s}>{s}</option>)}
            </select>
            <select value={mode} onChange={(e) => setMode(e.target.value)} aria-label="Mode" className={field}>
              {[...new Set([mode, "In clinic", "Online"])].map((m) => <option key={m}>{m}</option>)}
            </select>
          </div>
          <textarea rows={2} value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Reply / findings for patient" aria-label="Reply" className={field} />
          {stage !== "pending" && (
            <div className="grid gap-2 sm:grid-cols-2">
              <select value={kind} onChange={(e) => setKind(e.target.value)} aria-label="Record type" className={field}>
                {["Consultation", "Test", "Surgery", "Health check"].map((k) => <option key={k}>{k}</option>)}
              </select>
              <label className="flex items-center gap-2 text-sm">Return after <input type="number" min="1" value={days} onChange={(e) => setDays(e.target.value)} className={field} /> days</label>
            </div>
          )}
          {error && <p role="alert" className="text-sm font-semibold text-red-600">{error}</p>}
          <div className="flex flex-wrap gap-2">
            <button onClick={fix} className="btn-primary px-4 py-2 text-sm">{stage === "pending" ? "Accept and fix" : "Reschedule"}</button>
            {stage === "pending" ? (
              <button onClick={() => (reply.trim() ? save({ stage: "rejected", doctorReply: reply }) : setError("Write the reason to reject."))} className="btn-outline px-4 py-2 text-sm text-red-600">Reject</button>
            ) : (
              <>
                <button onClick={() => record("continuous")} className="btn-outline px-4 py-2 text-sm">Continue treatment</button>
                <button onClick={() => record("completed")} className="btn-outline px-4 py-2 text-sm">Complete</button>
              </>
            )}
          </div>
        </div>
      )}
    </article>
  );
}
