
import { useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  X,
  Maximize2,
  Minimize2,
  PlayCircle,
  ExternalLink,
} from "lucide-react";

export default function DoctorMediaCarousel({
  title,
  subtitle,
  items = [],
}) {
  const viewportRef = useRef(null);
  const videoRef = useRef(null);

  const [index, setIndex] = useState(items.length);
  const [slideWidth, setSlideWidth] = useState(0);
  const [activeVideo, setActiveVideo] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const slides = items.length
    ? [...items, ...items, ...items]
    : [];

  useEffect(() => {
    setIndex(items.length);
  }, [items.length, title]);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const updateWidth = () => {
      const firstSlide = viewport.querySelector("[data-slide]");
      if (firstSlide) {
        setSlideWidth(firstSlide.getBoundingClientRect().width);
      }
    };

    updateWidth();

    const observer = new ResizeObserver(updateWidth);
    observer.observe(viewport);

    return () => observer.disconnect();
  }, [items.length]);

  // Close popup with Escape key
  useEffect(() => {
    if (!activeVideo) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        closeVideo();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeVideo]);

  // Reset fullscreen state when popup closes
  useEffect(() => {
    if (!activeVideo) {
      setIsFullscreen(false);
    }
  }, [activeVideo]);

  const nextSlide = () => {
    setIndex((current) =>
      current >= items.length * 2 - 1
        ? items.length
        : current + 1
    );
  };

  const previousSlide = () => {
    setIndex((current) =>
      current <= items.length
        ? items.length * 2 - 1
        : current - 1
    );
  };

  const getEmbedUrl = (url) => {
    if (!url) return null;

    try {
      const parsedUrl = new URL(url);
      const hostname = parsedUrl.hostname.replace(/^www\./, "");

      let videoId = "";

      if (hostname === "youtu.be") {
        videoId = parsedUrl.pathname.slice(1);
      } else if (
        hostname === "youtube.com" ||
        hostname === "m.youtube.com"
      ) {
        if (parsedUrl.pathname === "/watch") {
          videoId = parsedUrl.searchParams.get("v");
        } else if (parsedUrl.pathname.startsWith("/embed/")) {
          videoId = parsedUrl.pathname.split("/")[2];
        } else if (parsedUrl.pathname.startsWith("/shorts/")) {
          videoId = parsedUrl.pathname.split("/")[2];
        }
      }

      // Actual YouTube video URL
      if (videoId) {
        return `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`;
      }

      // YouTube search links do not contain a playable video ID.
      return null;
    } catch {
      return null;
    }
  };

  const openVideo = (item) => {
    setActiveVideo({
      ...item,
      embedUrl: getEmbedUrl(item.url),
    });
  };

  const closeVideo = () => {
    setActiveVideo(null);
    setIsFullscreen(false);
  };

  const toggleFullscreen = async () => {
    if (!videoRef.current) return;

    try {
      if (!document.fullscreenElement) {
        await videoRef.current.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch (error) {
      console.error("Fullscreen is not supported:", error);
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);

    return () => {
      document.removeEventListener(
        "fullscreenchange",
        handleFullscreenChange
      );
    };
  }, []);

  if (!items.length) return null;

  return (
    <>
      <section className="w-full">
        {/* Centered heading */}
        <div className="mb-5 text-center">
          <h2 className="text-xl font-extrabold text-navy sm:text-2xl">
            {title}
          </h2>

          {subtitle && (
            <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-500 sm:text-base">
              {subtitle}
            </p>
          )}
        </div>

        {/* Slider */}
        <div
          ref={viewportRef}
          className="relative w-full overflow-hidden px-1"
        >
          <div
            className="flex items-stretch transition-transform duration-500 ease-in-out"
            style={{
              transform: `translate3d(-${index * slideWidth}px, 0, 0)`,
            }}
          >
            {slides.map((item, slideIndex) => (
              <div
                data-slide
                key={`${item.id}-${slideIndex}`}
                className="box-border w-full shrink-0 px-2 sm:w-1/2 min-[1080px]:w-1/3 min-[1400px]:w-1/4"
              >
                <article className="flex h-full flex-col overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm transition hover:shadow-md">
                  <button
                    type="button"
                    onClick={() => openVideo(item)}
                    className="group relative grid aspect-video w-full shrink-0 place-items-center bg-gradient-to-br from-brand-100 via-brand-50 to-slate-100"
                    aria-label={`Play ${item.title}`}
                  >
                    <div className="absolute inset-0 bg-navy/5 transition group-hover:bg-navy/15" />

                    <PlayCircle
                      size={50}
                      className="relative text-brand-700 transition group-hover:scale-110"
                    />

                    <span className="absolute bottom-3 left-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-brand-800">
                      {item.type || "Watch"}
                    </span>
                  </button>

                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="line-clamp-2 font-bold leading-6 text-navy">
                      {item.title}
                    </h3>

                    {item.description && (
                      <p className="mt-2 line-clamp-3 flex-1 text-sm leading-6 text-slate-500">
                        {item.description}
                      </p>
                    )}

                    <button
                      type="button"
                      onClick={() => openVideo(item)}
                      className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-brand-700 hover:text-brand-900"
                    >
                      Watch Video
                      <PlayCircle size={16} />
                    </button>
                  </div>
                </article>
              </div>
            ))}
          </div>

          {/* Previous arrow */}
          <button
            type="button"
            onClick={previousSlide}
            aria-label={`Previous ${title}`}
            className="absolute left-2 top-1/2 z-10 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-slate-100 bg-white text-brand-800 shadow-md transition hover:bg-brand-700 hover:text-white sm:left-3 sm:h-10 sm:w-10"
          >
            <ChevronLeft size={22} />
          </button>

          {/* Next arrow */}
          <button
            type="button"
            onClick={nextSlide}
            aria-label={`Next ${title}`}
            className="absolute right-2 top-1/2 z-10 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-slate-100 bg-white text-brand-800 shadow-md transition hover:bg-brand-700 hover:text-white sm:right-3 sm:h-10 sm:w-10"
          >
            <ChevronRight size={22} />
          </button>
        </div>
      </section>

      {/* Video Popup */}
      {activeVideo && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-6"
          onClick={closeVideo}
        >
          <div
            ref={videoRef}
            role="dialog"
            aria-modal="true"
            aria-label={activeVideo.title}
            className={`relative flex flex-col overflow-hidden bg-white shadow-2xl ${
              isFullscreen
                ? "h-full w-full"
                : "max-h-[95vh] w-full max-w-5xl rounded-2xl"
            }`}
            onClick={(event) => event.stopPropagation()}
          >
            {/* Popup Header */}
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
              <div className="min-w-0">
                <h3 className="truncate text-sm font-bold text-navy sm:text-lg">
                  {activeVideo.title}
                </h3>
                {activeVideo.description && (
                  <p className="mt-1 truncate text-xs text-slate-500 sm:text-sm">
                    {activeVideo.description}
                  </p>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {/* Fullscreen */}
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
                  aria-label={
                    isFullscreen ? "Exit fullscreen" : "Fullscreen"
                  }
                  className="grid h-9 w-9 place-items-center rounded-full bg-slate-100 text-slate-700 transition hover:bg-brand-100 hover:text-brand-800"
                >
                  {isFullscreen ? (
                    <Minimize2 size={19} />
                  ) : (
                    <Maximize2 size={19} />
                  )}
                </button>

                {/* Close */}
                <button
                  type="button"
                  onClick={closeVideo}
                  title="Close"
                  aria-label="Close video"
                  className="grid h-9 w-9 place-items-center rounded-full bg-red-50 text-red-600 transition hover:bg-red-100"
                >
                  <X size={21} />
                </button>
              </div>
            </div>

            {/* Video */}
            <div className="relative flex-1 bg-black">
              {activeVideo.embedUrl ? (
                <iframe
                  key={activeVideo.embedUrl}
                  src={activeVideo.embedUrl}
                  title={activeVideo.title}
                  className="absolute inset-0 h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              ) : (
                <div className="flex min-h-[260px] flex-col items-center justify-center px-6 py-12 text-center text-white sm:min-h-[420px]">
                  <PlayCircle size={52} className="mb-4 text-white/70" />
                  <h4 className="text-lg font-bold">
                    Video preview is not available
                  </h4>
                  <p className="mt-2 max-w-md text-sm text-white/70">
                    This link is a YouTube search link, not a direct video
                    link. Add the actual YouTube video URL to play it here.
                  </p>
                </div>
              )}
            </div>

            
          </div>
        </div>
      )}
    </>
  );
}









// import { useEffect, useRef, useState } from "react";
// import {
//   ChevronLeft,
//   ChevronRight,
//   ExternalLink,
//   PlayCircle,
// } from "lucide-react";

// export default function DoctorMediaCarousel({
//   title,
//   subtitle,
//   items = [],
// }) {
//   const viewportRef = useRef(null);
//   const [index, setIndex] = useState(items.length);
//   const [slideWidth, setSlideWidth] = useState(0);

//   const slides = items.length
//     ? [...items, ...items, ...items]
//     : [];

//   useEffect(() => {
//     setIndex(items.length);
//   }, [items.length, title]);

//   useEffect(() => {
//     const viewport = viewportRef.current;
//     if (!viewport) return;

//     const updateWidth = () => {
//       const firstSlide = viewport.querySelector("[data-slide]");
//       if (firstSlide) {
//         setSlideWidth(firstSlide.getBoundingClientRect().width);
//       }
//     };

//     updateWidth();

//     const observer = new ResizeObserver(updateWidth);
//     observer.observe(viewport);

//     return () => observer.disconnect();
//   }, [items.length]);

//   if (!items.length) return null;

//   const nextSlide = () => {
//     setIndex((current) =>
//       current >= items.length * 2 - 1
//         ? items.length
//         : current + 1
//     );
//   };

//   const previousSlide = () => {
//     setIndex((current) =>
//       current <= items.length
//         ? items.length * 2 - 1
//         : current - 1
//     );
//   };

//   return (
//     <section className="w-full">
//       {/* Centered heading */}
//       <div className="mb-5 text-center">
//         <h2 className="text-xl font-extrabold text-navy sm:text-2xl">
//           {title}
//         </h2>

//         {subtitle && (
//           <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-500 sm:text-base">
//             {subtitle}
//           </p>
//         )}
//       </div>

//       {/* Slider */}
//       <div
//         ref={viewportRef}
//         className="relative w-full overflow-hidden px-1"
//       >
//         <div
//           className="flex items-stretch transition-transform duration-500 ease-in-out"
//           style={{
//             transform: `translate3d(-${index * slideWidth}px, 0, 0)`,
//           }}
//         >
//           {slides.map((item, slideIndex) => (
//             <div
//               data-slide
//               key={`${item.id}-${slideIndex}`}
//               className="box-border w-full shrink-0 px-2 sm:w-1/2 min-[1080px]:w-1/3 min-[1400px]:w-1/4"
//             >
//               <article className="flex h-full flex-col overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm transition hover:shadow-md">
//                 <a
//                   href={item.url}
//                   target="_blank"
//                   rel="noreferrer"
//                   className="group relative grid aspect-video w-full shrink-0 place-items-center bg-gradient-to-br from-brand-100 via-brand-50 to-slate-100"
//                   aria-label={`Open ${item.title}`}
//                 >
//                   <div className="absolute inset-0 bg-navy/5 transition group-hover:bg-navy/15" />

//                   <PlayCircle
//                     size={50}
//                     className="relative text-brand-700 transition group-hover:scale-110"
//                   />

//                   <span className="absolute bottom-3 left-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-brand-800">
//                     {item.type || "Watch"}
//                   </span>
//                 </a>

//                 <div className="flex flex-1 flex-col p-4">
//                   <h3 className="line-clamp-2 font-bold leading-6 text-navy">
//                     {item.title}
//                   </h3>

//                   {item.description && (
//                     <p className="mt-2 line-clamp-3 flex-1 text-sm leading-6 text-slate-500">
//                       {item.description}
//                     </p>
//                   )}

//                   <a
//                     href={item.url}
//                     target="_blank"
//                     rel="noreferrer"
//                     className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-brand-700 hover:text-brand-900"
//                   >
//                     View on YouTube
//                     <ExternalLink size={14} />
//                   </a>
//                 </div>
//               </article>
//             </div>
//           ))}
//         </div>

//         {/* Previous arrow */}
//         <button
//           type="button"
//           onClick={previousSlide}
//           aria-label={`Previous ${title}`}
//           className="absolute left-2 top-1/2 z-10 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-slate-100 bg-white text-brand-800 shadow-md transition hover:bg-brand-700 hover:text-white sm:left-3 sm:h-10 sm:w-10"
//         >
//           <ChevronLeft size={22} />
//         </button>

//         {/* Next arrow */}
//         <button
//           type="button"
//           onClick={nextSlide}
//           aria-label={`Next ${title}`}
//           className="absolute right-2 top-1/2 z-10 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-slate-100 bg-white text-brand-800 shadow-md transition hover:bg-brand-700 hover:text-white sm:right-3 sm:h-10 sm:w-10"
//         >
//           <ChevronRight size={22} />
//         </button>
//       </div>
//     </section>
//   );
// }