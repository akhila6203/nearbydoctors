
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import { Link } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { specialities } from "../data/specialities";
import SpecialityCard from "./SpecialityCard";

function ArrowButton({ direction, onClick }) {
  const Icon =
    direction === "left" ? ChevronLeft : ChevronRight;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={
        direction === "left"
          ? "Previous speciality"
          : "Next speciality"
      }
      className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-md transition-all duration-200 hover:border-brand-500 hover:bg-brand-50 hover:text-brand-700 sm:h-11 sm:w-11"
    >
      <Icon size={22} />
    </button>
  );
}

export default function SpecialityStrip() {
  const total = specialities.length;
  const shouldScroll = total > 8;

  const trackRef = useRef(null);
  const viewportRef = useRef(null);
  const timerRef = useRef(null);
  const pausedRef = useRef(false);
  const indexRef = useRef(total);

  const [index, setIndex] = useState(total);
const [isReady, setIsReady] = useState(false);

  const [visible, setVisible] = useState(2);
  const [itemWidth, setItemWidth] = useState(0);
  const [gap, setGap] = useState(16);
  const [transition, setTransition] = useState(true);

  // Three copies make the infinite loop seamless.
  const loopItems = shouldScroll
    ? [...specialities, ...specialities, ...specialities]
    : [];

  // Keep current index updated.
  useEffect(() => {
    indexRef.current = index;
  }, [index]);

 

  // Responsive visible cards.
  useEffect(() => {
    const updateVisible = () => {
      if (window.innerWidth >= 1024) {
        setVisible(8);
      } else if (window.innerWidth >= 640) {
        setVisible(5);
      } else {
        setVisible(2);
      }
    };

    updateVisible();

    window.addEventListener("resize", updateVisible);

    return () => {
      window.removeEventListener("resize", updateVisible);
    };
  }, []);

  const calculateDimensions = useCallback(() => {
  const viewport = viewportRef.current;
  const track = trackRef.current;

  if (!viewport || !track) return;

  const width = viewport.clientWidth;
  const styles = window.getComputedStyle(track);
  const currentGap = parseFloat(styles.columnGap) || 0;

  const cardWidth =
    (width - currentGap * (visible - 1)) / visible;

  setGap(currentGap);
  setItemWidth(cardWidth);
  setIsReady(true);
}, [visible]);

  useEffect(() => {
    calculateDimensions();

    const observer = new ResizeObserver(calculateDimensions);

    if (viewportRef.current) {
      observer.observe(viewportRef.current);
    }

    window.addEventListener("resize", calculateDimensions);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", calculateDimensions);
    };
  }, [calculateDimensions]);

  // Move one speciality at a time.
  const move = useCallback((direction) => {
    setTransition(true);
    setIndex((prev) => prev + direction);
  }, []);

  // Automatic scrolling.
  useEffect(() => {
    if (!shouldScroll) return;

    timerRef.current = window.setInterval(() => {
      if (!pausedRef.current) {
        move(1);
      }
    }, 2500);

    return () => {
      window.clearInterval(timerRef.current);
    };
  }, [shouldScroll, move]);

  // Invisible reset after reaching duplicate items.
  const handleTransitionEnd = (event) => {
    if (event.target !== event.currentTarget) return;

    if (indexRef.current >= total * 2) {
      setTransition(false);
      setIndex((prev) => prev - total);
    } else if (indexRef.current < total) {
      setTransition(false);
      setIndex((prev) => prev + total);
    }
  };

  // Restore transition after reset.
  useEffect(() => {
    if (!transition) {
      const frame = requestAnimationFrame(() => {
        setTransition(true);
      });

      return () => cancelAnimationFrame(frame);
    }
  }, [transition]);

  const pauseSlider = () => {
    pausedRef.current = true;
  };

  const resumeSlider = () => {
    pausedRef.current = false;
  };

  return (
    <section
      className="border-b border-slate-100 bg-white py-8 sm:py-10"
      aria-label="Browse medical specialities"
    >
      <div className="container-x">

        {/* Heading */}
        <div className="mb-7 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-600">
            Explore healthcare
          </p>

          <h2 className="mt-2 text-2xl font-extrabold text-navy sm:text-3xl">
            Browse by Specialities
          </h2>

          <p className="mx-auto mt-2 max-w-lg text-sm text-slate-500">
            Find the right specialist for your healthcare needs.
          </p>
        </div>

        {/* 1 to 8 specialities: centered, no slider */}
        {!shouldScroll ? (
          <div className="flex flex-wrap items-start justify-center gap-x-4 gap-y-6 sm:gap-x-6 lg:gap-x-8">
            {specialities.map((item) => (
              <div
                key={item.slug}
                className="min-w-0 shrink-0 w-[calc((100%-16px)/2)] sm:w-[calc((100%-96px)/5)] lg:w-[calc((100%-224px)/8)]"
              >
                <SpecialityCard
                  item={item}
                  className="w-full"
                />
              </div>
            ))}
          </div>
        ) : (
          /* More than 8: one-by-one infinite slider */
          <div className="flex items-center gap-2 sm:gap-4">

            <ArrowButton
              direction="left"
              onClick={() => move(-1)}
            />

            <div
              ref={viewportRef}
               className={`min-w-0 flex-1 overflow-hidden ${
                  isReady ? "opacity-100" : "opacity-0"
                }`}
              onMouseEnter={pauseSlider}
              onMouseLeave={resumeSlider}
              onFocusCapture={pauseSlider}
              onBlurCapture={resumeSlider}
              onTouchStart={pauseSlider}
              onTouchEnd={resumeSlider}
            >
              <div
                ref={trackRef}
                onTransitionEnd={handleTransitionEnd}
                className="flex w-max items-start gap-4 pb-5 pt-2 sm:gap-6 lg:gap-8"
                style={{
                  transform: `translate3d(-${
                    index * (itemWidth + gap)
                  }px, 0, 0)`,
                  transition: transition
                    ? "transform 500ms ease-in-out"
                    : "none",
                }}
              >
                {loopItems.map((item, i) => (
                  <div
                    key={`${item.slug}-${i}`}
                    className="shrink-0"
                    style={{
                      width: `${itemWidth}px`,
                    }}
                  >
                    <SpecialityCard
                      item={item}
                      className="w-full"
                    />
                  </div>
                ))}
              </div>
            </div>

            <ArrowButton
              direction="right"
              onClick={() => move(1)}
            />

          </div>
        )}

        {/* View all */}
        <div className="mt-5 text-center">
          <Link
            to="/specialities"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 transition hover:text-brand-900"
          >
            View all specialities
            <span aria-hidden="true">→</span>
          </Link>
        </div>

      </div>
    </section>
  );
}





