"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const routes = [
  {
    id: 1,
    image: "/bike_routes/13.63.png",
    distance: "13.63",
    width: 5149,
    height: 2164,
    alt: "Bike route 1 map showing 13.63 mile route",
  },
  {
    id: 2,
    image: "/bike_routes/16.68.png",
    distance: "16.68",
    width: 3747,
    height: 3745,
    alt: "Bike route 2 map showing 16.68 mile route",
  },
  {
    id: 3,
    image: "/bike_routes/20.94.png",
    distance: "20.94",
    width: 2164,
    height: 3848,
    alt: "Bike route 3 map showing 20.94 mile route",
  },
];

function Biking() {
  const [selectedRoute, setSelectedRoute] = useState(null);
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (selectedRoute && !dialog.open) {
      dialog.showModal();
    } else if (!selectedRoute && dialog.open) {
      dialog.close();
    }
  }, [selectedRoute]);

  useEffect(() => {
    if (!selectedRoute) return;

    function closeOnEscape(event) {
      if (event.key === "Escape") {
        setSelectedRoute(null);
      }
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [selectedRoute]);

  useEffect(() => {
    if (!selectedRoute) return;

    const body = document.body;
    const scrollPosition = window.scrollY;
    const previousTop = body.style.top;

    body.classList.add("no-scroll");
    body.style.top = `-${scrollPosition}px`;

    return () => {
      body.classList.remove("no-scroll");
      body.style.top = previousTop;
      window.scrollTo(0, scrollPosition);
    };
  }, [selectedRoute]);

  function closeViewer() {
    setSelectedRoute(null);
  }

  function closeOnBackdropClick(event) {
    if (event.target === event.currentTarget) {
      closeViewer();
    }
  }

  function closeOnImageWhitespaceClick(event) {
    const bounds = event.currentTarget.getBoundingClientRect();
    const scale = Math.min(
      bounds.width / selectedRoute.width,
      bounds.height / selectedRoute.height,
    );
    const imageWidth = selectedRoute.width * scale;
    const imageHeight = selectedRoute.height * scale;
    const imageLeft = bounds.left + (bounds.width - imageWidth) / 2;
    const imageTop = bounds.top + (bounds.height - imageHeight) / 2;
    const clickedOutsideImage =
      event.clientX < imageLeft ||
      event.clientX > imageLeft + imageWidth ||
      event.clientY < imageTop ||
      event.clientY > imageTop + imageHeight;

    if (clickedOutsideImage) {
      closeViewer();
    }
  }

  return (
    <div className="min-h-screen bg-white dark:bg-black text-gray-900 dark:text-white transition-colors">
      <div className="flex flex-col justify-start items-center min-h-screen w-full">
        <div className="max-w-[1400px] w-full mx-auto pt-0 pr-1 pl-1 pb-0 mt-[30px] mb-[60px]">
          <div className="pt-2">
            <Link
              href="/"
              className="px-2 underline hover:no-underline text-sm md:text-[0.80rem] lg:text-[0.85rem]"
            >
              back
            </Link>
          </div>

          <div className="px-2 pt-2 pb-4 text-3xl sm:text-[1.4rem] md:text-[1.5rem] lg:text-[2rem] font-bold text-left">
            bike routes
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 px-2">
            {routes.map((route) => (
              <div key={route.id} className="flex flex-col gap-3">
                <button
                  type="button"
                  aria-label={`Enlarge ${route.alt}`}
                  onClick={() => setSelectedRoute(route)}
                  className="relative block aspect-[4/3] w-full cursor-zoom-in overflow-hidden border-0 bg-[#080d16] p-0"
                >
                  <Image
                    src={route.image}
                    alt={route.alt}
                    width={route.width}
                    height={route.height}
                    sizes="(max-width: 639px) 100vw, (max-width: 1279px) 50vw, (max-width: 1400px) 33vw, 450px"
                    className="absolute inset-0 w-full h-full object-contain"
                  />
                </button>
                <p className="text-sm md:text-[0.9rem] lg:text-[1rem] text-center italic py-2">
                  ~{route.distance} miles
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
      {selectedRoute && (
        <dialog
          ref={dialogRef}
          aria-label={selectedRoute.alt}
          className="fixed inset-0 z-50 m-0 h-dvh w-dvw max-h-none max-w-none overflow-hidden border-0 bg-black/90 p-0 text-white backdrop:bg-black/80"
        >
          <div
            className="relative flex h-full w-full items-center justify-center"
            onClick={closeOnBackdropClick}
          >
            <button
              type="button"
              autoFocus
              onClick={closeViewer}
              className="absolute right-4 top-8 z-10 rounded bg-black/60 px-3 py-2 underline hover:no-underline focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
            >
              close
            </button>
            <div
              className="relative h-[80dvh] w-[90vw] max-w-[1200px]"
              onClick={closeOnImageWhitespaceClick}
            >
              <Image
                src={selectedRoute.image}
                alt={selectedRoute.alt}
                fill
                sizes="(max-width: 1333px) 90vw, 1200px"
                className="object-contain"
              />
            </div>
            <p className="absolute bottom-4 left-0 right-0 text-center italic">
              ~{selectedRoute.distance} miles
            </p>
          </div>
        </dialog>
      )}
    </div>
  );
}

export default Biking;
