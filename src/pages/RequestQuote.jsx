import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ChevronDown, Info, LockKeyhole } from "lucide-react";
import PageBanner from "../components/PageBanner";
import QuoteInfo from "../components/quote/QuoteInfo";
import { QuoteForm } from "../components/quote/QuoteWizard";
import { useAuth } from "../context/AuthContext";

/**
 * REQUEST A QUOTE PAGE
 * Left (35%) : what to fill, what is required, which documents to keep ready (QuoteInfo). Scrolls with the page.
 * Right (65%): the step by step form (QuoteForm). Sticky on desktop.
 * Below: saved drafts + tracking of sent requests
 */
export default function RequestQuote() {
  const { user, openAuth } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [formKey, setFormKey] = useState(0);

  // /request-quote?doctor=1,2&treatment=MRI&draft=DRAFT-123
  const options = useMemo(
    () => ({
      doctorIds: (params.get("doctor") || "").split(",").filter(Boolean),
      treatment: params.get("treatment") || "",
      draftId: params.get("draft") || "",
    }),
    [params]
  );

  const startNew = () => {
    setFormKey((value) => value + 1);
    navigate("/request-quote", { replace: true });
  };

  return (
    <>
      <PageBanner
        title="Request a Quote"
        subtitle="Choose one or many doctors, share what you need, and compare their quotes in one place."
        crumbs={[{ label: "Request a Quote" }]}
      />

      <section className="container-x py-8 lg:py-12">
        {/* phones and tablets: short note on top, tap to read everything */}
        <details className="group mb-5 rounded-2xl border border-brand-200 bg-brand-50/60 lg:hidden">
          <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 font-bold text-brand-800 [&::-webkit-details-marker]:hidden">
            <Info size={18} /> What do I need to fill and keep ready?
            <ChevronDown size={18} className="ml-auto transition group-open:rotate-180" />
          </summary>
          <div className="px-3 pb-4"><QuoteInfo /></div>
        </details>

        {/* <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-start xl:gap-10"> */}
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:items-start xl:gap-10">
          {/* LEFT (35%): content, scrolls with the page */}
          <aside className="hidden lg:block" aria-label="Before you start">
            <QuoteInfo />
          </aside>

          {/* RIGHT (65%): form, sticky on desktop (stays in view while the left side scrolls) */}
          <div className="min-w-0 lg:pr-12 min-[1500px]:pr-0">
            {user && (
              <p className="mb-3 text-right text-sm font-semibold">
                <Link to="/profile?tab=drafts" className="text-brand-700 hover:underline">My drafts</Link>
                <Link to="/profile?tab=quotes" className="ml-4 text-brand-700 hover:underline">My quote requests</Link>
              </p>
            )}
            {user ? (
              <QuoteForm key={`${formKey}-${params.toString()}`} options={options} onNew={startNew} />
            ) : (
              <div className="rounded-3xl border border-slate-100 bg-white p-8 text-center shadow-card sm:p-10">
                <LockKeyhole size={40} className="mx-auto text-brand-700" />
                <h2 className="mt-3 text-2xl font-extrabold text-navy">Login to request a quote</h2>
                <p className="mx-auto mt-2 max-w-md text-slate-600">
                  Read what is needed on the left, then login to fill the form. Your progress is saved as a draft automatically.
                </p>
                <button onClick={() => openAuth({ tab: "login", role: "patient", notice: "Please login to request a quote." })} className="btn-primary mt-5">
                  Login / Sign up
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

    </>
  );
}
