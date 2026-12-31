"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { SampleRequestFormData } from "@/types";
import { SITE_CONTACT } from "@/lib/site";
import { StandsGallery } from "./StandsGallery";
import { ConnectFormCard } from "./ConnectFormCard";

export interface NextStorySectionProps {
  onSampleSubmit?: (
    data: SampleRequestFormData
  ) => Promise<{ success: boolean; message?: string }>;
  onRequestSample?: () => void;
  className?: string;
}

/**
 * Modular artwork slots for Section 3 ("EVERY MILL MAKES MORE THAN FLOUR.").
 * Drop custom images into public/images/ and update these paths anytime.
 * Only `middle` animates its upper borders from rounded -> rectangular on scroll.
 */
const NEXT_SECTION_IMAGES = {
  left: {
    src: "/images/mill-left.jpg",
    alt: "Impasto oil painting of a rustic wooden bowl filled with golden pulse flakes before a swirling blue night sky and glowing yellow window",
    objectPosition: "40% 60%",
  },
  middle: {
    src: "/images/mill-center.jpg",
    alt: "Impasto oil painting of a burlap sack spilling golden pulse flakes beside an earthen bowl, purple wildflowers, and sunlit pastel clouds",
    objectPosition: "50% 50%",
  },
  right: {
    src: "/images/mill-right.jpg",
    alt: "Close up of sunlit golden water caustics shimmering over warm stone",
    objectPosition: "50% 50%",
  },
} as const;

interface PillarAccordionItem {
  id: string;
  title: string;
  summary: string;
  ctaLabel: string;
  ctaHref?: string;
  ctaAction?: "sample";
}

const PILLAR_ITEMS: PillarAccordionItem[] = [
  {
    id: "mixes-in-cleanly",
    title: "Mixes In Cleanly",
    summary:
      "High protein purity, paired with strong solubility and dispersibility in lab testing, lets the isolate move easily through dry blends and liquid formulations alike. It settles into beverages, batters and emulsions with ease, exactly where a protein that clumps or sinks would otherwise stand out.",
    ctaLabel: "See the specs",
    ctaHref: "#fact-band",
  },
  {
    id: "made-from-left-behind",
    title: "Made From What Is Left Behind",
    summary:
      "Every pulse mill leaves something behind: husk, broken grain and fine fractions, long sold off as low-value cattle feed. Anurassaa sees the protein still held within them. A licensed, patented fermentation process draws that protein out with no added acid and none of the harsh pH swings of conventional extraction. The result is a verified non-GMO plant-protein ingredient.",
    ctaLabel: "Follow the process",
    ctaHref: "#fermented-band",
  },
  {
    id: "cant-spot-it",
    title: "You Can't Spot It",
    summary:
      "A pale, mild-tasting powder that slips quietly into a formulation and leaves its color and flavor as they were. Brands gain the protein without reworking a recipe around off-notes, which opens the way into plant-based dairy, bakery and extruded protein products.",
    ctaLabel: "Request a sample",
    ctaAction: "sample",
  },
];

