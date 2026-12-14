import { useState } from "react";
import { useAuth } from "../../context/AuthContext";

export default function Settings() {
  const { user, updateProfile } = useAuth();
  const [days, setDays] = useState(user.followDays || 7);
  const [message, setMessage] = useState("");
  const save = (e) => {
    e.preventDefault();
    const result = updateProfile({ followDays: Number(days) });
    setMessage(result.ok ? "Saved." : result.error);
  };
  return (
    <form onSubmit={save} className="card grid max-w-xl gap-3 p-5">
      <label className="font-semibold text-navy">Default follow-up (days)
        <input type="number" min="1" required value={days} onChange={(e) => setDays(e.target.value)} className="field mt-1 w-full py-2" />
      </label>
      <button className="btn-primary justify-self-start px-5 py-2">Save</button>
      {message && <p role="status" className="text-sm font-semibold text-brand-800">{message}</p>}
    </form>
  );
}
