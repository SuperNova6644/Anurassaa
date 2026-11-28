"use client";

import React, { useState } from "react";
import Image from "next/image";
import { HeaderAndHeroProps } from "@/types";
import { TopNavHeader } from "./TopNavHeader";
import { HeroWordmarkOverlay } from "./HeroWordmarkOverlay";
import { HeroQuoteCta } from "./HeroQuoteCta";
import { SampleRequestModal } from "./SampleRequestModal";

export const HeaderAndHero: React.FC<HeaderAndHeroProps> = ({
  brandName = "Anurassaa",
  brandIconUrl = "/images/a_icon.png",
  displayWordmark = "ANURASSAA",
  backgroundImageUrl = "/images/Background_image1.png",
  heroImageUrl = "/images/pot1.png",
  heroImageAlt = "Expressive oil painting of a terracotta pot filled with golden plant protein grains and soybeans beside a sunlit window",
  cardItems,
  ctaLabel = "Request a sample",
  ctaHoverLabel = "Shop now",
  homeLabel = "Home",
  homeHoverLabel = "Catalogue",
  contactLabel = "Contact",
  variant = "editorial",
  enableSampleModal = true,
  enableSoundToggle = true,
  isModalOpen: externalModalOpen,
  hideBackground = false,
  hideHeroPot = false,
  heroPotSlotRef,
  onOpenSampleModal,
  onSampleSubmit,
  className = "",
}) => {
  const [isSampleModalOpen, setIsSampleModalOpen] = useState(false);
  const effectiveModalOpen = externalModalOpen ?? isSampleModalOpen;

  const openModal = () => {
    if (onOpenSampleModal) {
      onOpenSampleModal();
      return;
    }
    if (enableSampleModal) {
      setIsSampleModalOpen(true);
    }
  };

  return (
    <section
      id="hero-stage"
      className={`hh-root hh-root--${variant} ${hideBackground ? "hh-root--transparent" : ""} ${className}`}
      aria-label={`${brandName} Header and Hero`}
    >
      {/* Background Oil-Painted Canvas (Figma image 2359: 1920x2160) */}
      {!hideBackground && (
        <div className="hh-bg-layer" aria-hidden="true">
          <Image
            src={backgroundImageUrl}
            alt=""
            fill
            preload
            sizes="100vw"
            quality={75}
            className="hh-bg-image"
          />
        </div>
      )}

      {/* Responsive Figma 1920x1080 Stage */}
      <div className="hh-hero-stage">
        <TopNavHeader
          brandName={brandName}
          brandIconUrl={brandIconUrl}
          homeLabel={homeLabel}
          homeHoverLabel={homeHoverLabel}
          contactLabel={contactLabel}
          enableSoundToggle={enableSoundToggle}
          onOpenSampleModal={openModal}
          isModalOpen={effectiveModalOpen}
        />

        <div className="hh-hero-canvas">
          <HeroWordmarkOverlay
            displayWordmark={displayWordmark}
            heroImageUrl={heroImageUrl}
            heroImageAlt={heroImageAlt}
            cardItems={cardItems}
            ctaLabel={ctaLabel}
            hideHeroPot={hideHeroPot}
            heroPotSlotRef={heroPotSlotRef}
          />

          <HeroQuoteCta
            ctaLabel={ctaLabel}
            ctaHoverLabel={ctaHoverLabel}
            onRequestSample={openModal}
            isModalOpen={effectiveModalOpen}
          />
        </div>
      </div>

      {enableSampleModal && !onOpenSampleModal && (
        <SampleRequestModal
          isOpen={isSampleModalOpen}
          onClose={() => setIsSampleModalOpen(false)}
          onCustomSubmit={onSampleSubmit}
        />
      )}
    </section>
  );
};

export default HeaderAndHero;
