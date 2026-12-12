import { useState } from "react";

export default function FlipCard({ title, count, children }) {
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

