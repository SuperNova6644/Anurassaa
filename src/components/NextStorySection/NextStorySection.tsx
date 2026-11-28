"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { CloseIcon } from "../HeaderAndHero/HeroIcons";
import { SampleRequestFormData } from "@/types";

export interface NextStorySectionProps {
  onSampleSubmit?: (
    data: SampleRequestFormData
  ) => Promise<{ success: boolean; message?: string }>;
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
    alt: "Close-up of sunlit golden water caustics shimmering over warm stone",
    objectPosition: "50% 50%",
  },
} as const;

interface PillarAccordionItem {
  id: string;
  title: string;
  summary: string;
}

const PILLAR_ITEMS: PillarAccordionItem[] = [
  {
    id: "one-ingredient",
    title: "One Ingredient, Several Jobs",
    summary:
      "Delivers clean emulsification, water binding, and structural elasticity in a single clean-label ingredient—replacing gums, isolates, and stabilizers at once.",
  },
  {
    id: "real-deal",
    title: "The Real Deal",
    summary:
      "Minimally processed from upcycled pulse and grain milling streams using natural fermentation—keeping complete amino profiles intact without synthetic solvents or masking agents.",
  },
  {
    id: "cant-spot-it",
    title: "You Can’t Spot It",
    summary:
      "Neutral taste, clean ivory tone, and ultra-fine dispersion engineered to disappear seamlessly into plant dairy, bakery, and extruded protein formulations.",
  },
];

const ROLE_OPTIONS = ["buyer", "designer", "artist"] as const;

