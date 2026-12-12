import { FilePenLine, Trash2 } from "lucide-react";
import { formatDay } from "../../utils/quoteStore";
import { deleteDraft } from "../../utils/quoteStore";

/** "Saved drafts" list: resume or delete an unfinished quotation. */
export default function DraftList({ drafts, onResume, onChange }) {
  if (!drafts.length) return null;
  return (
    <div className="grid gap-3">
      {drafts.map((draft) => (
        <article key={draft.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-2">
              <b className="text-navy">{draft.id}</b>
              <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">Draft</span>
            </p>
            <p className="mt-1 break-words text-sm text-slate-600">
              {draft.summary?.person ? `${draft.summary.person} (${draft.summary.quotationFor})` : "Patient not added yet"}
              {draft.summary?.items?.length ? ` · ${draft.summary.items.slice(0, 2).join(", ")}` : ""}
            </p>
            <p className="text-xs text-slate-500">Step {(draft.step || 0) + 1} of 5 · saved {formatDay(draft.updatedAt)}</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => onResume(draft.id)} className="btn-primary px-4 py-2 text-sm"><FilePenLine size={16} /> Resume</button>
            <button
              onClick={() => { deleteDraft(draft.id); onChange?.(); }}
              aria-label={`Delete ${draft.id}`}
              className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 text-red-600 hover:bg-red-50"
            >
              <Trash2 size={17} />
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}










// import { FilePenLine, Trash2 } from "lucide-react";
// import { formatDay } from "../../utils/quoteStore";
// import { deleteDraft } from "../../utils/quoteStore";

// /** "Saved drafts" list: resume or delete an unfinished quotation. */
// export default function DraftList({ drafts, onResume, onChange }) {
//   if (!drafts.length) return null;
//   return (
//     <div className="grid gap-3">
//       {drafts.map((draft) => (
//         <article key={draft.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
//           <div className="min-w-0">
//             <p className="flex flex-wrap items-center gap-2">
//               <b className="text-navy">{draft.id}</b>
//               <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">Draft</span>
//             </p>
//             <p className="mt-1 break-words text-sm text-slate-600">
//               {draft.summary?.person ? `${draft.summary.person} (${draft.summary.quotationFor})` : "Patient not added yet"}
//               {draft.summary?.items?.length ? ` · ${draft.summary.items.slice(0, 2).join(", ")}` : ""}
//             </p>
//             <p className="text-xs text-slate-500">Step {(draft.step || 0) + 1} of 8 · saved {formatDay(draft.updatedAt)}</p>
//           </div>
//           <div className="flex gap-2">
//             <button onClick={() => onResume(draft.id)} className="btn-primary px-4 py-2 text-sm"><FilePenLine size={16} /> Resume</button>
//             <button
//               onClick={() => { deleteDraft(draft.id); onChange?.(); }}
//               aria-label={`Delete ${draft.id}`}
//               className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 text-red-600 hover:bg-red-50"
//             >
//               <Trash2 size={17} />
//             </button>
//           </div>
//         </article>
//       ))}
//     </div>
//   );
// }
