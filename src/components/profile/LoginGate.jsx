import { useEffect, useRef } from "react";
import { LockKeyhole } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

/**
 * Wrap any section that needs a logged-in user.
 * The page itself stays open; only the wrapped content is locked.
 * When the user is not logged in the login popup opens automatically (once).
 */
export default function LoginGate({
  children,
  title = "Login required",
  message = "Please login or create an account to continue.",
  autoOpen = true,
}) {
  const { user, openAuth } = useAuth();
  const asked = useRef(false);

  useEffect(() => {
    if (user || !autoOpen || asked.current) return;
    asked.current = true;
    openAuth({ tab: "login", role: "patient", notice: message });
  }, [user, autoOpen, message, openAuth]);

  if (user) return children;

  return (
    <div className="card mx-auto max-w-xl p-8 text-center">
      <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-brand-50 text-brand-700">
        <LockKeyhole size={30} />
      </span>
      <h3 className="mt-4 text-2xl font-extrabold">{title}</h3>
      <p className="mt-2 text-slate-600">{message}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button onClick={() => openAuth({ tab: "login", role: "patient", notice: message })} className="btn-primary">
          Login
        </button>
        <button onClick={() => openAuth({ tab: "signup", role: "patient", notice: message })} className="btn-outline">
          Create account
        </button>
      </div>
    </div>
  );
}