// import { useCallback, useEffect, useRef, useState } from "react";
// import { Link } from "react-router-dom";
// import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
// import { specialities } from "../data/specialities";
// import SpecialityCard from "./SpecialityCard";

// function ArrowButton({ direction, onClick, disabled }) {
//   const Icon = direction === "left" ? ChevronLeft : ChevronRight;

//   return (
//     <button
//       type="button"
//       onClick={onClick}
//       disabled={disabled}
//       aria-label={
//         direction === "left"
//           ? "Previous specialities"
//           : "Next specialities"
//       }
//       className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition-all duration-200 hover:border-brand-500 hover:bg-brand-50 hover:text-brand-700 disabled:cursor-not-allowed disabled:opacity-30 sm:h-10 sm:w-10"
//     >
//       <Icon size={21} />
//     </button>
//   );
// }

// export default function SpecialityStrip() {
//   const trackRef = useRef(null);

//   const [edge, setEdge] = useState({
//     left: false,
//     right: true,
//   });

//   const updateEdges = useCallback(() => {
//     const el = trackRef.current;
//     if (!el) return;

//     const maxScroll = el.scrollWidth - el.clientWidth;

//     setEdge({
//       left: el.scrollLeft > 4,
//       right: el.scrollLeft < maxScroll - 4,
//     });
//   }, []);

