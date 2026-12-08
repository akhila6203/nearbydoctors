
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";

export default function SearchBox({
  className = "",
  compact = false,
  onDone,
}) {
  const [q, setQ] = useState("");
  const navigate = useNavigate();

  const submit = (event) => {
    event.preventDefault();

    navigate(
      q.trim()
        ? `/doctors?q=${encodeURIComponent(q.trim())}`
        : "/doctors"
    );

    setQ("");
    onDone?.();
  };

  return (
    <form
      onSubmit={submit}
      role="search"
      className={`flex min-w-0 items-stretch overflow-hidden rounded-xl border border-[#cbded6] bg-white text-[#002757] shadow-sm transition focus-within:border-[#00866a] focus-within:ring-2 focus-within:ring-[#00866a]/15 ${className}`}
    >
      <Search
        size={19}
        className="ml-3 shrink-0 self-center text-[#00866a]"
      />

      <input
        value={q}
        onChange={(event) => setQ(event.target.value)}
        placeholder="Search doctors, specialities..."
        aria-label="Search doctors or specialities"
        className={`w-full min-w-0 bg-transparent px-3 text-sm text-[#002757] outline-none placeholder:text-slate-400 ${
          compact ? "py-2" : "py-3"
        }`}
      />

      {q.trim() && (
        <button
          type="submit"
          aria-label="Search"
          className="shrink-0 bg-[#00866a] px-4 font-semibold text-white transition hover:bg-[#006e58] sm:px-5"
        >
          Search
        </button>
      )}
    </form>
  );
}









// import { useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { Search } from "lucide-react";

// /**
//  * Doctor / speciality search box.
//  * Before typing: only the search icon + placeholder are visible.
//  * After typing: the green "Search" button appears on the right.
//  */
// export default function SearchBox({ className = "", compact = false, onDone }) {
//   const [q, setQ] = useState("");
//   const navigate = useNavigate();

//   const submit = (event) => {
//     event.preventDefault();
//     navigate(q.trim() ? `/doctors?q=${encodeURIComponent(q.trim())}` : "/doctors");
//     setQ("");
//     onDone?.();
//   };

//   return (
//     <form
//       onSubmit={submit}
//       role="search"
//       className={`flex items-stretch overflow-hidden rounded-xl border border-slate-300 bg-white text-slate-700 shadow-sm transition focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-200 ${className}`}
//     >
//       <Search size={19} className="ml-3 shrink-0 self-center text-slate-400" />
//       <input
//         value={q}
//         onChange={(e) => setQ(e.target.value)}
//         placeholder="Search doctors, specialities..."
//         aria-label="Search doctors or specialities"
//         className={`w-full min-w-0 bg-transparent px-3 outline-none placeholder:text-slate-400 ${
//           compact ? "py-1.5" : "py-3"
//         }`}
//       />
//       {q.trim() && (
//         <button
//           type="submit"
//           aria-label="Search"
//           className="shrink-0 bg-brand-700 px-4 font-semibold text-white transition hover:bg-brand-800 sm:px-5"
//         >
//           Search
//         </button>
//       )}
//     </form>
//   );
// }