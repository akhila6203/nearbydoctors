import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { faqs as defaultFaqs } from "../data/faqs";

import { site } from "../data/site";

export default function FaqSection({ items = defaultFaqs }) {
  // index of the open question (-1 = all closed). First one is open by default.
  const [open, setOpen] = useState(0);

  if (!items.length) return null;

  return (
    <section className="bg-brand-50/70 py-12 sm:py-14" aria-label="Frequently asked questions">
      <div className="container-x">
        {/* Heading (centered) */}
        <div className="mb-7 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-600">Got questions?</p>
          <h2 className="mt-2 text-2xl font-extrabold text-navy sm:text-3xl">Frequently asked questions</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-slate-500">
            Quick answers about finding doctors, booking appointments and quotes.
          </p>
        </div>

        <ul className="mx-auto max-w-3xl space-y-3">
          {items.map((item, index) => {
            const isOpen = open === index;

            return (
              <li
                key={item.q}
                className={`overflow-hidden rounded-2xl border bg-white transition ${
                  isOpen ? "border-brand-200 shadow-soft" : "border-slate-200"
                }`}
              >
                <h3>
                  <button
                    type="button"
                    id={`faq-button-${index}`}
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${index}`}
                    onClick={() => setOpen(isOpen ? -1 : index)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-base font-bold text-navy sm:text-lg"
                  >
                    <span>{item.q}</span>
                    <span
                      className={`grid h-8 w-8 shrink-0 place-items-center rounded-full transition ${
                        isOpen ? "bg-[#00866a] text-white" : "bg-brand-50 text-brand-700"
                      }`}
                    >
                      <ChevronDown size={18} className={`transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
                    </span>
                  </button>
                </h3>

                <div
                  id={`faq-panel-${index}`}
                  role="region"
                  aria-labelledby={`faq-button-${index}`}
                  className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${
                    isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="px-5 pb-5 leading-7 text-slate-600">{item.a}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <p className="mt-6 text-center text-sm text-slate-500">
          Still have questions?{" "}
          <a
            href={`mailto:${site.email}`}
            className="font-bold text-brand-700 transition hover:text-brand-900"
          >
            Email us →
          </a>
        </p>
        {/* <p className="mt-6 text-center text-sm text-slate-500">
          Still have questions?{" "}
          <Link to="/contact" className="font-bold text-brand-700 transition hover:text-brand-900">
            Contact us →
          </Link>
        </p> */}
      </div>
    </section>
  );
}