"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import {
  AnimatePresence,
  MotionValue,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

interface ExhibitionItem {
  id: string;
  chapterLabel: string;
  imageSrc: string;
  imageAlt: string;
  title: string;
  description: string;
}

const EXHIBITION_ITEMS: ExhibitionItem[] = [
  {
    id: "stand-full-circle",
    chapterLabel: "01 / 04",
    imageSrc: "/images/stand-1.jpg",
    imageAlt:
      "Thick impasto oil painting of golden split lentils spilling beside a fine brass flour sieve",
    title: "Full Circle",
    description:
      "In the old way of living, every part of the harvest was honored for its fullest worth. Anurassaa carries that belief into the modern mill, returning protein once set aside back to the table where it belongs.",
  },
  {
    id: "stand-wisdom-of-generations",
    chapterLabel: "02 / 04",
    imageSrc: "/images/stand-manuscripts.jpg",
    imageAlt:
      "Thick impasto oil painting of ancient culinary manuscripts, botanical sketches, and terracotta fermentation bowls by candlelight",
    title: "The Wisdom of Generations",
    description:
      "Long before laboratories, kitchens around the world trusted fermentation to transform batters, curds and pickles, slowly and patiently. Anurassaa honors that inherited knowledge, letting an ancient craft meet the needs of today.",
  },
  {
    id: "stand-nature-does-the-work",
    chapterLabel: "03 / 04",
    imageSrc: "/images/stand-3.jpg",
    imageAlt:
      "Thick impasto oil painting of an artisan bowl filled with velvety ivory plant protein powder beside a carafe of smooth plant milk",
    title: "Nature Does the Work",
    description:
      "The finest things are often coaxed rather than forced. Given time and the right conditions, living cultures do what harsh chemistry once did, and what remains is pure, gentle and whole.",
  },
  {
    id: "stand-patience-over-shortcuts",
    chapterLabel: "04 / 04",
    imageSrc: "/images/stand-2.jpg",
    imageAlt:
      "Thick impasto oil painting of glazed earthenware fermentation crocks and an amber vessel surrounded by fresh leaves",
    title: "Patience Over Shortcuts",
    description:
      "Good food has never been rushed. Anurassaa chooses the slower, truer path, trusting that care at every step shows in the final ingredient.",
  },
];

// Dedicated dwell plateaus separated by smooth 3D page-turn windows
const TURN_WINDOWS: [number, number][] = [
  [0.10, 0.34], // Canvas 1 turns to reveal Canvas 2
  [0.40, 0.64], // Canvas 2 turns to reveal Canvas 3
  [0.70, 0.94], // Canvas 3 turns to reveal Canvas 4
];

// Midpoints where the right-side plaque switches in sync with the physical page flip
const TURN_MIDPOINTS = TURN_WINDOWS.map(([s, e]) => (s + e) / 2);

interface CanvasPageProps {
  item: ExhibitionItem;
  index: number;
  total: number;
  progress: MotionValue<number>;
  prefersReducedMotion: boolean;
}

