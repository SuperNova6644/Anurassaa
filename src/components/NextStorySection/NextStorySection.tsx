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
    alt: "Close up of sunlit golden water caustics shimmering over warm stone",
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
      "Delivers clean emulsification, water binding, and structural elasticity in a single clean label ingredient, replacing gums, isolates, and stabilizers at once.",
  },
  {
    id: "real-deal",
    title: "The Real Deal",
    summary:
      "Minimally processed from upcycled pulse and grain milling streams using natural fermentation, keeping complete amino profiles intact without synthetic solvents or masking agents.",
  },
  {
    id: "cant-spot-it",
    title: "You Can’t Spot It",
    summary:
      "Neutral taste, clean ivory tone, and ultra fine dispersion engineered to disappear seamlessly into plant dairy, bakery, and extruded protein formulations.",
  },
];

const ROLE_OPTIONS = ["buyer", "designer", "artist"] as const;

interface StandPolaroidItem {
  id: string;
  imageSrc: string;
  imageAlt: string;
  statement: string;
  tiltDeg: number;
}

const STANDS_POLAROIDS: StandPolaroidItem[] = [
  {
    id: "stand-value",
    imageSrc: "/images/stand-1.jpg",
    imageAlt:
      "Thick impasto painting of golden split pulses spilling from a hand woven wicker scoop beside a brass sieve",
    statement: "Value is not always new. Sometimes it is overlooked.",
    tiltDeg: -2.4,
  },
  {
    id: "stand-local",
    imageSrc: "/images/stand-2.jpg",
    imageAlt:
      "Thick impasto painting of glazed ceramic crocks and an amber fermentation flask surrounded by fresh leaves",
    statement: "Food grows stronger when it stays close to where it grows.",
    tiltDeg: 1.4,
  },
  {
    id: "stand-ingredient",
    imageSrc: "/images/stand-3.jpg",
    imageAlt:
      "Thick impasto painting of velvety ivory plant protein powder in a stoneware bowl with an olive wood spoon",
    statement:
      "A better ingredient should never ask a manufacturer to start over.",
    tiltDeg: -1.8,
  },
];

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
  const [isSubmittedFlipped, setIsSubmittedFlipped] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const middleArtRef = useRef<HTMLDivElement | null>(null);
  const convFormRef = useRef<HTMLFormElement | null>(null);
  const convEnvelopeRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (convFormRef.current) {
      convFormRef.current.inert = isSubmittedFlipped;
    }
    if (convEnvelopeRef.current) {
      convEnvelopeRef.current.inert = !isSubmittedFlipped;
    }
  }, [isSubmittedFlipped]);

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

      setFormSuccess("Thank you, our formulation team will respond shortly.");
      setIsSubmittedFlipped(true);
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

  const handleFlipBackToForm = () => {
    setIsSubmittedFlipped(false);
    setFormSuccess(null);
    setFormError(null);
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

          <div
            className="nx-polaroid-strip"
            aria-label="Three pillars of what Anurassaa stands for"
          >
            {STANDS_POLAROIDS.map((polaroid, idx) => (
              <motion.figure
                key={polaroid.id}
                className="nx-polaroid-card"
                initial={{ opacity: 0, y: 38, rotate: polaroid.tiltDeg * 1.4 }}
                whileInView={{ opacity: 1, y: 0, rotate: polaroid.tiltDeg }}
                whileHover={{ y: -8, rotate: 0, scale: 1.02 }}
                viewport={{ once: true, amount: 0.22 }}
                transition={{
                  duration: 0.68,
                  delay: idx * 0.12,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <span className="nx-polaroid-pin" aria-hidden="true">
                  <svg
                    viewBox="0 0 40 44"
                    fill="none"
                    className="nx-polaroid-pin-svg"
                  >
                    <ellipse
                      cx="18"
                      cy="20"
                      rx="7"
                      ry="9"
                      fill="rgba(22, 16, 10, 0.24)"
                    />
                    <path
                      d="M21 29.5L19.2 39.5L22.6 30.2Z"
                      fill="#7f878f"
                    />
                    <ellipse cx="22.5" cy="24" rx="7.5" ry="5.4" fill="#c71f1a" />
                    <path
                      d="M17.2 14.8L16.5 23.2C16.5 25.4 27.5 26.2 28.1 24L27.4 15.2Z"
                      fill="#dc2626"
                    />
                    <ellipse cx="23.2" cy="12" rx="7.6" ry="6" fill="#ef4444" />
                    <ellipse
                      cx="21.4"
                      cy="10.4"
                      rx="3.4"
                      ry="2"
                      fill="rgba(255, 255, 255, 0.48)"
                    />
                  </svg>
                </span>

                <div className="nx-polaroid-frame">
                  <div className="nx-polaroid-photo">
                    <Image
                      src={polaroid.imageSrc}
                      alt={polaroid.imageAlt}
                      fill
                      sizes="(max-width: 680px) 84vw, 310px"
                      className="nx-polaroid-img"
                    />
                  </div>
                  <figcaption className="nx-polaroid-caption">
                    <span className="nx-polaroid-statement">
                      {polaroid.statement}
                    </span>
                  </figcaption>
                </div>
              </motion.figure>
            ))}
          </div>

          <div className="nx-conv-flip-stage">
            <motion.div
              className="nx-conv-flip-inner"
              animate={{ rotateY: isSubmittedFlipped ? 180 : 0 }}
              transition={{ duration: 0.78, ease: [0.22, 1, 0.36, 1] }}
            >
              <form
                ref={convFormRef}
                className={`nx-conv-form nx-conv-face nx-conv-face--front ${isSubmittedFlipped ? "nx-conv-face--inactive" : ""
                  }`}
                onSubmit={handleInquirySubmit}
                aria-hidden={isSubmittedFlipped}
                noValidate
              >
                <div className="nx-conv-sentence">
                  <div className="nx-conv-line">
                    <span>Hello! My name is</span>
                    <input
                      type="text"
                      aria-label="Your name"
                      placeholder="type..."
                      maxLength={100}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="nx-inline-input nx-inline-input--md"
                    />
                    <span>, this is my email</span>
                    <input
                      type="email"
                      aria-label="Your email"
                      placeholder="type..."
                      maxLength={120}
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
                      maxLength={32}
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
                          className={`nx-role-chip ${selectedRole === role ? "nx-role-chip--active" : ""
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
                      maxLength={400}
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
                      </a>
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
                      <span className="nx-contact-kicker">EMAIL</span>
                      <a href="mailto:anurassaa67@gmail.com" className="nx-contact-val">
                        anurassaa67@gmail.com
                      </a>
                    </div>
                  </div>
                </div>
              </form>

              <div
                ref={convEnvelopeRef}
                className={`nx-conv-envelope nx-conv-face nx-conv-face--back ${isSubmittedFlipped ? "" : "nx-conv-face--inactive"
                  }`}
                aria-hidden={!isSubmittedFlipped}
              >
                <Image
                  src="/images/envelope-hands.jpg"
                  alt=""
                  fill
                  sizes="(max-width: 1100px) 92vw, 1020px"
                  className="nx-envelope-bg-img"
                />
                <div className="nx-envelope-veil" aria-hidden="true" />

                {/* Subtle envelope flap fold lines converging behind the wax seal */}
                <svg
                  viewBox="0 0 1020 340"
                  preserveAspectRatio="none"
                  className="nx-envelope-flap-svg"
                  aria-hidden="true"
                >
                  <path
                    d="M0 0 L44 52 L510 176 L976 52 L1020 0"
                    fill="rgba(255, 255, 255, 0.08)"
                    stroke="rgba(90, 82, 72, 0.24)"
                    strokeWidth="1.2"
                  />
                </svg>

                <div className="nx-envelope-center">
                  <div className="nx-envelope-seal-wrap">
                    <Image
                      src="/images/anurassaa-seal.png"
                      alt="Anurassaa gold wax seal"
                      width={156}
                      height={156}
                      className="nx-envelope-seal-img"
                    />
                  </div>

                  <p className="nx-envelope-thanks">
                    Thank you.
                    <br />
                    The Anurassaa team will be in
                    <br />
                    touch about your sample.
                  </p>

                  <button
                    type="button"
                    onClick={handleFlipBackToForm}
                    tabIndex={isSubmittedFlipped ? 0 : -1}
                    className="nx-envelope-reset-btn"
                  >
                    SEND AGAIN
                  </button>
                </div>

                <div className="nx-envelope-footer">
                  <div className="nx-envelope-meta nx-envelope-meta--left">
                    <span>Anurassaa</span>
                    <span>Changing the Input, Not the Outcome.</span>
                  </div>
                  <div className="nx-envelope-meta nx-envelope-meta--right">
                    <span>USA</span>
                    <span>anurassaa.com</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>

        {/* Band 6: Editorial Footer */}
        <footer className="nx-footer" aria-label="Footer">
          <div className="nx-footer-main">
            <div className="nx-footer-col">
              <div className="nx-footer-group">
                <span className="nx-footer-kicker">EMAIL</span>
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
