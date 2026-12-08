import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { MapPin, Search, SlidersHorizontal, X } from "lucide-react";
import PageBanner from "../components/PageBanner";
import DoctorCard, { specialityName } from "../components/DoctorCard";
import { getSpecialitySlug } from "../utils/speciality";
import { useLocationContext } from "../context/LocationContext";
import { specialities } from "../data/specialities";

function Group({ title, onReset, children }) {
  return (
    <div className="border-b border-slate-200 p-5 last:border-0">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold">{title}</h3>
        {onReset && <button onClick={onReset} className="text-slate-500 underline hover:text-brand-700">Reset</button>}
      </div>
      <div className="mt-3">{children}</div>
    </div>
  );
}

function Radio({ name, checked, onChange, label, count }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 rounded-lg px-1 py-1.5 hover:bg-brand-50">
      <input type="radio" name={name} checked={checked} onChange={onChange} className="h-5 w-5 accent-brand-700" />
      <span className="flex-1 text-slate-700">{label}</span>
      {count !== undefined && <span className="text-slate-400">{count}</span>}
    </label>
  );
}

const countBy = (list, key) => {
  const map = new Map();

  list.forEach((d) => {
    if (!d[key]) return;
    map.set(d[key], (map.get(d[key]) || 0) + 1);
  });

  return [...map.entries()].sort((a, b) =>
    a[0].localeCompare(b[0])
  );
};