//   useEffect(() => {
//     const el = trackRef.current;
//     if (!el) return;

//     updateEdges();

//     const resizeObserver = new ResizeObserver(updateEdges);
//     resizeObserver.observe(el);

//     window.addEventListener("resize", updateEdges);

//     return () => {
//       resizeObserver.disconnect();
//       window.removeEventListener("resize", updateEdges);
//     };
//   }, [updateEdges]);

//   const scrollSlider = (direction) => {
//     const el = trackRef.current;
//     if (!el) return;

//     const maxScroll = el.scrollWidth - el.clientWidth;

//     const nextPosition =
//       direction === 1
//         ? Math.min(el.scrollLeft + el.clientWidth * 0.75, maxScroll)
//         : Math.max(el.scrollLeft - el.clientWidth * 0.75, 0);

//     el.scrollTo({
//       left: nextPosition,
//       behavior: "smooth",
//     });
//   };

//   return (
//     <section
//       className="border-b border-slate-100 bg-white py-8 sm:py-10"
//       aria-label="Browse medical specialities"
//     >
//       <div className="container-x">

//         {/* Centered heading */}
//         <div className="mb-7 text-center">
//           <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-600">
//             Explore healthcare
//           </p>

//           <h2 className="mt-2 text-2xl font-extrabold text-navy sm:text-3xl">
//             Browse by Specialities
//           </h2>

//           <p className="mx-auto mt-2 max-w-lg text-sm text-slate-500">
//             Find the right specialist for your healthcare needs.
//           </p>
//         </div>

//         {/* Slider with arrows */}
//         <div className="flex items-center gap-2 sm:gap-4">

//           <ArrowButton
//             direction="left"
//             disabled={!edge.left}
//             onClick={() => scrollSlider(-1)}
//           />

//           <div
//             ref={trackRef}
//             onScroll={updateEdges}
//             className="flex min-w-0 flex-1 snap-x snap-mandatory items-start gap-4 overflow-x-auto scroll-smooth px-2 pb-5 pt-2 sm:gap-6 sm:px-3 lg:gap-8 lg:px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
//           >
//             {specialities.map((item) => (
//               // <SpecialityCard
//               //   key={item.slug}
//               //   item={item}
//               //   className="w-[88px] shrink-0 snap-start sm:w-[112px] lg:w-[120px]"
//               // />
//               <SpecialityCard
//                 key={item.slug}
//                 item={item}
//                 className="
//                   w-[calc((100%-16px)/2)]
//                   shrink-0 snap-start
//                   sm:w-[calc((100%-96px)/5)]
//                   lg:w-[calc((100%-224px)/8)]
//                 "
//               />
//             ))}
//           </div>

//           <ArrowButton
//             direction="right"
//             disabled={!edge.right}
//             onClick={() => scrollSlider(1)}
//           />

//         </div>

//         {/* View all */}
//         <div className="mt-2 text-center">
//           <Link
//             to="/specialities"
//             className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 transition hover:text-brand-900"
//           >
//             View all specialities
//             <ArrowRight size={16} />
//           </Link>
//         </div>

//       </div>
//     </section>
//   );
// }









// import { useCallback, useEffect, useRef, useState } from "react";
// import { Link } from "react-router-dom";
// import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
// import { specialities } from "../data/specialities";

// /**
//  * Speciality image cards (horizontal carousel).
//  * Put one image per speciality here:  public/images/specialities/<slug>.jpg
//  * (slugs: general-physician, cardiology, dermatology, orthopaedics, neurology, paediatrics,
//  *  ophthalmology, gynaecology, ent, dentist, urology, pulmonology, endocrinology, gastroenterology)
//  * If an image is missing, the old illustrated icon is shown for that card automatically.
//  */
// const IMAGE_DIR = "/images/specialities";
// const IMAGE_EXT = "jpg";