export const NextStorySection: React.FC<NextStorySectionProps> = ({
  onSampleSubmit,
  className = "",
}) => {
  const [openPillarId, setOpenPillarId] = useState<string | null>(null);

  // Inline conversational inquiry form state
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [selectedRole, setSelectedRole] = useState<string>("buyer");
  const [interest, setInterest] = useState("");
  const acceptedPrivacy = true;
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const middleArtRef = useRef<HTMLDivElement | null>(null);

  // Scroll-driven border-radius morph: upper borders of ONLY the middle image start rounded on enter and gradually flatten to 0px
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
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateRadius);
      }
    };

    updateRadius();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    if (fullName.trim().length < 2) {
      setFormError("Please enter your name (at least 2 characters).");
      return;
    }
    if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email.trim())) {
      setFormError("Please enter a valid email address.");
      return;
    }
    if (!acceptedPrivacy) {
      setFormError("Please confirm the Privacy Policy and Terms of Use.");
      return;
    }

    const payload: SampleRequestFormData = {
      fullName: fullName.trim(),
      email: email.trim(),
      company: selectedRole,
      sampleType: "clean-protein-isolate",
      quantity: "100g-sample",
      notes: [
        phone.trim() ? `Phone: ${phone.trim()}` : "",
        interest.trim() ? `Formulating on: ${interest.trim()}` : "",
      ]
        .filter(Boolean)
        .join(" | "),
      acceptedPrivacy,
    };

    setIsSubmitting(true);
    try {
      if (onSampleSubmit) {
        const res = await onSampleSubmit(payload);
        if (!res.success) {
          setFormError(res.message || "Could not submit your inquiry.");
          return;
        }
      } else {
        const res = await fetch("/api/sample-request", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          setFormError(data.message || "Please check your details and try again.");
          return;
        }
      }

      setFormSuccess("Thank you — our formulation team will respond shortly.");
      setFullName("");
      setEmail("");
      setPhone("");
      setInterest("");
    } catch {
      setFormError("Network error while sending request. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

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
                    sizes="(max-width: 2000
                    px) 42vw, 18vw"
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
                byproducts into a high-purity protein isolate. The fermentation does the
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
                      <p className="nx-pillar-body">{item.summary}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </motion.div>

        {/* Band 5: WHAT ANURASSAA STANDS FOR + Conversational Request Form */}
        <motion.div
          id="inquiry-form"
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

          <form
            className="nx-conv-form"
            onSubmit={handleInquirySubmit}
            noValidate
          >
            <div className="nx-conv-sentence">
              <div className="nx-conv-line">
                <span>Hello! My name is</span>
                <input
                  type="text"
                  aria-label="Your name"
                  placeholder="type..."
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="nx-inline-input nx-inline-input--md"
                />
                <span>, this is my email</span>
                <input
                  type="email"
                  aria-label="Your email"
                  placeholder="type..."
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="nx-inline-input nx-inline-input--fill"
                />
              </div>

              <div className="nx-conv-line">
                <span>and my phone number</span>
                <input
                  type="tel"
                  aria-label="Your phone number"
                  placeholder="type..."
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="nx-inline-input nx-inline-input--fill"
                />
              </div>

              <div className="nx-conv-line">
                <span>i&apos;m the</span>
                <span className="nx-role-group" role="radiogroup" aria-label="Your role">
                  {ROLE_OPTIONS.map((role) => (
                    <button
                      key={role}
                      type="button"
                      role="radio"
                      aria-checked={selectedRole === role}
                      onClick={() => setSelectedRole(role)}
                      className={`nx-role-chip ${
                        selectedRole === role ? "nx-role-chip--active" : ""
                      }`}
                    >
                      <span className="nx-role-radio" aria-hidden="true" />
                      <span>{role}</span>
                    </button>
                  ))}
                </span>
              </div>

              <div className="nx-conv-line">
                <span>I&apos;m interested in formulating on</span>
                <input
                  type="text"
                  aria-label="Application you are formulating"
                  placeholder="type..."
                  value={interest}
                  onChange={(e) => setInterest(e.target.value)}
                  className="nx-inline-input nx-inline-input--fill"
                />
              </div>
            </div>

            <AnimatePresence>
              {formError && (
                <motion.p
                  className="nx-form-feedback nx-form-feedback--error"
                  role="alert"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                >
                  {formError}
                  <button
                    type="button"
                    onClick={() => setFormError(null)}
                    className="nx-feedback-close"
                    aria-label="Dismiss error"
                  >
                    <CloseIcon size={12} />
                  </button>
                </motion.p>
              )}

              {formSuccess && (
                <motion.p
                  className="nx-form-feedback nx-form-feedback--ok"
                  role="status"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                >
                  {formSuccess}
                </motion.p>
              )}
            </AnimatePresence>

            <div className="nx-conv-bottom-row">
              <div className="nx-conv-legal">
                <p className="nx-legal-note">
                  By clicking the button, you agree to discover
                  <br />
                  market{" "}
                  <a href="#terms" onClick={(e) => e.preventDefault()}>
                    Terms of Use
                  </a>{" "}
                  and{" "}
                  <a href="#privacy" onClick={(e) => e.preventDefault()}>
                    Privacy Policy
                  </a>{" "}
                  .
                </p>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="nx-send-btn"
                >
                  {isSubmitting ? "SENDING..." : "SUBMIT"}
                </button>
              </div>

              <div className="nx-direct-contact">
                <div className="nx-contact-block">
                  <span className="nx-contact-kicker">PHONE</span>
                  <a href="tel:+919876543210" className="nx-contact-val">
                    +91 98765 43210
                  </a>
                </div>
                <div className="nx-contact-block">
                  <span className="nx-contact-kicker">E-MAIL</span>
                  <a href="mailto:anurassaa67@gmail.com" className="nx-contact-val">
                    anurassaa67@gmail.com
                  </a>
                </div>
              </div>
            </div>
          </form>
        </motion.div>

        {/* Band 6: Editorial Footer */}
        <footer className="nx-footer" aria-label="Footer">
          <div className="nx-footer-main">
            <div className="nx-footer-col">
              <div className="nx-footer-group">
                <span className="nx-footer-kicker">E-MAIL</span>
                <a href="mailto:anurassaa67@gmail.com" className="nx-footer-link">
                  anurassaa67@gmail.com
                </a>
              </div>
              <div className="nx-footer-group">
                <span className="nx-footer-kicker">PHONE</span>
                <a href="tel:+919876543210" className="nx-footer-link">
                  +91 98765 43210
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
                  href="#instagram"
                  onClick={(e) => e.preventDefault()}
                  className="nx-footer-link"
                >
                  Instagram
                </a>
                <a
                  href="#whatsapp"
                  onClick={(e) => e.preventDefault()}
                  className="nx-footer-link"
                >
                  Whatsapp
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