const CanvasPage: React.FC<CanvasPageProps> = React.memo(
  ({ item, index, total, progress, prefersReducedMotion }) => {
    const isLast = index === total - 1;
    const turnWindow = isLast ? null : TURN_WINDOWS[index];
    const prevTurnWindow = index > 0 ? TURN_WINDOWS[index - 1] : null;

    // Physical 3D horizontal-axis flip around the top edge (0deg -> 174deg)
    const rotateX = useTransform(
      progress,
      turnWindow ? [0, turnWindow[0], turnWindow[1], 1] : [0, 1],
      turnWindow ? [0, 0, 174, 174] : [0, 0]
    );

    // Gently fade the turned canvas out only after it clears 160deg behind the easel
    const pageOpacity = useTransform(
      progress,
      turnWindow
        ? [0, turnWindow[0], turnWindow[1] - 0.035, turnWindow[1] + 0.02, 1]
        : [0, 1],
      turnWindow
        ? prefersReducedMotion
          ? [1, 1, 0, 0, 0]
          : [1, 1, 1, 0, 0]
        : [1, 1]
    );

    // Lighting shade on the front of the turning canvas (darkens as it swings away)
    const frontShadeOpacity = useTransform(
      progress,
      turnWindow
        ? [turnWindow[0], (turnWindow[0] + turnWindow[1]) / 2, turnWindow[1]]
        : [0, 1],
      turnWindow ? [0, 0.34, 0.56] : [0, 0]
    );

    // Subtle linen reverse shade as the back swings past 90deg
    const backShadeOpacity = useTransform(
      progress,
      turnWindow
        ? [turnWindow[0], (turnWindow[0] + turnWindow[1]) / 2, turnWindow[1]]
        : [0, 1],
      turnWindow ? [0.42, 0.22, 0.06] : [0, 0]
    );

    // Cast shadow thrown by the turning canvas directly onto the artwork underneath
    const underShadowOpacity = useTransform(
      progress,
      prevTurnWindow
        ? [
            0,
            prevTurnWindow[0],
            prevTurnWindow[0] + (prevTurnWindow[1] - prevTurnWindow[0]) * 0.35,
            prevTurnWindow[1],
            1,
          ]
        : [0, 1],
      prevTurnWindow ? [0.4, 0.4, 0.24, 0, 0] : [0, 0]
    );

    return (
      <motion.div
        className="nx-book-page"
        style={{
          zIndex: total - index,
          rotateX: prefersReducedMotion ? 0 : rotateX,
          opacity: pageOpacity,
        }}
        aria-hidden={isLast ? undefined : true}
      >
        {/* Front face: full-bleed oil painting on physical stretched canvas */}
        <div className="nx-book-face nx-book-face--front">
          <Image
            src={item.imageSrc}
            alt={item.imageAlt}
            fill
            loading="eager"
            decoding="async"
            sizes="(max-width: 900px) 78vw, 36vw"
            className="nx-book-img"
          />
          {/* Cast shadow from the upper canvas as it lifts off */}
          <motion.span
            className="nx-book-under-shadow"
            style={{ opacity: underShadowOpacity }}
            aria-hidden="true"
          />
          {/* Dynamic shading darkening as this canvas swings toward vertical */}
          <motion.span
            className="nx-book-turn-shade"
            style={{ opacity: frontShadeOpacity }}
            aria-hidden="true"
          />
        </div>

        {/* Back face: raw warm linen canvas backing revealed past 90deg */}
        <div className="nx-book-face nx-book-face--back" aria-hidden="true">
          <span className="nx-book-back-grain" />
          <motion.span
            className="nx-book-back-shade"
            style={{ opacity: backShadeOpacity }}
          />
        </div>
      </motion.div>
    );
  }
);

CanvasPage.displayName = "CanvasPage";

export const StandsGallery: React.FC = React.memo(() => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [activeIndex, setActiveIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.0005,
  });

  useMotionValueEvent(smoothProgress, "change", (latest) => {
    let nextIdx = 0;
    for (let i = 0; i < TURN_MIDPOINTS.length; i += 1) {
      if (latest >= TURN_MIDPOINTS[i]) {
        nextIdx = i + 1;
      }
    }
    setActiveIndex((prev) => (prev === nextIdx ? prev : nextIdx));
  });

  const activeItem = EXHIBITION_ITEMS[activeIndex];
  const progressScaleX = useTransform(smoothProgress, [0, 1], [0.25, 1]);

  return (
    <div
      ref={trackRef}
      className="nx-gallery-track"
      role="region"
      aria-label="What Anurassaa Stands For — interactive easel exhibition"
    >
      <div className="nx-gallery-sticky">
        <div className="nx-gallery-grid">
          {/* Left column (~55%): Photorealistic weathered wooden easel + 3D turning canvases */}
          <div className="nx-gallery-canvas-col">
            <div className="nx-easel-photo-stage">
              <Image
                src="/images/easel-studio.png"
                alt="Weathered natural wooden artist's easel"
                fill
                loading="eager"
                decoding="async"
                sizes="(max-width: 900px) 84vw, 44vw"
                className="nx-easel-photo-img"
              />

              {/* Stacked 3D oil painting canvases resting precisely on the easel ledge */}
              <div className="nx-book-stage">
                <div className="nx-book-pages">
                  {EXHIBITION_ITEMS.map((item, idx) => (
                    <CanvasPage
                      key={item.id}
                      item={item}
                      index={idx}
                      total={EXHIBITION_ITEMS.length}
                      progress={smoothProgress}
                      prefersReducedMotion={prefersReducedMotion}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right column (~45%): Clean editorial layout matching reference */}
          <div className="nx-gallery-text-col">
            <div className="nx-gallery-plaque">
              <div className="nx-gallery-meta-row">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={activeItem.id}
                    className="nx-gallery-index"
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {activeItem.chapterLabel}
                  </motion.span>
                </AnimatePresence>

                <div className="nx-gallery-progress-track" aria-hidden="true">
                  <motion.div
                    className="nx-gallery-progress-fill"
                    style={{ scaleX: progressScaleX }}
                  />
                </div>
              </div>

              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeItem.id}
                  className="nx-gallery-copy-group"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                >
                  <motion.h3
                    className="nx-gallery-title"
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: -12 }}
                    transition={{
                      duration: 0.36,
                      delay: prefersReducedMotion ? 0 : 0.03,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    {activeItem.title}
                  </motion.h3>

                  <motion.p
                    className="nx-gallery-description"
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                    transition={{
                      duration: 0.42,
                      delay: prefersReducedMotion ? 0 : 0.09,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    {activeItem.description}
                  </motion.p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

StandsGallery.displayName = "StandsGallery";
