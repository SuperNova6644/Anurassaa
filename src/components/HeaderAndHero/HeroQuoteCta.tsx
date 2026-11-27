"use client";

import React, { useState } from "react";
import { CurvedArrowIcon } from "./HeroIcons";

export interface HeroQuoteCtaProps {
  ctaLabel?: string;
  ctaHoverLabel?: string;
  onRequestSample?: () => void;
  isModalOpen?: boolean;
}

export const HeroQuoteCta: React.FC<HeroQuoteCtaProps> = ({
  ctaLabel = "Request a sample",
  ctaHoverLabel = "Shop now",
  onRequestSample,
  isModalOpen = false,
}) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div className="hh-quote-cta-group" role="region" aria-label="Brand philosophy and sample request">
      {/* Figma Group 3597: Staggered 5-line typography */}
      <h2 className="hh-staggered-quote">
        <span className="hh-quote-line hh-quote-line--1">Changing</span>
        <span className="hh-quote-line hh-quote-line--2">the Input,</span>
        <span className="hh-quote-line hh-quote-line--3">Not</span>
        <span className="hh-quote-line hh-quote-line--4">the</span>
        <span className="hh-quote-line hh-quote-line--5">Outcome</span>
      </h2>

      {/* Figma Group 3598 -> Icon: Curved pointer arrow */}
      <div className="hh-curved-arrow-wrap" aria-hidden="true">
        <CurvedArrowIcon size={158} className="hh-curved-arrow-svg" />
      </div>

      {/* Figma Link -> Text: Dual-state hover CTA pill */}
      <div className="hh-cta-wrap">
        <button
          type="button"
          onClick={onRequestSample}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onFocus={() => setIsHovered(true)}
          onBlur={() => setIsHovered(false)}
          className="hh-cta-pill"
          aria-haspopup="dialog"
          aria-expanded={isModalOpen}
          aria-label={`${ctaLabel} — open sample request form`}
        >
          <span
            className={`hh-cta-swap-viewport ${isHovered ? "hh-cta-swap-viewport--hovered" : ""}`}
          >
            <span className="hh-cta-swap-track">
              <span className="hh-cta-swap-item">{ctaLabel}</span>
              <span className="hh-cta-swap-item" aria-hidden="true">
                {ctaHoverLabel}
              </span>
            </span>
          </span>
        </button>
      </div>
    </div>
  );
};

export default HeroQuoteCta;

