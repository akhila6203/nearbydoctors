
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";
import { testimonials as defaultItems } from "../data/testimonials";

const DURATION = 500;
const AUTOPLAY_MS = 5000;

// Responsive cards per view
const getCardsPerView = () => {
  if (typeof window === "undefined") return 3;

  if (window.matchMedia("(min-width: 1024px)").matches) {
    return 3; // Desktop
  }

  if (window.matchMedia("(min-width: 768px)").matches) {
    return 2; // Tablet
  }

  return 1; // Mobile
};

function useCardsPerView() {
  const [perView, setPerView] = useState(getCardsPerView);

  useEffect(() => {
    const updateCards = () => {
      setPerView(getCardsPerView());
    };

    window.addEventListener("resize", updateCards);

    return () => {
      window.removeEventListener("resize", updateCards);
    };
  }, []);

  return perView;
}

// Testimonial Card
function TestimonialCard({ item }) {
  const rating = item.rating ?? 5;

  return (
    <figure className="relative flex h-full flex-col rounded-2xl border border-slate-100 bg-white p-5 shadow-card sm:p-6">
      <Quote
        className="absolute right-5 top-5 text-brand-100"
        size={36}
      />

      <div
        className="flex gap-0.5"
        aria-label={`${rating} out of 5 stars`}
      >
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            size={17}
            fill={i < rating ? "currentColor" : "none"}
            className={
              i < rating
                ? "text-amber-400"
                : "text-slate-300"
            }
          />
        ))}
      </div>

      <blockquote className="mt-3 line-clamp-6 flex-1 leading-7 text-slate-600">
        &ldquo;{item.text}&rdquo;
      </blockquote>

      <figcaption className="mt-5 flex items-center gap-3 border-t border-slate-100 pt-4">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-100 font-bold uppercase text-brand-800">
          {item.name?.[0]}
        </span>

        <span className="min-w-0">
          <span className="block truncate font-bold text-navy">
            {item.name}
          </span>

          <span className="block truncate text-sm text-slate-500">
            {[item.location, item.date]
              .filter(Boolean)
              .join(" · ")}
          </span>
        </span>
      </figcaption>
    </figure>
  );
}