// function SpecialityTile({ item }) {
//   const { slug, name, detail, icon: Icon } = item;
//   const [failed, setFailed] = useState(false);

//   return (
//     <Link
//       to={`/doctors?speciality=${slug}`}
//       title={name}
//       className="group w-[132px] shrink-0 snap-start rounded-2xl border border-slate-100 bg-white p-2 text-center shadow-card transition hover:-translate-y-1 hover:border-brand-200 hover:shadow-soft sm:w-[144px] lg:w-[152px]"
//     >
//       <span className="grid aspect-square place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-brand-50 to-white">
//         {failed ? (
//           <Icon size={56} />
//         ) : (
//           <img
//             src={`${IMAGE_DIR}/${slug}.${IMAGE_EXT}`}
//             alt={name}
//             loading="lazy"
//             onError={() => setFailed(true)}
//             className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
//           />
//         )}
//       </span>

//       <span className="mt-2 flex min-h-[2.25rem] items-center justify-center px-0.5 text-[13px] font-bold leading-tight text-navy sm:text-sm">
//         {name}
//       </span>
//       {detail && <span className="mt-0.5 block truncate text-xs text-slate-500">{detail}</span>}
//     </Link>
//   );
// }

// function ArrowButton({ direction, disabled, onClick }) {
//   const Icon = direction === "left" ? ChevronLeft : ChevronRight;

//   return (
//     <button
//       type="button"
//       onClick={onClick}
//       disabled={disabled}
//       aria-label={direction === "left" ? "Previous specialities" : "Next specialities"}
//       className="hidden h-10 w-10 shrink-0 place-items-center rounded-full border border-slate-200 bg-white text-navy shadow-sm transition hover:border-brand-500 hover:text-brand-700 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:text-navy md:grid"
//     >
//       <Icon size={20} />
//     </button>
//   );
// }

// export default function SpecialityStrip() {
//   const trackRef = useRef(null);
//   const [edge, setEdge] = useState({ left: false, right: true });

//   const update = useCallback(() => {
//     const el = trackRef.current;
//     if (!el) return;
//     setEdge({
//       left: el.scrollLeft > 4,
//       right: el.scrollLeft + el.clientWidth < el.scrollWidth - 4,
//     });
//   }, []);

//   useEffect(() => {
//     update();
//     window.addEventListener("resize", update);
//     return () => window.removeEventListener("resize", update);
//   }, [update]);

//   const scrollByPage = (direction) => {
//     const el = trackRef.current;
//     if (!el) return;
//     el.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: "smooth" });
//   };

//   return (
//     <section className="border-b border-slate-100 bg-white" aria-label="Browse by specialities">
//       <div className="container-x py-6 lg:py-8">
//         <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-6">
//           {/* title */}
//           <div className="flex items-end justify-between gap-3 lg:block lg:w-44 lg:shrink-0">
//             <div>
//               <p className="font-semibold text-slate-500">Explore</p>
//               <h2 className="text-2xl font-extrabold leading-tight text-navy sm:text-3xl">Specialities</h2>
//             </div>
//             <Link
//               to="/specialities"
//               className="inline-flex items-center gap-1.5 font-semibold text-brand-700 hover:text-brand-900 lg:mt-3"
//             >
//               View all <ArrowRight size={17} />
//             </Link>
//           </div>

//           {/* carousel */}
//           <div className="flex min-w-0 flex-1 items-center gap-2 lg:gap-3">
//             <ArrowButton direction="left" disabled={!edge.left} onClick={() => scrollByPage(-1)} />

//             <div
//               ref={trackRef}
//               onScroll={update}
//               className="flex min-w-0 flex-1 snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth px-0.5 pb-3 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
//             >
//               {specialities.map((item) => (
//                 <SpecialityTile key={item.slug} item={item} />
//               ))}
//             </div>

//             <ArrowButton direction="right" disabled={!edge.right} onClick={() => scrollByPage(1)} />
//           </div>
//         </div>
//       </div>
//     </section>
//   );
// }