export const NextStorySection: React.FC<NextStorySectionProps> = ({
  onSampleSubmit,
  onRequestSample,
  className = "",
}) => {
  const [openPillarId, setOpenPillarId] = useState<string | null>(null);
  const middleArtRef = useRef<HTMLDivElement | null>(null);

  // Scroll-driven border-radius morph: only run when middleArtRef is near/in viewport
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const middleEl = middleArtRef.current;
    if (!middleEl) return;

    if (prefersReducedMotion) {
      middleEl.style.setProperty("--mid-top-radius", "0px");
      return;
    }

    let rafId: number | null = null;
    let lastRadius = -1;
    let isNearViewport = true;

    const updateRadius = () => {
      rafId = null;
      const el = middleArtRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const startY = vh * 0.99;
      const endY = vh * 0.54;
      const raw = (startY - rect.top) / Math.max(1, startY - endY);
      const clamped = Math.max(0, Math.min(1, raw));
      const eased = 1 - Math.pow(clamped, 1.35);
      const maxRadiusPx = Math.min(260, Math.max(120, rect.width * 0.48));
      const radiusPx = eased * maxRadiusPx;

      if (Math.abs(radiusPx - lastRadius) > 0.4) {
        lastRadius = radiusPx;
        el.style.setProperty("--mid-top-radius", `${radiusPx.toFixed(1)}px`);
      }
    };

    const scheduleUpdate = () => {
      if (!isNearViewport) return;
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateRadius);
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isNearViewport = entry.isIntersecting;
        if (isNearViewport) scheduleUpdate();
      },
      { rootMargin: "150px 0px" }
    );
    observer.observe(middleEl);

    updateRadius();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section
      id="next-story"
      className={`nx-root ${className}`}
      aria-label="Anurassaa Craft, Ingredients, Inquiry Form and Footer"
    >
      <div className="nx-content-shell">
        {/* Band 1: EVERY MILL MAKES MORE THAN FLOUR + Centered Collage Composition */}
        <div className="nx-mill-band">
          <h2 className="nx-mill-heading">
            EVERY MILL
            <br />
            MAKES MORE
            <br />
            THAN FLOUR.
          </h2>

          <div className="nx-art-composition">
            <div className="nx-art-stage">
              <div className="nx-art-frames">
                {/* Center Artwork (behind THAN FLOUR overlap; upper borders scroll from rounded -> 0px) */}
                <div ref={middleArtRef} className="nx-art-card nx-art-middle">
                  <Image
                    src={NEXT_SECTION_IMAGES.middle.src}
                    alt={NEXT_SECTION_IMAGES.middle.alt}
                    fill
                    sizes="(max-width: 1500px) 90vw, 50vw"
                    style={{ objectPosition: NEXT_SECTION_IMAGES.middle.objectPosition }}
                    className="nx-art-img nx-art-img--pastel"
                  />
                </div>

                {/* Left Overlapping Artwork (overlapping bottom-left of center artwork in front) */}
                <div className="nx-art-card nx-art-left">
                  <Image
                    src={NEXT_SECTION_IMAGES.left.src}
                    alt={NEXT_SECTION_IMAGES.left.alt}
                    fill
                    sizes="(max-width: 2000px) 42vw, 18vw"
                    style={{ objectPosition: NEXT_SECTION_IMAGES.left.objectPosition }}
                    className="nx-art-img nx-art-img--cobalt"
                  />
                </div>

                {/* Right Overlapping Artwork (water caustics overlapping lower-right edge of center artwork) */}
                <div className="nx-art-card nx-art-right">
                  <Image
                    src={NEXT_SECTION_IMAGES.right.src}
                    alt={NEXT_SECTION_IMAGES.right.alt}
                    fill
                    sizes="(max-width: 2000px) 48vw, 120vw"
                    style={{ objectPosition: NEXT_SECTION_IMAGES.right.objectPosition }}
                    className="nx-art-img nx-art-img--caustics"
                  />
                </div>
              </div>

              {/* Bottom-right micro copy tucked beside the lower-right corner */}
              <div className="nx-mill-aside">
                <p className="nx-micro-copy nx-mill-copy">
                  Turning pulses into dal and flour leaves husk, broken grain and fine
                  fractions. These streams still carry protein. Anurassaa upcycles them
                  into an ingredient instead of letting that value get lost.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Band 2: FERMENTED, NOT FORTIFIED. */}
        <motion.div
          id="fermented-band"
          className="nx-fermented-band"
          aria-label="Fermented, not fortified"
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.16 }}
          transition={{ duration: 0.78, ease: [0.22, 1, 0.36, 1] }}
        >
          <h2 className="nx-fermented-line nx-fermented-line--left">
            FERMENTED,
          </h2>
          <h2 className="nx-fermented-line nx-fermented-line--center">
            NOT
          </h2>
          <div className="nx-fermented-bottom-row">
            <div className="nx-fermented-aside">
              <p className="nx-micro-copy nx-fermented-note">
                Anurassaa uses natural microbial fermentation to turn pulse milling
                byproducts into a high purity protein isolate. The fermentation does the
                work, so the ingredient list stays short.
              </p>
              <a href="#provenance-band" className="nx-process-cta">
                FOLLOW THE PROCESS
              </a>
            </div>
            <h2 className="nx-fermented-line nx-fermented-line--right">
              FORTIFIED.
            </h2>
          </div>
        </motion.div>

        {/* Band 3: PERFORMANCE & PROVENANCE IN ONE INGREDIENT. */}
        <motion.div
          id="provenance-band"
          className="nx-provenance-band"
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.16 }}
          transition={{ duration: 0.78, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="nx-provenance-stage">
            <h2 className="nx-provenance-heading">
              PERFORMANCE
              <br />
              &amp; PROVENANCE
              <br />
              IN ONE INGREDIENT.
            </h2>
            <p className="nx-micro-copy nx-provenance-note">
              A brand should not have to choose between a protein that performs and a
              protein with a story. Anurassaa is built to be both: high purity, easy
              to formulate, and made from an upcycled input without synthetic
              additives.
            </p>
          </div>
        </motion.div>

        {/* Band 4: 3 Expandable Pillars */}
        <motion.div
          className="nx-pillars-band"
          role="region"
          aria-label="Key advantages"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.16 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        >
          {PILLAR_ITEMS.map((item) => {
            const isOpen = openPillarId === item.id;
            return (
              <div
                key={item.id}
                className={`nx-pillar-row ${isOpen ? "nx-pillar-row--open" : ""}`}
              >
                <button
                  type="button"
                  className="nx-pillar-trigger"
                  aria-expanded={isOpen}
                  onClick={() =>
                    setOpenPillarId((prev) => (prev === item.id ? null : item.id))
                  }
                >
                  <span className="nx-pillar-spacer" aria-hidden="true" />
                  <span className="nx-pillar-title">{item.title}</span>
                  <span className="nx-pillar-pill" aria-hidden="true">
                    <motion.svg
                      viewBox="0 0 12 10"
                      fill="none"
                      className="nx-pillar-arrow"
                      animate={{ rotate: isOpen ? 90 : 0 }}
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <path
                        d="M1 5h9.5M7 1.5L10.5 5 7 8.5"
                        stroke="currentColor"
                        strokeWidth="1.15"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </motion.svg>
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                      style={{ overflow: "hidden" }}
                    >
                      <div className="nx-pillar-expand">
                        <p className="nx-pillar-body">{item.summary}</p>
                        {item.ctaAction === "sample" ? (
                          <button
                            type="button"
                            className="nx-pillar-cta"
                            onClick={() => {
                              if (onRequestSample) {
                                onRequestSample();
                              } else {
                                document
                                  .querySelector("#inquiry-form")
                                  ?.scrollIntoView({ behavior: "smooth" });
                              }
                            }}
                          >
                            <svg
                              viewBox="0 0 12 10"
                              fill="none"
                              className="nx-pillar-cta-arrow"
                              aria-hidden="true"
                            >
                              <path
                                d="M1 5h9.5M7 1.5L10.5 5 7 8.5"
                                stroke="currentColor"
                                strokeWidth="1.25"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                            <span>{item.ctaLabel}</span>
                          </button>
                        ) : (
                          <a href={item.ctaHref} className="nx-pillar-cta">
                            <svg
                              viewBox="0 0 12 10"
                              fill="none"
                              className="nx-pillar-cta-arrow"
                              aria-hidden="true"
                            >
                              <path
                                d="M1 5h9.5M7 1.5L10.5 5 7 8.5"
                                stroke="currentColor"
                                strokeWidth="1.25"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                            <span>{item.ctaLabel}</span>
                          </a>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </motion.div>

        {/* Band 5: WHAT ANURASSAA STANDS FOR + Conversational Request Form */}
        <motion.div
          id="stands-for"
          className="nx-stands-band"
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.14 }}
          transition={{ duration: 0.78, ease: [0.22, 1, 0.36, 1] }}
        >
          <h2 className="nx-stands-heading">
            WHAT
            <br />
            ANURASSAA
            <br />
            STANDS FOR
          </h2>

          <StandsGallery />

          <ConnectFormCard onSampleSubmit={onSampleSubmit} />
        </motion.div>

        {/* Band 6: Editorial Footer */}
        <footer className="nx-footer" aria-label="Footer">
          <div className="nx-footer-main">
            <div className="nx-footer-col">
              <div className="nx-footer-group">
                <span className="nx-footer-kicker">EMAIL</span>
                <a href={`mailto:${SITE_CONTACT.email}`} className="nx-footer-link">
                  {SITE_CONTACT.email}
                </a>
              </div>
              <div className="nx-footer-group">
                <span className="nx-footer-kicker">PHONE</span>
                <a href={SITE_CONTACT.phoneHref} className="nx-footer-link">
                  {SITE_CONTACT.phone}
                </a>
              </div>
            </div>

            <div className="nx-footer-emblem-wrap" aria-hidden="true">
              <Image
                src="/images/footer-emblem.png"
                alt=""
                width={132}
                height={132}
                className="nx-footer-emblem-img"
              />
            </div>

            <div className="nx-footer-col nx-footer-col--social">
              <div className="nx-footer-group">
                <span className="nx-footer-kicker">SOCIAL</span>
                <a
                  href={SITE_CONTACT.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="nx-footer-link"
                >
                  LinkedIn
                </a>
              </div>
            </div>
          </div>

          <div className="nx-footer-bottom">
            <span className="nx-copyright">©2026 ANURASSAA</span>
            <div className="nx-legal-links">
              <a href="#privacy" onClick={(e) => e.preventDefault()}>
                PRIVACY POLICY
              </a>
              <span aria-hidden="true">|</span>
              <a href="#terms" onClick={(e) => e.preventDefault()}>
                TERMS OF USE
              </a>
            </div>
          </div>
        </footer>
      </div>
    </section>
  );
};

export default NextStorySection;
