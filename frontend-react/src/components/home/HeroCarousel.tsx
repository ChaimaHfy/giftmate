// Simple hero carousel (auto slide + dots + pause on hover)

import { useEffect, useMemo, useState } from "react";

// Represents a single slide shown inside the hero carousel.
export type HeroSlide = {
  src: string;
  alt: string;
};

// Props accepted by the HeroCarousel component.
type Props = {
  // Array of slides to render.
  slides: HeroSlide[];
  // Time interval between automatic slide changes.
  intervalMs?: number;
};

// Carousel component used to display hero images with auto-rotation.
export function HeroCarousel({ slides, intervalMs = 4500 }: Props) {
  // Current active slide index.
  const [index, setIndex] = useState(0);
  // Controls whether autoplay is temporarily paused.
  const [paused, setPaused] = useState(false);

  // Filters out invalid slide values to avoid rendering issues.
  const safeSlides = useMemo(() => slides.filter(Boolean), [slides]);
  // Total number of valid slides.
  const count = safeSlides.length;

  useEffect(() => {
    // Do not start the interval when the carousel is paused.
    if (paused) return;
    // No need for autoplay when there is only one slide or none.
    if (count <= 1) return;

    // Automatically move to the next slide after the configured interval.
    const id = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % count);
    }, intervalMs);

    // Clear the interval when dependencies change or component unmounts.
    return () => window.clearInterval(id);
  }, [paused, count, intervalMs]);

  // Do not render the component when there are no slides.
  if (count === 0) return null;

  return (
    <div
      className="carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Track containing all slides; translated horizontally based on active index */}
      <div
        className="carousel__track"
        style={{ transform: `translateX(-${index * 100}%)` }}
      >
        {safeSlides.map((s, i) => (
          <div className="carousel__slide" key={`${s.src}-${i}`}>
            <img className="carousel__img" src={s.src} alt={s.alt} />
            {/* Optional overlay layer for visual styling */}
            <div className="carousel__overlay" />
          </div>
        ))}
      </div>

      {/* Dot navigation is shown only when there is more than one slide */}
      {count > 1 && (
        <div className="carousel__dots" aria-label="carousel navigation">
          {safeSlides.map((_, i) => (
            <button
              key={i}
              type="button"
              className={"carousel__dot" + (i === index ? " is-active" : "")}
              onClick={() => setIndex(i)}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}