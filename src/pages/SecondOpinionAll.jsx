import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import PageBanner from "../components/PageBanner";
import ServiceCard from "../components/ServiceCard";
import SecondOpinionPopup from "../components/SecondOpinionPopup";
import useRequireLogin from "../components/useRequireLogin";
import { medicalSpecialities, surgicalSpecialities, testSpecialities } from "../data/secondOpinion";

const TABS = [
  { id: "all", label: "All", items: [...medicalSpecialities, ...surgicalSpecialities, ...testSpecialities] },
  { id: "medical", label: "Medical", items: medicalSpecialities },
  { id: "surgical", label: "Surgical", items: surgicalSpecialities },
  { id: "tests", label: "Tests & Diagnostics", items: testSpecialities },
];

/** /second-opinion/all?group=medical|surgical|tests  -> every speciality with search + filter */
export default function SecondOpinionAll() {
  const [params, setParams] = useSearchParams();
  const requireLogin = useRequireLogin();
  const [query, setQuery] = useState("");
  const [popup, setPopup] = useState({ open: false, service: null });

  const group = TABS.some((tab) => tab.id === params.get("group")) ? params.get("group") : "all";
  const tab = TABS.find((item) => item.id === group);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return tab.items;
    return tab.items.filter((item) => `${item.name} ${item.text} ${item.covers.join(" ")}`.toLowerCase().includes(q));
  }, [tab, query]);

  const openFor = (item) =>
    requireLogin(() => setPopup({ open: true, service: item }), "Please login to get a second opinion.");

  return (
    <>
      <PageBanner
        title="All Specialities & Services"
        subtitle="Choose the speciality, surgery or test you want a second opinion on."
        crumbs={[{ label: "Second Opinion", to: "/second-opinion" }, { label: "All services" }]}
      />

      <section className="container-x py-8 lg:py-12">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {TABS.map((item) => (
              <button
                key={item.id}
                onClick={() => setParams(item.id === "all" ? {} : { group: item.id })}
                className={`rounded-full border px-4 py-2 font-semibold transition ${
                  group === item.id
                    ? "border-brand-700 bg-brand-700 text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:border-brand-500"
                }`}
              >
                {item.label} <span className="opacity-70">({item.items.length})</span>
              </button>
            ))}
          </div>

          <label className="relative block lg:w-80">
            <Search size={19} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search speciality, surgery or test"
              className="field pl-10"
            />
          </label>
        </div>

        <p className="mt-4 text-slate-600">{list.length} service(s)</p>

        {list.length ? (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {list.map((item) => (
              <ServiceCard key={item.slug} item={item} onGet={openFor} />
            ))}
          </div>
        ) : (
          <div className="card mx-auto mt-6 max-w-xl p-8 text-center">
            <h3 className="text-xl font-bold">No service found</h3>
            <p className="mt-1 text-slate-600">Try a different word, or send us your case anyway.</p>
            <button onClick={() => openFor(null)} className="btn-primary mt-4">Get a second opinion</button>
          </div>
        )}
      </section>

      <SecondOpinionPopup
        open={popup.open}
        service={popup.service}
        onClose={() => setPopup({ open: false, service: null })}
      />
    </>
  );
}
