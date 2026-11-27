"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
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
    src: "/images/p1.png",
    alt: "Deep cobalt brushstroke impasto detail",
    objectPosition: "18% 12%",
  },
  middle: {
    src: "/images/bg_whole.png",
    alt: "Pastel cream impasto clouds and wild botanical blossoms",
    objectPosition: "12% 84%",
  },
} as const;

interface PillarAccordionItem {
  id: string;
  title: string;
  summary: string;
}

const PILLAR_ITEMS: PillarAccordionItem[] = [
  {
    id: "real-deal",
    title: "The Real Deal",
    summary:
      "Minimally processed from upcycled pulse and grain milling streams using natural fermentation—keeping complete amino profiles intact without synthetic solvents or masking agents.",
  },
  {
    id: "cant-spot-it",
    title: "You Can't Spot It",
    summary:
      "Neutral taste, clean ivory tone, and ultra-fine dispersion engineered to disappear seamlessly into plant dairy, bakery, and extruded protein formulations.",
  },
  {
    id: "one-ingredient",
    title: "One Ingredient, Several Jobs",
    summary:
      "Delivers clean emulsification, water binding, and structural elasticity in a single clean-label ingredient—replacing gums, isolates, and stabilizers at once.",
  },
];

const ROLE_OPTIONS = ["buyer", "formulator", "R&D lead", "founder"] as const;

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
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Footer newsletter state
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterSent, setNewsletterSent] = useState(false);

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
      const startY = vh * 0.94;
      const endY = vh * 0.24;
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

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(newsletterEmail.trim())) {
      return;
    }
    setNewsletterSent(true);
    setNewsletterEmail("");
  };

  return (
    <section
      id="next-story"
      className={`nx-root ${className}`}
      aria-label="Anurassaa Craft, Ingredients, Inquiry Form and Footer"
    >
      <div className="nx-content-shell">
        {/* Band 1: EVERY MILL MAKES MORE THAN FLOUR + Text Overlapping Top of Middle Image */}
        <div className="nx-mill-band">
          <h2 className="nx-mill-heading">
            EVERY MILL
            <br />
            MAKES MORE
            <br />
            THAN FLOUR.
          </h2>

          <div className="nx-art-composition">
            {/* Artwork 1 (Left, rectangular corners, tucked behind bottom-left of middle artwork) */}
            <div className="nx-art-card nx-art-left">
              <Image
                src={NEXT_SECTION_IMAGES.left.src}
                alt={NEXT_SECTION_IMAGES.left.alt}
                fill
                sizes="(max-width: 900px) 45vw, 24vw"
                style={{ objectPosition: NEXT_SECTION_IMAGES.left.objectPosition }}
                className="nx-art-img nx-art-img--cobalt"
              />
            </div>

            {/* Artwork 2 (Middle overlapping under THAN FLOUR; upper borders scroll from rounded -> 0px) */}
            <div ref={middleArtRef} className="nx-art-card nx-art-middle">
              <Image
                src={NEXT_SECTION_IMAGES.middle.src}
                alt={NEXT_SECTION_IMAGES.middle.alt}
                fill
                sizes="(max-width: 900px) 78vw, 38vw"
                style={{ objectPosition: NEXT_SECTION_IMAGES.middle.objectPosition }}
                className="nx-art-img nx-art-img--pastel"
              />
            </div>

            {/* Bottom-right micro copy matching Figma spacing */}
            <div className="nx-mill-aside">
              <p className="nx-micro-copy">
                Nutrient-dense aleurone and germ fractions leave every grain mill each
                morning. We ferment and isolate them whole instead of sending nutrition
                downstream.
              </p>
            </div>
          </div>
        </div>

        {/* Band 2: FERMENTED, NOT FORTIFIED. */}
        <div className="nx-fermented-band" aria-label="Fermented, not fortified">
          <h2 className="nx-fermented-line nx-fermented-line--left">
            FERMENTED,
          </h2>
          <h2 className="nx-fermented-line nx-fermented-line--center">
            NOT
          </h2>
          <div className="nx-fermented-bottom-row">
            <p className="nx-micro-copy nx-fermented-note">
              Natural fermentation unlocks bioavailable peptides and removes harsh
              beany aromatics at the source—no chemical bleaches, masking flavor
              systems, or synthetic binders required.
            </p>
            <h2 className="nx-fermented-line nx-fermented-line--right">
              FORTIFIED.
            </h2>
          </div>
        </div>

        {/* Band 3: PERFORMANCE & PROVENANCE IN ONE INGREDIENT. */}
        <div className="nx-provenance-band">
          <h2 className="nx-provenance-heading">
            PERFORMANCE
            <br />
            &amp; PROVENANCE
            <br />
            IN ONE INGREDIENT.
          </h2>
          <p className="nx-micro-copy nx-provenance-note">
            Every batch traces directly back to clean regional harvests, milled at low
            temperatures so emulsification, aeration, and clean mouthfeel come built
            right into the ingredient itself.
          </p>
        </div>

        {/* Band 4: 3 Expandable Pillars */}
        <div className="nx-pillars-band" role="region" aria-label="Key advantages">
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
                  <span className="nx-pillar-dots" aria-hidden="true">
                    <span className="nx-pillar-dot" />
                    <span className="nx-pillar-dot" />
                  </span>
                </button>
                {isOpen && (
                  <p className="nx-pillar-body">{item.summary}</p>
                )}
              </div>
            );
          })}
        </div>

        {/* Band 5: WHAT ANURASSAA STANDS FOR + Conversational Request Form */}
        <div id="inquiry-form" className="nx-stands-band">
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
            <div className="nx-conv-top-meta">
              <span className="nx-meta-label">LEAVE A REQUEST</span>
              <span className="nx-meta-caption">
                Tell us what you are building — we send lab samples worldwide.
              </span>
            </div>

            <div className="nx-conv-sentence">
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
                className="nx-inline-input nx-inline-input--lg"
              />
              <br />
              <span>and my phone number</span>
              <input
                type="tel"
                aria-label="Your phone number"
                placeholder="type..."
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="nx-inline-input nx-inline-input--md"
              />
              <br />
              <span>I&apos;m the</span>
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
                    {role}
                  </button>
                ))}
              </span>
              <br />
              <span>I&apos;m interested in formulating on</span>
              <input
                type="text"
                aria-label="Application you are formulating"
                placeholder="type..."
                value={interest}
                onChange={(e) => setInterest(e.target.value)}
                className="nx-inline-input nx-inline-input--xl"
              />
            </div>

            {formError && (
              <p className="nx-form-feedback nx-form-feedback--error" role="alert">
                {formError}
                <button
                  type="button"
                  onClick={() => setFormError(null)}
                  className="nx-feedback-close"
                  aria-label="Dismiss error"
                >
                  <CloseIcon size={12} />
                </button>
              </p>
            )}

            {formSuccess && (
              <p className="nx-form-feedback nx-form-feedback--ok" role="status">
                {formSuccess}
              </p>
            )}

            <div className="nx-conv-bottom-row">
              <div className="nx-conv-legal">
                <label className="nx-legal-check">
                  <input
                    type="checkbox"
                    checked={acceptedPrivacy}
                    onChange={(e) => setAcceptedPrivacy(e.target.checked)}
                  />
                  <span>
                    By hitting the button, you agree to our{" "}
                    <a href="#terms" onClick={(e) => e.preventDefault()}>
                      Terms of Use
                    </a>{" "}
                    and{" "}
                    <a href="#privacy" onClick={(e) => e.preventDefault()}>
                      Privacy Policy
                    </a>
                  </span>
                </label>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="nx-send-btn"
                >
                  {isSubmitting ? "SENDING..." : "SEND REQUEST"}
                </button>
              </div>

              <div className="nx-direct-contact">
                <div className="nx-contact-block">
                  <span className="nx-contact-kicker">PHONE</span>
                  <a href="tel:+919820000000" className="nx-contact-val">
                    +91 98200 00000
                  </a>
                </div>
                <div className="nx-contact-block">
                  <span className="nx-contact-kicker">E-MAIL</span>
                  <a href="mailto:hello@anurassaa.com" className="nx-contact-val">
                    hello@anurassaa.com
                  </a>
                </div>
              </div>
            </div>
          </form>
        </div>

        {/* Band 6: Editorial Footer */}
        <footer className="nx-footer" aria-label="Footer">
          <div className="nx-footer-main">
            <div className="nx-footer-col">
              <div className="nx-footer-group">
                <span className="nx-footer-kicker">E-MAIL</span>
                <a href="mailto:hello@anurassaa.com" className="nx-footer-link">
                  hello@anurassaa.com
                </a>
              </div>
              <div className="nx-footer-group">
                <span className="nx-footer-kicker">PHONE</span>
                <a href="tel:+919820000000" className="nx-footer-link">
                  +91 98200 00000
                </a>
              </div>
            </div>

            <div className="nx-footer-col">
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
                  href="#linkedin"
                  onClick={(e) => e.preventDefault()}
                  className="nx-footer-link"
                >
                  LinkedIn
                </a>
              </div>
            </div>

            <form className="nx-newsletter" onSubmit={handleNewsletterSubmit}>
              <span className="nx-newsletter-label">Newsletter</span>
              <div className="nx-newsletter-box">
                <input
                  type="email"
                  aria-label="Email for newsletter"
                  placeholder="YOUR EMAIL"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  className="nx-newsletter-input"
                />
                <button type="submit" className="nx-newsletter-send">
                  {newsletterSent ? "DONE" : "SEND"}
                </button>
              </div>
            </form>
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