// Arrow Button
function ArrowButton({ direction, onClick, className = "" }) {
  const Icon =
    direction === "left" ? ChevronLeft : ChevronRight;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={
        direction === "left"
          ? "Previous testimonial"
          : "Next testimonial"
      }
      className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border border-slate-200 bg-white text-navy shadow-md transition hover:border-brand-500 hover:text-brand-700 ${className}`}
    >
      <Icon size={21} />
    </button>
  );
}

// Main Testimonials Section
export default function TestimonialsSection({
  items = defaultItems,
}) {
  const n = items.length;
  const perView = useCardsPerView();

  // Enable slider only when more cards exist than visible cards.
  const slider = n > perView;

  const initialPosition = slider ? perView : 0;

  const [position, setPosition] = useState(initialPosition);
  const [animate, setAnimate] = useState(true);
  const [paused, setPaused] = useState(false);

  const positionRef = useRef(initialPosition);
  const lock = useRef(false);

  // Reset position when screen size or testimonial count changes.
  useEffect(() => {
    const initial = n > perView ? perView : 0;

    positionRef.current = initial;
    lock.current = false;

    setAnimate(false);
    setPosition(initial);

    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setAnimate(true);
      });
    });

    return () => cancelAnimationFrame(id);
  }, [perView, n]);

  // Move exactly one card.
  const move = useCallback(
    (direction) => {
      if (!slider || lock.current) return;

      lock.current = true;

      const nextPosition = positionRef.current + direction;

      positionRef.current = nextPosition;

      setAnimate(true);
      setPosition(nextPosition);
    },
    [slider]
  );

  // Seamless infinite loop after transition completes.
  const handleTransitionEnd = useCallback(
    (event) => {
      if (event.target !== event.currentTarget) return;
      if (event.propertyName !== "transform") return;
      if (!slider) return;

      let current = positionRef.current;
      let needsReset = false;

      // Forward: after the last real card, return to the first real position.
      if (current >= perView + n) {
        current -= n;
        needsReset = true;
      }

      // Backward: before the first real card, return to the last real position.
      else if (current < perView) {
        current += n;
        needsReset = true;
      }

      if (needsReset) {
        // Disable animation for invisible clone-position correction.
        setAnimate(false);

        positionRef.current = current;
        setPosition(current);

        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            setAnimate(true);
            lock.current = false;
          });
        });
      } else {
        lock.current = false;
      }
    },
    [slider, perView, n]
  );

  // Automatic slider every 5 seconds.
  useEffect(() => {
    if (!slider || !AUTOPLAY_MS || paused) {
      return undefined;
    }

    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return undefined;
    }

    const interval = setInterval(() => {
      move(1);
    }, AUTOPLAY_MS);

    return () => clearInterval(interval);
  }, [slider, paused, move]);

  if (!n) return null;

  // Clone cards on both sides for continuous looping.
  const slides = slider
    ? [
        ...items.slice(-perView),
        ...items,
        ...items.slice(0, perView),
      ]
    : items;

  // Each card takes equal width based on visible cards.
  const slideWidth = slider
    ? `${100 / slides.length}%`
    : `${100 / perView}%`;

  const trackStyle = slider
    ? {
        width: `${(slides.length / perView) * 100}%`,
        transform: `translateX(-${(position * 100) / slides.length}%)`,
        transitionDuration: `${DURATION}ms`,
      }
    : undefined;

  return (
    <section
      className="bg-white py-12 sm:py-14"
      aria-label="Patient testimonials"
    >
      <div className="container-x">

        {/* Heading */}
        <div className="mb-7 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-600">
            Testimonials
          </p>

          <h2 className="mt-2 text-2xl font-extrabold text-navy sm:text-3xl">
            What our patients say about us
          </h2>

          <p className="mx-auto mt-2 max-w-lg text-sm text-slate-500">
            Real experiences from patients who found and booked doctors near them.
          </p>
        </div>

        {/* Slider */}
        <div
          className="relative"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) {
              setPaused(false);
            }
          }}
        >
          <div className="overflow-hidden">
            <div
              onTransitionEnd={handleTransitionEnd}
              className={`flex items-stretch ${
                animate
                  ? "transition-transform ease-in-out"
                  : ""
              }`}
              style={trackStyle}
            >
              {slides.map((item, index) => (
                <div
                  key={`${item.id ?? item.name}-${index}`}
                  className="shrink-0 px-2.5 py-3"
                  style={{ width: slideWidth }}
                >
                  <TestimonialCard item={item} />
                </div>
              ))}
            </div>
          </div>

          {/* Previous and Next arrows */}
          {slider && (
            <>
              <ArrowButton
                direction="left"
                onClick={() => move(-1)}
                className="absolute -left-3 top-1/2 z-10 -translate-y-1/2 sm:-left-5"
              />

              <ArrowButton
                direction="right"
                onClick={() => move(1)}
                className="absolute -right-3 top-1/2 z-10 -translate-y-1/2 sm:-right-5"
              />
            </>
          )}
        </div>

      </div>
    </section>
  );
}










// import { useCallback, useEffect, useRef, useState } from "react";
// import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";
// import { testimonials as defaultItems } from "../data/testimonials";

// const DURATION = 500; // slide animation (ms)
// const AUTOPLAY_MS = 5000; // auto slide every 5 seconds (set 0 to turn it off)

// /** cards visible at once: 1 on phones, 2 on tablets, 3 on desktop */
// const getCardsPerView = () => {
//   if (typeof window === "undefined") return 3;
//   if (window.matchMedia("(min-width: 1024px)").matches) return 3;
//   if (window.matchMedia("(min-width: 768px)").matches) return 2;
//   return 1;
// };

// function useCardsPerView() {
//   const [count, setCount] = useState(getCardsPerView);

//   useEffect(() => {
//     const update = () => setCount(getCardsPerView());
//     window.addEventListener("resize", update);
//     return () => window.removeEventListener("resize", update);
//   }, []);

//   return count;
// }

// function TestimonialCard({ item }) {
//   const rating = item.rating ?? 5;

//   return (
//     <figure className="relative flex h-full flex-col rounded-2xl border border-slate-100 bg-white p-6 shadow-card">
//       <Quote className="absolute right-5 top-5 text-brand-100" size={40} />

//       <div className="flex gap-0.5" aria-label={`${rating} out of 5 stars`}>
//         {[...Array(5)].map((_, i) => (
//           <Star
//             key={i}
//             size={18}
//             fill={i < rating ? "currentColor" : "none"}
//             className={i < rating ? "text-amber-400" : "text-slate-300"}
//           />
//         ))}
//       </div>

//       <blockquote className="mt-3 line-clamp-6 flex-1 leading-7 text-slate-600">
//         &ldquo;{item.text}&rdquo;
//       </blockquote>

//       <figcaption className="mt-5 flex items-center gap-3 border-t border-slate-100 pt-4">
//         <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-100 font-bold uppercase text-brand-800">
//           {item.name?.[0]}
//         </span>
//         <span className="min-w-0">
//           <span className="block truncate font-bold text-navy">{item.name}</span>
//           <span className="block truncate text-sm text-slate-500">
//             {[item.location, item.date].filter(Boolean).join(" · ")}
//           </span>
//         </span>
//       </figcaption>
//     </figure>
//   );
// }

// function ArrowButton({ direction, onClick, className = "" }) {
//   const Icon = direction === "left" ? ChevronLeft : ChevronRight;

//   return (
//     <button
//       type="button"
//       onClick={onClick}
//       aria-label={direction === "left" ? "Previous testimonial" : "Next testimonial"}
//       className={`h-11 w-11 place-items-center rounded-full border border-slate-200 bg-white text-navy shadow-md transition hover:border-brand-500 hover:text-brand-700 ${className}`}
//     >
//       <Icon size={22} />
//     </button>
//   );
// }

// export default function TestimonialsSection({ items = defaultItems }) {
//   const n = items.length;
//   const perView = useCardsPerView();
//   const slider = n > perView; // 1, 2, 3 reviews on desktop: no slider

//   const [pos, setPos] = useState(perView);
//   const [animate, setAnimate] = useState(true);
//   const [paused, setPaused] = useState(false);
//   const posRef = useRef(perView);
//   const lock = useRef(false);
//   const timers = useRef([]);

//   // start again from the first review whenever the screen size or the number of reviews changes
//   useEffect(() => {
//     posRef.current = perView;
//     lock.current = false;
//     setAnimate(false);
//     setPos(perView);
//     const id = requestAnimationFrame(() => requestAnimationFrame(() => setAnimate(true)));
//     return () => cancelAnimationFrame(id);
//   }, [perView, n]);

//   useEffect(() => () => timers.current.forEach(clearTimeout), []);

 
//   // Move exactly one card and continue the sequence infinitely.
//   const move = useCallback(
//     (direction) => {
//       if (!slider || lock.current) return;

//       lock.current = true;

//       posRef.current += direction;
//       setAnimate(true);
//       setPos(posRef.current);

//       const timer = setTimeout(() => {
//         let current = posRef.current;

//         // After the last real card, silently continue from the next card.
//         if (current >= perView + n) {
//           current -= n;
//         }

//         // Reverse direction: continue from the previous card.
//         if (current < perView) {
//           current += n;
//         }

//         if (current !== posRef.current) {
//           setAnimate(false);
//           posRef.current = current;
//           setPos(current);

//           requestAnimationFrame(() => {
//             requestAnimationFrame(() => {
//               setAnimate(true);
//               lock.current = false;
//             });
//           });
//         } else {
//           lock.current = false;
//         }
//       }, DURATION + 50);

//       timers.current.push(timer);
//     },
//     [slider, perView, n]
//   );


//   // auto slide (paused while the mouse is over the cards)
//   useEffect(() => {
//     if (!slider || !AUTOPLAY_MS || paused) return undefined;
//     if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

//     const id = setInterval(() => move(1), AUTOPLAY_MS);
//     return () => clearInterval(id);
//   }, [slider, paused, move]);

//   if (!n) return null;

//   // slider: real cards + a copy of the last / first cards on both sides (for the endless loop)
//   const slides = slider ? [...items.slice(n - perView), ...items, ...items.slice(0, perView)] : items;

//   const trackStyle = slider
//     ? {
//         width: `${(slides.length / perView) * 100}%`,
//         transform: `translateX(-${(pos * 100) / slides.length}%)`,
//         transitionDuration: `${DURATION}ms`,
//       }
//     : undefined;

//   const slideWidth = slider ? `${100 / slides.length}%` : `${100 / perView}%`;

//   return (
//     <section className="bg-white py-12 sm:py-14" aria-label="Patient testimonials">
//       <div className="container-x">
//         {/* Heading (centered) */}
//         <div className="mb-7 text-center">
//           <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-600">Testimonials</p>
//           <h2 className="mt-2 text-2xl font-extrabold text-navy sm:text-3xl">What our patients say about us</h2>
//           <p className="mx-auto mt-2 max-w-lg text-sm text-slate-500">
//             Real experiences from patients who found and booked doctors near them.
//           </p>
//         </div>

//         <div
//           className="relative"
//           onMouseEnter={() => setPaused(true)}
//           onMouseLeave={() => setPaused(false)}
//           onFocus={() => setPaused(true)}
//           onBlur={() => setPaused(false)}
//         >
//           <div className="-mx-2.5 overflow-hidden">
//             <div
//               className={`flex items-stretch ${slider ? "" : "justify-center"} ${animate ? "transition-transform ease-in-out" : ""}`}
//               style={trackStyle}
//             >
//               {slides.map((item, index) => (
//                 <div
//                   key={`${item.id ?? item.name}-${index}`}
//                   className="shrink-0 px-2.5 py-3"
//                   style={{ width: slideWidth }}
//                 >
//                   <TestimonialCard item={item} />
//                 </div>
//               ))}
//             </div>
//           </div>

//           {/* arrows on the sides (tablet + desktop) */}
//           {slider && (
//             <>
//               <ArrowButton
//                 direction="left"
//                 onClick={() => move(-1)}
//                 className="absolute left-0 top-1/2 z-10 hidden -translate-x-1/2 -translate-y-1/2 md:grid"
//               />
//               <ArrowButton
//                 direction="right"
//                 onClick={() => move(1)}
//                 className="absolute right-0 top-1/2 z-10 hidden -translate-y-1/2 translate-x-1/2 md:grid"
//               />
//             </>
//           )}
//         </div>

//         {/* arrows below the cards (mobile) */}
//         {slider && (
//           <div className="mt-3 flex justify-center gap-3 md:hidden">
//             <ArrowButton direction="left" onClick={() => move(-1)} className="grid" />
//             <ArrowButton direction="right" onClick={() => move(1)} className="grid" />
//           </div>
//         )}
//       </div>
//     </section>
//   );
// }