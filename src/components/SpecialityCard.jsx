
import { Link } from "react-router-dom";
import { useState } from "react";

export default function SpecialityCard({ item, meta, className = "" }) {
  const { slug, name, image } = item;
  const [imageError, setImageError] = useState(false);

  return (
    <Link
      to={`/doctors?speciality=${slug}`}
      title={name}
      className={`group flex shrink-0 snap-start flex-col items-center text-center ${className}`}
    >
      {/* Circular speciality image */}
      <span className="relative block aspect-square w-full overflow-hidden rounded-full border border-slate-200 bg-slate-50 shadow-sm transition-all duration-300 group-hover:-translate-y-1 group-hover:border-brand-300 group-hover:shadow-lg">
        {!imageError && image ? (
          <img
            src={image}
            alt={name}
            loading="lazy"
            onError={() => setImageError(true)}
            className="h-full w-full rounded-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center rounded-full bg-brand-50 text-3xl font-bold text-brand-700">
            {name.charAt(0)}
          </span>
        )}
      </span>

      {/* Speciality name below image */}
      <span className="mt-2.5 flex min-h-10 items-center justify-center px-1 text-center text-[14px] font-bold leading-tight text-slate-900 transition-colors duration-200 group-hover:text-brand-700 sm:text-[18px]">
        {name}
      </span>

      {meta && (
        <span className="mt-0.5 text-[14px] font-medium text-slate-500">
          {meta}
        </span>
      )}
    </Link>
  );
}