export default function Doctors() {
  // const { doctors, doctorsLoading, location, openPopup } = useLocationContext();
  const {
  doctors,
  doctorsLoading,
  location,
  openPopup,
  error
} = useLocationContext();
  const [params, setParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);

  const q = params.get("q") || "";
  const speciality = params.get("speciality") || "";
  const gender = params.get("gender") || "";
  const maxDistance = Number(params.get("distance") || 50);
  const area = params.get("area") || "";
  const language = params.get("language") || "";
  const sort = params.get("sort") || "distance";

  // City: by default the city of the doctor nearest to the selected header location. "all" = every city.
  const nearest = doctors[0];
  const defaultCity = nearest && nearest.distance <= 60 ? nearest.city : "";
  const cityParam = params.get("city");
  const city = cityParam === "all" ? "" : cityParam ?? defaultCity;

  const setMany = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => { if (v === "" || v == null) next.delete(k); else next.set(k, v); });
    setParams(next, { replace: true });
  };
  const set = (key, value) => setMany({ [key]: value });
  const chooseCity = (value) => setMany({ city: value || "all", area: "" });
 const resetAll = () =>
  setParams({ city: "all" }, { replace: true });

  const cities = useMemo(() => countBy(doctors, "city"), [doctors]);
  const cityDoctors = useMemo(() => (city ? doctors.filter((d) => d.city === city) : doctors), [doctors, city]);
  const areas = useMemo(() => countBy(cityDoctors, "area"), [cityDoctors]);

  const languages = useMemo(() => {
  const counts = new Map();

  cityDoctors.forEach((doctor) => {
    (doctor.languages || []).forEach((lang) => {
      counts.set(lang, (counts.get(lang) || 0) + 1);
    });
  });

  return [...counts.entries()].sort((a, b) =>
    a[0].localeCompare(b[0])
  );
}, [cityDoctors]);


  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();

    const list = cityDoctors.filter((d) => {
      const matchesArea = !area || d.area === area;

      // doctors without map coordinates (distance unknown) are not hidden by the distance filter
      const matchesDistance =
        typeof d.distance !== "number" || d.distance <= maxDistance;

      // speciality: exact for registered doctors, keyword detection for Google listings
      const matchesSpeciality = !speciality || getSpecialitySlug(d) === speciality;

      // gender / language are only known for registered doctors
      const matchesGender = !gender || d.gender === gender;
      const matchesLanguage = !language || (d.languages || []).includes(language);

      const searchableText = [
        d.name,
        d.clinic,
        d.area,
        d.city,
        d.address,
        specialityName(getSpecialitySlug(d)),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = !term || searchableText.includes(term);

      return (
        matchesArea &&
        matchesDistance &&
        matchesSpeciality &&
        matchesGender &&
        matchesLanguage &&
        matchesSearch
      );
    });

    const sorters = {
      distance: (a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity),
      rating: (a, b) => (b.rating ?? 0) - (a.rating ?? 0),
    };

    return [...list].sort(sorters[sort] || sorters.distance);
  }, [cityDoctors, q, area, maxDistance, speciality, gender, language, sort]);

  // number of doctors for each speciality (inside the selected city)
  const specialityCounts = useMemo(() => {
    const counts = {};
    cityDoctors.forEach((d) => {
      const slug = getSpecialitySlug(d);
      counts[slug] = (counts[slug] || 0) + 1;
    });
    return counts;
  }, [cityDoctors]);

  const chips = [
    city && { label: `City: ${city}`, clear: () => chooseCity("") },
    area && { label: `Location: ${area}`, clear: () => set("area", "") },
    speciality && { label: `Speciality: ${specialityName(speciality)}`, clear: () => set("speciality", "") },
    gender && { label: `Gender: ${gender}`, clear: () => set("gender", "") },
    maxDistance < 50 && {
  label: `Within ${maxDistance} km`,
  clear: () => set("distance", "50")
},
    language && {
      label: `Language: ${language}`,
      clear: () => set("language", "")
    },
    q && { label: `Search: ${q}`, clear: () => set("q", "") }
  ].filter(Boolean);

  const filtersPanel = (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-200 p-5">
        <p>Showing <span className="font-bold text-brand-700">{filtered.length}</span> of {doctors.length} doctors</p>
        <button onClick={resetAll} className="font-semibold text-brand-700 underline">Reset All</button>
      </div>
      <div className="relative border-b border-slate-200 bg-slate-50">
        <Search size={20} className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input value={q} onChange={(e) => set("q", e.target.value)} placeholder="Search doctor or clinic" className="w-full bg-transparent py-4 pl-14 pr-4 outline-none" aria-label="Search doctor" />
      </div>


<Group
  title="Distance"
  onReset={() => set("distance", "50")}
>
  <div className="space-y-2">
    {[5, 10, 25, 50].map((km) => (
      <Radio
        key={km}
        name="distance"
        checked={maxDistance === km}
        onChange={() => set("distance", String(km))}
        label={`Within ${km} km`}
      />
    ))}
  </div>
</Group>

      <Group title="City" onReset={() => chooseCity("")}>
       <div className="max-h-52 overflow-y-auto scrollbar-hide pr-1">
          <Radio name="city" checked={!city} onChange={() => chooseCity("")} label="All cities" count={doctors.length} />
          {cities.map(([name, count]) => <Radio key={name} name="city" checked={city === name} onChange={() => chooseCity(name)} label={name} count={count} />)}
        </div>
      </Group>

      <Group title="Location" onReset={() => set("area", "")}>
        <div className="max-h-56 overflow-y-auto scrollbar-hide pr-1">
          <Radio name="area" checked={!area} onChange={() => set("area", "")} label={city ? `All of ${city}` : "All locations"} count={cityDoctors.length} />
          {areas.map(([name, count]) => <Radio key={name} name="area" checked={area === name} onChange={() => set("area", name)} label={name} count={count} />)}
        </div>
        <button onClick={openPopup} className="mt-3 inline-flex items-center gap-1 font-semibold text-brand-700 hover:underline"><MapPin size={17} /> Sorted near {location.label}</button>
      </Group>

      <Group title="Speciality" onReset={() => set("speciality", "")}>
        <div className="max-h-64 overflow-y-auto scrollbar-hide pr-1">
          <Radio name="speciality" checked={!speciality} onChange={() => set("speciality", "")} label="All specialities" />
          {specialities.map((s) => <Radio key={s.slug} name="speciality" checked={speciality === s.slug} onChange={() => set("speciality", s.slug)} label={s.name} count={specialityCounts[s.slug] || 0} />)}
        </div>
      </Group>

      <Group title="Gender" onReset={() => set("gender", "")}>
        <div className="flex flex-wrap gap-x-6">
          <Radio name="gender" checked={!gender} onChange={() => set("gender", "")} label="All" />
          <Radio name="gender" checked={gender === "Female"} onChange={() => set("gender", "Female")} label="Female" />
          <Radio name="gender" checked={gender === "Male"} onChange={() => set("gender", "Male")} label="Male" />
        </div>
      </Group>
      

      <Group title="Languages" onReset={() => set("language", "")}>
        <div className="max-h-56 overflow-y-auto scrollbar-hide pr-1">
          <Radio
            name="language"
            checked={!language}
            onChange={() => set("language", "")}
            label="All languages"
          />

          {languages.map(([name, count]) => (
            <Radio
              key={name}
              name="language"
              checked={language === name}
              onChange={() => set("language", name)}
              label={name}
              count={count}
            />
          ))}
        </div>
      </Group>

    </div>
  );

  return (
    <>
      <PageBanner title="Find a Doctor" subtitle="Doctors near your selected location. Filter by city, location, speciality and gender." crumbs={[{ label: "Doctors" }]} />
      <section className="container-x py-3 sm:py-5 lg:py-10">
        <div className="grid gap-3 sm:gap-4 lg:grid-cols-[320px_1fr] lg:gap-6 xl:grid-cols-[340px_1fr]">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <button onClick={() => setShowFilters((v) => !v)} className="btn-outline mb-4 w-full lg:hidden"><SlidersHorizontal size={19} /> {showFilters ? "Hide filters" : "Show filters"}</button>
            <div className={`${showFilters ? "block" : "hidden"} lg:block`}>{filtersPanel}</div>
          </aside>

          <div className="min-w-0">
            <div className="card flex flex-wrap items-center gap-2 p-4">
              <span className="font-semibold text-navy">Filtering by:</span>
              {chips.length === 0 && <span className="text-slate-500">All doctors</span>}
              {chips.map((c) => (
                <span key={c.label} className="inline-flex items-center gap-2 rounded-lg bg-brand-700 px-3 py-1.5 font-medium text-white">
                  {c.label}
                  <button onClick={c.clear} aria-label={`Remove ${c.label}`}><X size={18} /></button>
                </span>
              ))}
            </div>
            {error && (
              <div className="mt-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            )}

            <div className="mt-2 flex w-full flex-nowrap items-center justify-between gap-2 sm:mt-3">
              <p className="shrink-0 text-sm text-slate-600 sm:text-base">
                {filtered.length} doctors found
              </p>

              <label className="flex min-w-0 items-center gap-1.5 text-sm text-slate-600 sm:gap-2 sm:text-base">
                <span className="shrink-0">Sort by</span>
                <select
                  value={sort}
                  onChange={(e) => set("sort", e.target.value)}
                  className="field min-w-0 w-[125px] px-2 py-2 text-sm sm:w-auto sm:px-3 sm:text-base"
                >
                  {/* <option value="distance">Nearest</option>
                  <option value="experience">Experience</option>
                  <option value="rating">Rating</option>
                  <option value="fee">Fee: low to high</option> */}
                  <option value="distance">Nearest</option>
<option value="rating">Rating</option>
                </select>
              </label>
            </div>

            {/* <div className="mt-4 grid gap-4"> */}
            <div className="mt-2 grid gap-2 sm:mt-4 sm:gap-4">
              {doctorsLoading ? (
                <div className="card p-10 text-center">Loading doctors...</div>
              ) : filtered.length ? (
                filtered.map((d) => <DoctorCard key={d.id} doctor={d} layout="list" />)
              ) : (
                <div className="card p-10 text-center">
                  <MapPin className="mx-auto text-brand-600" size={36} />
                  <h3 className="mt-3 text-xl font-bold">No doctors found</h3>
                  <p className="mt-2 text-slate-600">Try another city, remove a filter or change your location.</p>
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


// const filtered = useMemo(() => {
//   const term = q.trim().toLowerCase();

//   const list = cityDoctors.filter((d) => {
//     const matchesArea = !area || d.area === area;

//     const matchesDistance =
//       typeof d.distance === "number" &&
//       d.distance <= maxDistance;

//     const searchableText = [
//       d.name,
//       d.clinic,
//       d.area,
//       d.city,
//       d.address
//     ]
//       .filter(Boolean)
//       .join(" ")
//       .toLowerCase();

//     const matchesSearch =
//       !term || searchableText.includes(term);

//     return (
//       matchesArea &&
//       matchesDistance &&
//       matchesSearch
//     );
//   });

//   return [...list].sort(
//     (a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity)
//   );
// }, [cityDoctors, q, area, maxDistance]);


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
//           {specialities.map((s) => <Radio key={s.slug} name="speciality" checked={speciality === s.slug} onChange={() => set("speciality", s.slug)} label={s.name} />)}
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













// import { useMemo, useState } from "react";
// import { useSearchParams } from "react-router-dom";
// import { MapPin, Search, SlidersHorizontal, X } from "lucide-react";
// import PageBanner from "../components/PageBanner";
// import DoctorCard, { specialityName } from "../components/DoctorCard";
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
//   list.forEach((d) => map.set(d[key], (map.get(d[key]) || 0) + 1));
//   return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]));
// };

// export default function Doctors() {
//   const { doctors, doctorsLoading, location, openPopup } = useLocationContext();
//   const [params, setParams] = useSearchParams();
//   const [showFilters, setShowFilters] = useState(false);

//   const q = params.get("q") || "";
//   const speciality = params.get("speciality") || "";
//   const gender = params.get("gender") || "";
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
//     const list = cityDoctors.filter((d) =>
//   (!area || d.area === area) &&
//   (!speciality || d.speciality === speciality) &&
//   (!gender || d.gender === gender) &&
//   (!language || (d.languages || []).includes(language)) &&
//   (!term || `${d.name} ${d.clinic} ${d.area} ${d.city} ${specialityName(d.speciality)} ${(d.languages || []).join(" ")}`.toLowerCase().includes(term))
// );
//     const sorters = {
//       distance: (a, b) =>
//       (a.distance ?? Infinity) - (b.distance ?? Infinity),
//       experience: (a, b) => b.experience - a.experience,
//       rating: (a, b) => b.rating - a.rating,
//       fee: (a, b) => a.fee - b.fee
//     };
//     return [...list].sort(sorters[sort] || sorters.distance);
//   }, [cityDoctors, q, area, speciality, gender, language, sort]);

//   const chips = [
//     city && { label: `City: ${city}`, clear: () => chooseCity("") },
//     area && { label: `Location: ${area}`, clear: () => set("area", "") },
//     speciality && { label: `Speciality: ${specialityName(speciality)}`, clear: () => set("speciality", "") },
//     gender && { label: `Gender: ${gender}`, clear: () => set("gender", "") },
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
//           {specialities.map((s) => <Radio key={s.slug} name="speciality" checked={speciality === s.slug} onChange={() => set("speciality", s.slug)} label={s.name} />)}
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
//                   <option value="distance">Nearest</option>
//                   <option value="experience">Experience</option>
//                   <option value="rating">Rating</option>
//                   <option value="fee">Fee: low to high</option>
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
