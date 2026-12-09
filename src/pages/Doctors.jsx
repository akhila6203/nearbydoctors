import { useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ChevronLeft, ChevronRight, Hospital, MapPin, Search, SlidersHorizontal, Stethoscope, Video, X } from "lucide-react";
import PageBanner from "../components/PageBanner";
import DoctorListCard, { getConsultModes } from "../components/DoctorListCard";
import { specialityName } from "../components/DoctorCard";
import { getSpecialitySlug } from "../utils/speciality";
import { useLocationContext } from "../context/LocationContext";
import { specialities } from "../data/specialities";

const PAGE_SIZE = 20; // 10 rows x 2 cards
const DISTANCES = [5, 10, 25, 50];

const SORTS = [
  { value: "distance", label: "Nearest" },
  { value: "rating", label: "Top rated" },
  { value: "experience", label: "Most experienced" },
  { value: "fee", label: "Lowest fee" },
];

const CONSULT = [
  { value: "", label: "All", icon: Stethoscope },
  { value: "clinic", label: "Clinic", icon: Hospital },
  { value: "online", label: "Online", icon: Video },
];

/* ---------- small helpers ---------- */

const countBy = (list, key) => {
  const map = new Map();
  list.forEach((d) => {
    if (!d[key]) return;
    map.set(d[key], (map.get(d[key]) || 0) + 1);
  });
  return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]));
};

const num = (value) => {
  const n = typeof value === "number" ? value : Number(value);
  return value === null || value === undefined || value === "" || !Number.isFinite(n) ? null : n;
};

/** ascending / descending comparators. Missing values always go to the end. */
const byAsc = (get) => (a, b) => {
  const x = get(a);
  const y = get(b);
  if (x === null && y === null) return 0;
  if (x === null) return 1;
  if (y === null) return -1;
  return x - y;
};

const byDesc = (get) => (a, b) => {
  const x = get(a);
  const y = get(b);
  if (x === null && y === null) return 0;
  if (x === null) return 1;
  if (y === null) return -1;
  return y - x;
};

const sorters = {
  distance: byAsc((d) => num(d.distance)),
  rating: (a, b) => byDesc((d) => num(d.rating))(a, b) || byDesc((d) => num(d.reviews))(a, b),
  experience: byDesc((d) => (d.source === "google" ? null : num(d.experience))),
  fee: byAsc((d) => (d.source === "google" ? null : num(d.fee))),
};

const pagesToShow = (page, total) => {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

  const keep = new Set([1, total, page - 1, page, page + 1]);
  if (page <= 3) [2, 3, 4].forEach((n) => keep.add(n));
  if (page >= total - 2) [total - 1, total - 2, total - 3].forEach((n) => keep.add(n));

  const sorted = [...keep].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
  const out = [];
  sorted.forEach((n, i) => {
    if (i && n - sorted[i - 1] > 1) out.push("...");
    out.push(n);
  });
  return out;
};

function Section({ title, onReset, children }) {
  return (
    <div className="border-b border-slate-100 px-5 py-4 last:border-0">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">{title}</h3>
        {onReset && (
          <button type="button" onClick={onReset} className="text-sm font-semibold text-brand-700 hover:underline">
            Reset
          </button>
        )}
      </div>
      <div className="mt-3">{children}</div>
    </div>
  );
}

