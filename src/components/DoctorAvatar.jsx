import { useState } from "react";
import { UserRound } from "lucide-react";

/** Doctor photo with a clean fallback when the image is missing or fails to load. */
export default function DoctorAvatar({ doctor, className = "h-24 w-24" }) {
  const [failed, setFailed] = useState(false);
  if (doctor.image && !failed) {
    return (
      <img
        src={doctor.image}
        alt={doctor.name}
        onError={() => setFailed(true)}
        loading="lazy"
        className={`${className} shrink-0 rounded-xl bg-brand-50 object-cover object-center`}
        // className={`${className} shrink-0 rounded-xl bg-brand-50 object-cover object-top`}
      />
    );
  }
  return (
    <div
      className={`${className} grid shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand-100 to-brand-300 text-brand-800`}
      aria-label={doctor.name}
      role="img"
    >
      <UserRound className="h-1/2 w-1/2" strokeWidth={1.5} />
    </div>
  );
}
