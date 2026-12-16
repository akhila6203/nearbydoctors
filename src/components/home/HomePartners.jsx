import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { partners } from "../../data/partners";

// Auto scroll speed in pixels per second (bigger = faster). Set 0 to turn auto scroll off.
const SPEED = 60;

// Logos are picked up automatically from  src/assets/partners/<id>.png|jpg|jpeg|webp|svg|avif
const logoModules = import.meta.glob("../../assets/partners/*.{png,jpg,jpeg,webp,svg,avif}", { eager: true });

const logoFor = (id) => {
  const key = Object.keys(logoModules).find((path) => {
    const file = path.split("/").pop() || "";
    return file.replace(/\.[^.]+$/, "") === id;
  });
  return key ? logoModules[key].default : null;
};

const initials = (name) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

// Cards visible at once: mobile 2, tablet 3, windows 4
const getCardsPerView = () => {
  if (typeof window === "undefined") return 4;
  if (window.matchMedia("(min-width: 1024px)").matches) return 4;
  if (window.matchMedia("(min-width: 640px)").matches) return 3;
  return 2;
};

function useCardsPerView() {
  const [perView, setPerView] = useState(getCardsPerView);

  useEffect(() => {
    const update = () => setPerView(getCardsPerView());
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return perView;
}

function PartnerCard({ partner }) {
  const logo = logoFor(partner.id);

  return (
    <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-3 py-5 text-center transition hover:border-brand-200 hover:shadow-soft sm:px-4 sm:py-6">
      <div className="grid h-14 w-full place-items-center sm:h-16 lg:h-20">
        {logo ? (
          <img src={logo} alt={partner.name} loading="lazy" draggable="false" className="max-h-full max-w-[70%] object-contain" />
        ) : (
          <span className="grid h-14 w-14 place-items-center rounded-full bg-brand-50 text-lg font-extrabold text-brand-700 ring-1 ring-brand-100 sm:h-16 sm:w-16 sm:text-xl lg:h-[72px] lg:w-[72px]">
            {initials(partner.name)}
          </span>
        )}
      </div>
      <h3 className="mt-3 text-[15px] font-bold leading-5 text-navy sm:text-base lg:text-lg">{partner.name}</h3>
      <p className="mt-1 text-xs text-slate-500 sm:text-sm">{partner.type}</p>
    </div>
  );
}

function ArrowButton({ direction, onClick, className = "" }) {
  const Icon = direction === "left" ? ChevronLeft : ChevronRight;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={direction === "left" ? "Previous partners" : "Next partners"}
      className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border border-slate-200 bg-white text-navy shadow-md transition hover:border-brand-500 hover:text-brand-700 sm:h-11 sm:w-11 ${className}`}
    >
      <Icon size={22} />
    </button>
  );
}

export default function HomePartners() {
  const items = partners;
  const n = items.length;
  const perView = useCardsPerView();

  // slider only when there are more partners than visible cards
  const slider = n > perView;

  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const progressRef = useRef(0); // 0..1 = how far one full set of partners has moved
  const stepRef = useRef(0); // pixels still to move after an arrow click
  const pausedRef = useRef(false);

  // continuous loop: moves the track every frame, wraps around with no jump
  useEffect(() => {
    if (!slider) return undefined;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf;
    let last = performance.now();

    const frame = (now) => {
      const dt = Math.min(now - last, 100) / 1000;
      last = now;

      const viewport = viewportRef.current;
      const track = trackRef.current;

      if (viewport && track) {
        const cardW = viewport.clientWidth / perView;
        const setW = cardW * n; // width of one full set of partners

        if (setW > 0) {
          let delta = 0;

          if (!pausedRef.current && !reduced) delta += SPEED * dt;

          if (stepRef.current !== 0) {
            const part = stepRef.current * Math.min(1, dt * 8);
            delta += part;
            stepRef.current -= part;
            if (Math.abs(stepRef.current) < 0.5) {
              delta += stepRef.current;
              stepRef.current = 0;
            }
          }

          progressRef.current = (((progressRef.current + delta / setW) % 1) + 1) % 1;
          track.style.transform = `translate3d(${-progressRef.current * setW}px,0,0)`;
        }
      }

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [slider, perView, n]);

  // arrow click = move exactly one card (smooth)
  const step = (direction) => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    stepRef.current += direction * (viewport.clientWidth / perView);
  };

  if (!n) return null;

  // repeat the list so the track is always longer than the visible area
  const reps = slider ? Math.ceil(perView / n) + 1 : 1;
  const slides = [];
  for (let r = 0; r < reps; r += 1) {
    items.forEach((partner) => slides.push({ partner, key: `${partner.id}-${r}` }));
  }

  return (
    <section className="bg-white py-12 sm:py-14 lg:py-16" aria-label="Our trusted partners">
      <div className="container-x">
        {/* Heading (centered, same style as the other sections) */}
        <div className="mb-8 text-center sm:mb-10">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-600">Together we care</p>
          <h2 className="mt-2 text-2xl font-extrabold text-navy sm:text-3xl">Our Trusted Partners</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-500 sm:text-base">
            We work with hospitals, labs, pharmacies and care providers you can rely on.
          </p>
        </div>

        {/* Slider */}
        <div
          className="relative px-1"
          onMouseEnter={() => {
            pausedRef.current = true;
          }}
          onMouseLeave={() => {
            pausedRef.current = false;
          }}
        >
          <div ref={viewportRef} className="overflow-hidden">
            <div ref={trackRef} className={`flex items-stretch will-change-transform ${slider ? "" : "justify-center"}`}>
              {slides.map(({ partner, key }) => (
                <div
                  key={key}
                  className="px-1.5 py-2 sm:px-2.5"
                  style={{ flex: `0 0 ${100 / perView}%`, maxWidth: slider ? undefined : `${100 / perView}%` }}
                >
                  <PartnerCard partner={partner} />
                </div>
              ))}
            </div>
          </div>

          {/* Previous and Next arrows */}
          {slider && (
            <>
              <ArrowButton direction="left" onClick={() => step(-1)} className="absolute -left-3 top-1/2 z-10 -translate-y-1/2 sm:-left-5" />
              <ArrowButton direction="right" onClick={() => step(1)} className="absolute -right-3 top-1/2 z-10 -translate-y-1/2 sm:-right-5" />
            </>
          )}
        </div>

        {/* become a partner */}
        <div className="mt-6 text-center sm:mt-8">
          <Link
            to="/contact"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 transition hover:text-brand-900 sm:text-base"
          >
            Want to become a partner? Contact us <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}