function Pill({ active, onClick, count, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
        active
          ? "border-[#00866a] bg-[#00866a] text-white"
          : "border-slate-200 bg-white text-slate-700 hover:border-brand-500 hover:text-brand-800"
      }`}
    >
      {children}
      {count !== undefined && <span className={`ml-1.5 text-xs ${active ? "text-white/80" : "text-slate-400"}`}>{count}</span>}
    </button>
  );
}

/* ---------- page ---------- */

export default function Doctors() {
  const { doctors, doctorsLoading, location, openPopup, error } = useLocationContext();
  const [params, setParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);
  const listTop = useRef(null);

  const q = params.get("q") || "";
  const speciality = params.get("speciality") || "";
  const gender = params.get("gender") || "";
  const area = params.get("area") || "";
  const language = params.get("language") || "";
  const consultation = params.get("consultation") || ""; // "" | "clinic" | "online"
  const sort = SORTS.some((s) => s.value === params.get("sort")) ? params.get("sort") : "distance";
  const distanceParam = params.get("distance") || "50"; // "5" | "10" | "25" | "50" | "any"
  const maxDistance = distanceParam === "any" ? Infinity : Number(distanceParam) || 50;

  // any filter change goes back to page 1
  const setMany = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => {
      if (v === "" || v == null) next.delete(k);
      else next.set(k, v);
    });
    if (!("page" in changes)) next.delete("page");
    setParams(next, { replace: true });
  };
  const set = (key, value) => setMany({ [key]: value });
  const resetAll = () => setParams({}, { replace: true });

  // Location + Languages are only known for registered doctors (not for Google listings)
  const registered = useMemo(() => doctors.filter((d) => d.source !== "google"), [doctors]);
  const areas = useMemo(() => countBy(registered, "area"), [registered]);

  const languages = useMemo(() => {
    const counts = new Map();
    registered.forEach((doctor) => {
      (doctor.languages || []).forEach((lang) => counts.set(lang, (counts.get(lang) || 0) + 1));
    });
    return [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [registered]);

  const specialityCounts = useMemo(() => {
    const counts = {};
    doctors.forEach((d) => {
      const slug = getSpecialitySlug(d);
      counts[slug] = (counts[slug] || 0) + 1;
    });
    return counts;
  }, [doctors]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();

    const list = doctors.filter((d) => {
      const matchesArea = !area || d.area === area;
      // doctors without map coordinates (distance unknown) are not hidden by the distance filter
      const matchesDistance = typeof d.distance !== "number" || d.distance <= maxDistance;
      const matchesSpeciality = !speciality || getSpecialitySlug(d) === speciality;
      const matchesGender = !gender || d.gender === gender;
      const matchesLanguage = !language || (d.languages || []).includes(language);
      const matchesConsult = !consultation || getConsultModes(d)[consultation];

      const searchableText = [
        d.name,
        d.clinic,
        d.area,
        d.city,
        d.address,
        d.qualification,
        specialityName(getSpecialitySlug(d)),
        ...(d.languages || []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return (
        matchesArea &&
        matchesDistance &&
        matchesSpeciality &&
        matchesGender &&
        matchesLanguage &&
        matchesConsult &&
        (!term || searchableText.includes(term))
      );
    });

    return [...list].sort(sorters[sort] || sorters.distance);
  }, [doctors, q, area, maxDistance, speciality, gender, language, consultation, sort]);

  /* pagination */
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const page = Math.min(Math.max(1, Number(params.get("page")) || 1), totalPages);
  const start = (page - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(start, start + PAGE_SIZE);

  const goPage = (next) => {
    setMany({ page: next === 1 ? "" : String(next) });
    listTop.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const chips = [
    consultation && { label: `Consultation: ${consultation === "clinic" ? "Clinic" : "Online"}`, clear: () => set("consultation", "") },
    distanceParam !== "50" && {
      label: distanceParam === "any" ? "Any distance" : `Within ${distanceParam} km`,
      clear: () => set("distance", ""),
    },
    area && { label: `Location: ${area}`, clear: () => set("area", "") },
    speciality && { label: `Speciality: ${specialityName(speciality)}`, clear: () => set("speciality", "") },
    gender && { label: `Gender: ${gender}`, clear: () => set("gender", "") },
    language && { label: `Language: ${language}`, clear: () => set("language", "") },
    q && { label: `Search: ${q}`, clear: () => set("q", "") },
  ].filter(Boolean);

  const filtersPanel = (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <h2 className="flex items-center gap-2 text-lg font-bold text-navy">
          <SlidersHorizontal size={19} className="text-brand-700" /> Filters
        </h2>
        <button type="button" onClick={resetAll} className="text-sm font-semibold text-brand-700 hover:underline">
          Reset all
        </button>
      </div>

      <Section title="Consultation">
        <div className="grid grid-cols-3 gap-1 rounded-xl bg-[#eef7f3] p-1">
          {CONSULT.map(({ value, label, icon: Icon }) => (
            <button
              key={label}
              type="button"
              onClick={() => set("consultation", value)}
              aria-pressed={consultation === value}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-sm font-semibold transition ${
                consultation === value ? "bg-white text-brand-800 shadow-sm" : "text-slate-600 hover:text-navy"
              }`}
            >
              <Icon size={16} /> {label}
            </button>
          ))}
        </div>
      </Section>

      <Section title="Search">
        <div className="relative">
          <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={q}
            onChange={(e) => set("q", e.target.value)}
            placeholder="Doctor, clinic or area"
            className="field py-2.5 pl-10"
            aria-label="Search doctor"
          />
        </div>
      </Section>

      <Section title="Distance" onReset={() => set("distance", "")}>
        <div className="flex flex-wrap gap-2">
          {DISTANCES.map((km) => (
            <Pill key={km} active={distanceParam === String(km)} onClick={() => set("distance", km === 50 ? "" : String(km))}>
              {km} km
            </Pill>
          ))}
          <Pill active={distanceParam === "any"} onClick={() => set("distance", "any")}>
            Any
          </Pill>
        </div>
      </Section>

      <Section title="Location" onReset={() => set("area", "")}>
        {areas.length ? (
          <div className="flex max-h-44 flex-wrap gap-2 overflow-y-auto scrollbar-hide">
            <Pill active={!area} onClick={() => set("area", "")}>All</Pill>
            {areas.map(([name, count]) => (
              <Pill key={name} active={area === name} onClick={() => set("area", name)} count={count}>
                {name}
              </Pill>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">No locations available yet.</p>
        )}
        <button type="button" onClick={openPopup} className="mt-3 inline-flex items-start gap-1 text-left text-sm font-semibold text-brand-700 hover:underline">
          <MapPin size={16} className="mt-0.5 shrink-0" /> Sorted near {location.label}
        </button>
      </Section>

      <Section title="Speciality" onReset={() => set("speciality", "")}>
        <div className="flex max-h-56 flex-wrap gap-2 overflow-y-auto scrollbar-hide">
          <Pill active={!speciality} onClick={() => set("speciality", "")}>All</Pill>
          {specialities.map((s) => (
            <Pill key={s.slug} active={speciality === s.slug} onClick={() => set("speciality", s.slug)} count={specialityCounts[s.slug] || 0}>
              {s.name}
            </Pill>
          ))}
        </div>
      </Section>

      <Section title="Gender" onReset={() => set("gender", "")}>
        <div className="flex flex-wrap gap-2">
          <Pill active={!gender} onClick={() => set("gender", "")}>All</Pill>
          <Pill active={gender === "Male"} onClick={() => set("gender", "Male")}>Male</Pill>
          <Pill active={gender === "Female"} onClick={() => set("gender", "Female")}>Female</Pill>
        </div>
      </Section>

      <Section title="Languages" onReset={() => set("language", "")}>
        {languages.length ? (
          <div className="flex max-h-44 flex-wrap gap-2 overflow-y-auto scrollbar-hide">
            <Pill active={!language} onClick={() => set("language", "")}>All</Pill>
            {languages.map(([name, count]) => (
              <Pill key={name} active={language === name} onClick={() => set("language", name)} count={count}>
                {name}
              </Pill>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">No languages available yet.</p>
        )}
      </Section>
    </div>
  );

  return (
    <>
      <PageBanner
        compact
        title="Find a Doctor"
        subtitle="Doctors near your selected location. Filter by consultation, location, speciality and more."
        crumbs={[{ label: "Doctors" }]}
      />

      <section className="container-x py-4 sm:py-6 lg:py-8">
        <div className="grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
          {/* FILTERS */}
          <aside className="lg:sticky lg:top-32 lg:max-h-[calc(100vh-9rem)] lg:self-start lg:overflow-y-auto scrollbar-hide">
            <button
              type="button"
              onClick={() => setShowFilters((v) => !v)}
              className="btn-outline mb-3 w-full lg:hidden"
            >
              <SlidersHorizontal size={19} /> {showFilters ? "Hide filters" : "Show filters"}
              {chips.length > 0 && (
                <span className="grid h-6 min-w-6 place-items-center rounded-full bg-[#00866a] px-1.5 text-xs font-bold text-white">
                  {chips.length}
                </span>
              )}
            </button>
            <div className={`${showFilters ? "block" : "hidden"} lg:block`}>{filtersPanel}</div>
          </aside>

          {/* LIST */}
          <div className="min-w-0">
            <div ref={listTop} className="card scroll-mt-32 p-3 sm:p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-slate-600">
                  <span className="font-bold text-navy">{filtered.length}</span> doctors found
                </p>

                <div className="flex min-w-0 items-center gap-2">
                  <span className="shrink-0 text-sm text-slate-500">Sort by</span>
                  <div className="scrollbar-hide flex min-w-0 gap-1 overflow-x-auto rounded-xl bg-[#eef7f3] p-1">
                    {SORTS.map((s) => (
                      <button
                        key={s.value}
                        type="button"
                        onClick={() => set("sort", s.value === "distance" ? "" : s.value)}
                        aria-pressed={sort === s.value}
                        className={`shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                          sort === s.value ? "bg-white text-navy shadow-sm" : "text-slate-600 hover:text-navy"
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {chips.length > 0 && (
                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                  {chips.map((c) => (
                    <span key={c.label} className="inline-flex items-center gap-1.5 rounded-full bg-[#dff6ec] px-3 py-1 text-sm font-medium text-brand-800">
                      {c.label}
                      <button type="button" onClick={c.clear} aria-label={`Remove ${c.label}`}>
                        <X size={15} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {error && (
              <div className="mt-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>
            )}

            <div className="mt-4">
              {doctorsLoading ? (
                <div className="card p-10 text-center">Loading doctors...</div>
              ) : filtered.length ? (
                <>
                  <div className="grid gap-4 md:grid-cols-2">
                    {pageItems.map((d) => (
                      <DoctorListCard key={d.id} doctor={d} />
                    ))}
                  </div>

                  {totalPages > 1 && (
                    <nav aria-label="Pagination" className="mt-6 flex flex-col items-center gap-3">
                      <p className="text-sm text-slate-500">
                        Showing {start + 1} - {Math.min(start + PAGE_SIZE, filtered.length)} of {filtered.length} doctors
                      </p>

                      <div className="flex flex-wrap items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => goPage(page - 1)}
                          disabled={page === 1}
                          className="inline-flex h-10 items-center gap-1 rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold text-navy transition hover:border-brand-500 hover:text-brand-700 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:text-navy"
                        >
                          <ChevronLeft size={17} /> Previous
                        </button>

                        {pagesToShow(page, totalPages).map((item, index) =>
                          item === "..." ? (
                            <span key={`gap-${index}`} className="px-1 text-slate-400">...</span>
                          ) : (
                            <button
                              key={item}
                              type="button"
                              onClick={() => goPage(item)}
                              aria-current={item === page ? "page" : undefined}
                              className={`h-10 min-w-10 rounded-full px-3 text-sm font-semibold transition ${
                                item === page
                                  ? "bg-[#00866a] text-white shadow"
                                  : "border border-slate-200 bg-white text-navy hover:border-brand-500 hover:text-brand-700"
                              }`}
                            >
                              {item}
                            </button>
                          )
                        )}

                        <button
                          type="button"
                          onClick={() => goPage(page + 1)}
                          disabled={page === totalPages}
                          className="inline-flex h-10 items-center gap-1 rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold text-navy transition hover:border-brand-500 hover:text-brand-700 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:text-navy"
                        >
                          Next <ChevronRight size={17} />
                        </button>
                      </div>
                    </nav>
                  )}
                </>
              ) : (
                <div className="card p-10 text-center">
                  <MapPin className="mx-auto text-brand-600" size={36} />
                  <h3 className="mt-3 text-xl font-bold">No doctors found</h3>
                  <p className="mt-2 text-slate-600">Remove a filter or change your location.</p>
                  <div className="mt-5 flex flex-wrap justify-center gap-3">
                    <button onClick={resetAll} className="btn-outline">Reset filters</button>
                    <button onClick={openPopup} className="btn-primary">Change location</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}










// import { useMemo, useState } from "react";
// import { useSearchParams } from "react-router-dom";
// import { MapPin, Search, SlidersHorizontal, X } from "lucide-react";
// import PageBanner from "../components/PageBanner";
// import DoctorCard, { specialityName } from "../components/DoctorCard";
// import { getSpecialitySlug } from "../utils/speciality";
// import { useLocationContext } from "../context/LocationContext";
// import { specialities } from "../data/specialities";

// function Group({ title, onReset, children }) {
//   return (
//     <div className="border-b border-slate-200 p-5 last:border-0">
//       <div className="flex items-center justify-between">
//         <h3 className="text-lg font-bold">{title}</h3>
//         {onReset && <button onClick={onReset} className="text-slate-500 underline hover:text-brand-700">Reset</button>}
//       </div>
//       <div className="mt-3">{children}</div>
//     </div>
//   );
// }

// function Radio({ name, checked, onChange, label, count }) {
//   return (
//     <label className="flex cursor-pointer items-center gap-3 rounded-lg px-1 py-1.5 hover:bg-brand-50">
//       <input type="radio" name={name} checked={checked} onChange={onChange} className="h-5 w-5 accent-brand-700" />
//       <span className="flex-1 text-slate-700">{label}</span>
//       {count !== undefined && <span className="text-slate-400">{count}</span>}
//     </label>
//   );
// }

// const countBy = (list, key) => {
//   const map = new Map();

//   list.forEach((d) => {
//     if (!d[key]) return;
//     map.set(d[key], (map.get(d[key]) || 0) + 1);
//   });

//   return [...map.entries()].sort((a, b) =>
//     a[0].localeCompare(b[0])
//   );
// };

// export default function Doctors() {
//   // const { doctors, doctorsLoading, location, openPopup } = useLocationContext();
//   const {
//   doctors,
//   doctorsLoading,
//   location,
//   openPopup,
//   error
// } = useLocationContext();
//   const [params, setParams] = useSearchParams();
//   const [showFilters, setShowFilters] = useState(false);

//   const q = params.get("q") || "";
//   const speciality = params.get("speciality") || "";
//   const gender = params.get("gender") || "";
//   const maxDistance = Number(params.get("distance") || 50);
//   const area = params.get("area") || "";
//   const language = params.get("language") || "";
//   const sort = params.get("sort") || "distance";

//   // City: by default the city of the doctor nearest to the selected header location. "all" = every city.
//   const nearest = doctors[0];
//   const defaultCity = nearest && nearest.distance <= 60 ? nearest.city : "";
//   const cityParam = params.get("city");
//   const city = cityParam === "all" ? "" : cityParam ?? defaultCity;

//   const setMany = (changes) => {
//     const next = new URLSearchParams(params);
//     Object.entries(changes).forEach(([k, v]) => { if (v === "" || v == null) next.delete(k); else next.set(k, v); });
//     setParams(next, { replace: true });
//   };
//   const set = (key, value) => setMany({ [key]: value });
//   const chooseCity = (value) => setMany({ city: value || "all", area: "" });
//  const resetAll = () =>
//   setParams({ city: "all" }, { replace: true });

//   const cities = useMemo(() => countBy(doctors, "city"), [doctors]);
//   const cityDoctors = useMemo(() => (city ? doctors.filter((d) => d.city === city) : doctors), [doctors, city]);
//   const areas = useMemo(() => countBy(cityDoctors, "area"), [cityDoctors]);

//   const languages = useMemo(() => {
//   const counts = new Map();

//   cityDoctors.forEach((doctor) => {
//     (doctor.languages || []).forEach((lang) => {
//       counts.set(lang, (counts.get(lang) || 0) + 1);
//     });
//   });

//   return [...counts.entries()].sort((a, b) =>
//     a[0].localeCompare(b[0])
//   );
// }, [cityDoctors]);


//   const filtered = useMemo(() => {
//     const term = q.trim().toLowerCase();

//     const list = cityDoctors.filter((d) => {
//       const matchesArea = !area || d.area === area;

//       // doctors without map coordinates (distance unknown) are not hidden by the distance filter
//       const matchesDistance =
//         typeof d.distance !== "number" || d.distance <= maxDistance;

//       // speciality: exact for registered doctors, keyword detection for Google listings
//       const matchesSpeciality = !speciality || getSpecialitySlug(d) === speciality;

//       // gender / language are only known for registered doctors
//       const matchesGender = !gender || d.gender === gender;
//       const matchesLanguage = !language || (d.languages || []).includes(language);

//       const searchableText = [
//         d.name,
//         d.clinic,
//         d.area,
//         d.city,
//         d.address,
//         specialityName(getSpecialitySlug(d)),
//       ]
//         .filter(Boolean)
//         .join(" ")
//         .toLowerCase();

//       const matchesSearch = !term || searchableText.includes(term);

//       return (
//         matchesArea &&
//         matchesDistance &&
//         matchesSpeciality &&
//         matchesGender &&
//         matchesLanguage &&
//         matchesSearch
//       );
//     });

//     const sorters = {
//       distance: (a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity),
//       rating: (a, b) => (b.rating ?? 0) - (a.rating ?? 0),
//     };

//     return [...list].sort(sorters[sort] || sorters.distance);
//   }, [cityDoctors, q, area, maxDistance, speciality, gender, language, sort]);

//   // number of doctors for each speciality (inside the selected city)
//   const specialityCounts = useMemo(() => {
//     const counts = {};
//     cityDoctors.forEach((d) => {
//       const slug = getSpecialitySlug(d);
//       counts[slug] = (counts[slug] || 0) + 1;
//     });
//     return counts;
//   }, [cityDoctors]);

//   const chips = [
//     city && { label: `City: ${city}`, clear: () => chooseCity("") },
//     area && { label: `Location: ${area}`, clear: () => set("area", "") },
//     speciality && { label: `Speciality: ${specialityName(speciality)}`, clear: () => set("speciality", "") },
//     gender && { label: `Gender: ${gender}`, clear: () => set("gender", "") },
//     maxDistance < 50 && {
//   label: `Within ${maxDistance} km`,
//   clear: () => set("distance", "50")
// },
//     language && {
//       label: `Language: ${language}`,
//       clear: () => set("language", "")
//     },
//     q && { label: `Search: ${q}`, clear: () => set("q", "") }
//   ].filter(Boolean);

//   const filtersPanel = (
//     <div className="card overflow-hidden">
//       <div className="flex items-center justify-between border-b border-slate-200 p-5">
//         <p>Showing <span className="font-bold text-brand-700">{filtered.length}</span> of {doctors.length} doctors</p>
//         <button onClick={resetAll} className="font-semibold text-brand-700 underline">Reset All</button>
//       </div>
//       <div className="relative border-b border-slate-200 bg-slate-50">
//         <Search size={20} className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" />
//         <input value={q} onChange={(e) => set("q", e.target.value)} placeholder="Search doctor or clinic" className="w-full bg-transparent py-4 pl-14 pr-4 outline-none" aria-label="Search doctor" />
//       </div>


// <Group
//   title="Distance"
//   onReset={() => set("distance", "50")}
// >
//   <div className="space-y-2">
//     {[5, 10, 25, 50].map((km) => (
//       <Radio
//         key={km}
//         name="distance"
//         checked={maxDistance === km}
//         onChange={() => set("distance", String(km))}
//         label={`Within ${km} km`}
//       />
//     ))}
//   </div>
// </Group>

//       <Group title="City" onReset={() => chooseCity("")}>
//        <div className="max-h-52 overflow-y-auto scrollbar-hide pr-1">
//           <Radio name="city" checked={!city} onChange={() => chooseCity("")} label="All cities" count={doctors.length} />
//           {cities.map(([name, count]) => <Radio key={name} name="city" checked={city === name} onChange={() => chooseCity(name)} label={name} count={count} />)}
//         </div>
//       </Group>

//       <Group title="Location" onReset={() => set("area", "")}>
//         <div className="max-h-56 overflow-y-auto scrollbar-hide pr-1">
//           <Radio name="area" checked={!area} onChange={() => set("area", "")} label={city ? `All of ${city}` : "All locations"} count={cityDoctors.length} />
//           {areas.map(([name, count]) => <Radio key={name} name="area" checked={area === name} onChange={() => set("area", name)} label={name} count={count} />)}
//         </div>
//         <button onClick={openPopup} className="mt-3 inline-flex items-center gap-1 font-semibold text-brand-700 hover:underline"><MapPin size={17} /> Sorted near {location.label}</button>
//       </Group>

//       <Group title="Speciality" onReset={() => set("speciality", "")}>
//         <div className="max-h-64 overflow-y-auto scrollbar-hide pr-1">
//           <Radio name="speciality" checked={!speciality} onChange={() => set("speciality", "")} label="All specialities" />
//           {specialities.map((s) => <Radio key={s.slug} name="speciality" checked={speciality === s.slug} onChange={() => set("speciality", s.slug)} label={s.name} count={specialityCounts[s.slug] || 0} />)}
//         </div>
//       </Group>

//       <Group title="Gender" onReset={() => set("gender", "")}>
//         <div className="flex flex-wrap gap-x-6">
//           <Radio name="gender" checked={!gender} onChange={() => set("gender", "")} label="All" />
//           <Radio name="gender" checked={gender === "Female"} onChange={() => set("gender", "Female")} label="Female" />
//           <Radio name="gender" checked={gender === "Male"} onChange={() => set("gender", "Male")} label="Male" />
//         </div>
//       </Group>
      

//       <Group title="Languages" onReset={() => set("language", "")}>
//         <div className="max-h-56 overflow-y-auto scrollbar-hide pr-1">
//           <Radio
//             name="language"
//             checked={!language}
//             onChange={() => set("language", "")}
//             label="All languages"
//           />

//           {languages.map(([name, count]) => (
//             <Radio
//               key={name}
//               name="language"
//               checked={language === name}
//               onChange={() => set("language", name)}
//               label={name}
//               count={count}
//             />
//           ))}
//         </div>
//       </Group>

//     </div>
//   );

//   return (
//     <>
//       <PageBanner title="Find a Doctor" subtitle="Doctors near your selected location. Filter by city, location, speciality and gender." crumbs={[{ label: "Doctors" }]} />
//       <section className="container-x py-3 sm:py-5 lg:py-10">
//         <div className="grid gap-3 sm:gap-4 lg:grid-cols-[320px_1fr] lg:gap-6 xl:grid-cols-[340px_1fr]">
//           <aside className="lg:sticky lg:top-24 lg:self-start">
//             <button onClick={() => setShowFilters((v) => !v)} className="btn-outline mb-4 w-full lg:hidden"><SlidersHorizontal size={19} /> {showFilters ? "Hide filters" : "Show filters"}</button>
//             <div className={`${showFilters ? "block" : "hidden"} lg:block`}>{filtersPanel}</div>
//           </aside>

//           <div className="min-w-0">
//             <div className="card flex flex-wrap items-center gap-2 p-4">
//               <span className="font-semibold text-navy">Filtering by:</span>
//               {chips.length === 0 && <span className="text-slate-500">All doctors</span>}
//               {chips.map((c) => (
//                 <span key={c.label} className="inline-flex items-center gap-2 rounded-lg bg-brand-700 px-3 py-1.5 font-medium text-white">
//                   {c.label}
//                   <button onClick={c.clear} aria-label={`Remove ${c.label}`}><X size={18} /></button>
//                 </span>
//               ))}
//             </div>
//             {error && (
//               <div className="mt-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
//                 {error}
//               </div>
//             )}

//             <div className="mt-2 flex w-full flex-nowrap items-center justify-between gap-2 sm:mt-3">
//               <p className="shrink-0 text-sm text-slate-600 sm:text-base">
//                 {filtered.length} doctors found
//               </p>

//               <label className="flex min-w-0 items-center gap-1.5 text-sm text-slate-600 sm:gap-2 sm:text-base">
//                 <span className="shrink-0">Sort by</span>
//                 <select
//                   value={sort}
//                   onChange={(e) => set("sort", e.target.value)}
//                   className="field min-w-0 w-[125px] px-2 py-2 text-sm sm:w-auto sm:px-3 sm:text-base"
//                 >
//                   {/* <option value="distance">Nearest</option>
//                   <option value="experience">Experience</option>
//                   <option value="rating">Rating</option>
//                   <option value="fee">Fee: low to high</option> */}
//                   <option value="distance">Nearest</option>
// <option value="rating">Rating</option>
//                 </select>
//               </label>
//             </div>

//             {/* <div className="mt-4 grid gap-4"> */}
//             <div className="mt-2 grid gap-2 sm:mt-4 sm:gap-4">
//               {doctorsLoading ? (
//                 <div className="card p-10 text-center">Loading doctors...</div>
//               ) : filtered.length ? (
//                 filtered.map((d) => <DoctorCard key={d.id} doctor={d} layout="list" />)
//               ) : (
//                 <div className="card p-10 text-center">
//                   <MapPin className="mx-auto text-brand-600" size={36} />
//                   <h3 className="mt-3 text-xl font-bold">No doctors found</h3>
//                   <p className="mt-2 text-slate-600">Try another city, remove a filter or change your location.</p>
//                   <div className="mt-5 flex flex-wrap justify-center gap-3">
//                     <button onClick={resetAll} className="btn-outline">Reset filters</button>
//                     <button onClick={openPopup} className="btn-primary">Change location</button>
//                   </div>
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//       </section>
//     </>
//   );
// }



