"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import { AnurassaFlowProps } from "@/types";
import { HeaderAndHero, SampleRequestModal } from "../HeaderAndHero";
import { FactBand, DEFAULT_FACT_BAND_ITEMS } from "../FactBand";
import { NextStorySection } from "../NextStorySection";

type PotPhase = "hero" | "scrolling" | "docked";

function easeSmoothScroll(t: number): number {
  const sine = -(Math.cos(Math.PI * t) - 1) / 2;
  return 0.25 * t + 0.75 * sine;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export const AnurassaFlow: React.FC<AnurassaFlowProps> = ({
  brandName = "Anurassaa",
  brandIconUrl = "/images/a_icon.png",
  backgroundImageUrl = "/images/bg_whole.png",
  nextBackgroundImageUrl = "/images/next-bg.png",
  heroImageUrl = "/images/pot1.png",
  factItems = DEFAULT_FACT_BAND_ITEMS,
  onSampleSubmit,
  className = "",
}) => {
  const [isSampleModalOpen, setIsSampleModalOpen] = useState(false);
  const [potPhase, setPotPhase] = useState<PotPhase>("hero");
  const [hasDockedOnce, setHasDockedOnce] = useState(false);
  const [isNextStageActive, setIsNextStageActive] = useState(false);

  const flowRef = useRef<HTMLDivElement | null>(null);
  const heroPotSlotRef = useRef<HTMLDivElement | null>(null);
  const transitionStageRef = useRef<HTMLDivElement | null>(null);
  const bandPotSlotsRef = useRef<(HTMLDivElement | null)[]>([
    null,
    null,
    null,
    null,
  ]);
  const bridgeRef = useRef<HTMLDivElement | null>(null);

  const phaseRef = useRef<PotPhase>("hero");
  const hasDockedRef = useRef<boolean>(false);
  const isNextStageActiveRef = useRef<boolean>(false);
  const smoothProgressRef = useRef<number>(0);
  const smoothRevealRef = useRef<number>(0);
  const lastFrameTimeRef = useRef<number>(0);
  const dockedAtRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);

  // Center slot (copy index 1) in FactBand where pot1 lands before the loop starts
  const CENTER_SLOT_INDEX = 1;

  const registerPotSlotRef = useCallback(
    (copyIdx: number, el: HTMLDivElement | null) => {
      bandPotSlotsRef.current[copyIdx] = el;
    },
    []
  );

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const updateBridge = (now: number) => {
      const flowEl = flowRef.current;
      const heroEl = heroPotSlotRef.current;
      const bridgeEl = bridgeRef.current;
      const stageEl = transitionStageRef.current;

      if (!flowEl || !heroEl) return;

      const dt = lastFrameTimeRef.current
        ? Math.min(0.05, (now - lastFrameTimeRef.current) / 1000)
        : 0.016;
      lastFrameTimeRef.current = now;

      const scrollY =
        window.scrollY ||
        window.pageYOffset ||
        document.documentElement.scrollTop ||
        document.body.scrollTop ||
        0;

      const heroSectionEl = heroEl.closest("section");
      const heroSectionHeight = heroSectionEl?.offsetHeight || window.innerHeight;

      // Sticky stage spans from stageTop (end of Hero) across (stageHeight - viewportHeight)
      const stageTop = stageEl?.offsetTop ?? heroSectionHeight;
      const stageScrollSpan = Math.max(
        1,
        (stageEl?.offsetHeight ?? window.innerHeight * 2.2) - window.innerHeight
      );
      const rawNextReveal = Math.min(
        1,
        Math.max(0, (scrollY - stageTop) / stageScrollSpan)
      );

      // Tight smoothing for silky reversible eclipse expansion & contraction
      const revealSmoothing = 1 - Math.exp(-20 * dt);
      const nextSmoothReveal =
        smoothRevealRef.current +
        (rawNextReveal - smoothRevealRef.current) * revealSmoothing;
      smoothRevealRef.current =
        Math.abs(rawNextReveal - nextSmoothReveal) < 0.0004
          ? rawNextReveal
          : nextSmoothReveal;

      const r = smoothRevealRef.current;
      const easedReveal = easeSmoothScroll(r);
      const eclipseScaleX = lerp(0.98, 1.98, Math.pow(easedReveal, 2.5));
      const eclipseScaleY = lerp(0.32, 2.05, Math.pow(easedReveal, 1.1));
      const eclipseTy = lerp(12, -50, Math.pow(easedReveal, 1.25));
      const eclipseOpacity = r <= 0.002 ? 0 : Math.min(1, r * 6);
      const nextBgAlpha = Math.max(0, Math.min(1, (r - 0.12) / 0.88)) * 0.05;

      flowEl.style.setProperty("--next-reveal", easedReveal.toFixed(4));
      flowEl.style.setProperty("--eclipse-sx", eclipseScaleX.toFixed(4));
      flowEl.style.setProperty("--eclipse-sy", eclipseScaleY.toFixed(4));
      flowEl.style.setProperty("--eclipse-ty", `${eclipseTy.toFixed(2)}dvh`);
      flowEl.style.setProperty("--eclipse-opacity", eclipseOpacity.toFixed(3));
      flowEl.style.setProperty("--next-bg-alpha", nextBgAlpha.toFixed(4));

      const nextActive = r >= 0.3;
      if (nextActive !== isNextStageActiveRef.current) {
        isNextStageActiveRef.current = nextActive;
        setIsNextStageActive(nextActive);
      }

      const isRevealSettling = Math.abs(rawNextReveal - r) > 0.0004;

      if (prefersReducedMotion) {
        if (phaseRef.current !== "hero") {
          phaseRef.current = "hero";
          setPotPhase("hero");
        }
        rafRef.current = isRevealSettling
          ? window.requestAnimationFrame(updateBridge)
          : null;
        return;
      }

      // One-time lock: once pot1 has docked into the Fact Band loop, never return to Hero
      if (hasDockedRef.current) {
        const isCrossfadingOut = now - dockedAtRef.current < 160;
        const chosenSlot = bandPotSlotsRef.current[CENTER_SLOT_INDEX];
        if (isCrossfadingOut && bridgeEl && chosenSlot) {
          const bandRect = chosenSlot.getBoundingClientRect();
          bridgeEl.style.setProperty("--pot-base-w", `${bandRect.width.toFixed(2)}px`);
          bridgeEl.style.setProperty("--pot-base-h", `${bandRect.height.toFixed(2)}px`);
          bridgeEl.style.setProperty("--pot-x", `${bandRect.left.toFixed(2)}px`);
          bridgeEl.style.setProperty("--pot-y", `${bandRect.top.toFixed(2)}px`);
          bridgeEl.style.setProperty("--pot-card-scale", "1");
          bridgeEl.style.setProperty("--pot-deg", "10.3deg");
          bridgeEl.style.setProperty("--pot-scale", "1.17");
          bridgeEl.style.transition = "opacity 0.14s ease-out";
          bridgeEl.style.visibility = "visible";
          bridgeEl.style.opacity = "0";
          rafRef.current = window.requestAnimationFrame(updateBridge);
        } else {
          if (bridgeEl) {
            bridgeEl.style.opacity = "0";
            bridgeEl.style.visibility = "hidden";
          }
          if (isRevealSettling) {
            rafRef.current = window.requestAnimationFrame(updateBridge);
          } else {
            lastFrameTimeRef.current = 0;
            rafRef.current = null;
          }
        }
        return;
      }

      const maxScroll = Math.max(1, heroSectionHeight * 0.78);
      const rawProgress = Math.min(1, Math.max(0, scrollY / maxScroll));

      const smoothing = 1 - Math.exp(-24 * dt);
      const nextSmooth =
        smoothProgressRef.current +
        (rawProgress - smoothProgressRef.current) * smoothing;
      smoothProgressRef.current =
        Math.abs(rawProgress - nextSmooth) < 0.0005 ? rawProgress : nextSmooth;

      const progress = smoothProgressRef.current;

      const chosenSlot = bandPotSlotsRef.current[CENTER_SLOT_INDEX];
      const heroRect = heroEl.getBoundingClientRect();
      const bandRect = chosenSlot ? chosenSlot.getBoundingClientRect() : null;

      let nextPhase: PotPhase = "scrolling";
      if (progress >= 0.994 && rawProgress >= 0.994) {
        nextPhase = "docked";
      } else if (progress <= 0.003 && rawProgress <= 0.003) {
        nextPhase = "hero";
      }

      if (nextPhase !== phaseRef.current) {
        if (nextPhase === "docked") {
          dockedAtRef.current = now;
          hasDockedRef.current = true;
          setHasDockedOnce(true);
        }
        phaseRef.current = nextPhase;
        setPotPhase(nextPhase);
      }

      const nextMaskAlpha =
        nextPhase === "docked" ? 0 : Math.max(0, Math.min(1, 1 - progress / 0.22));
      flowEl.style.setProperty("--wordmark-mask-alpha", nextMaskAlpha.toFixed(3));

      const isCrossfadingOut =
        nextPhase === "docked" && now - dockedAtRef.current < 160;

      let bridgePainted = false;
      if (
        (nextPhase === "scrolling" || isCrossfadingOut) &&
        bridgeEl &&
        bandRect &&
        heroRect.width > 10 &&
        bandRect.width > 10
      ) {
        const t = nextPhase === "docked" ? 1 : easeSmoothScroll(progress);
        const x = lerp(heroRect.left, bandRect.left, t);
        const y = lerp(heroRect.top, bandRect.top, t);
        const initialScale = heroRect.width / bandRect.width;
        const cardScale = lerp(initialScale, 1, t);
        const deg = lerp(0, 10.3, t);
        const innerScale = lerp(1, 1.17, t);

        bridgeEl.style.setProperty("--pot-base-w", `${bandRect.width.toFixed(2)}px`);
        bridgeEl.style.setProperty("--pot-base-h", `${bandRect.height.toFixed(2)}px`);
        bridgeEl.style.setProperty("--pot-x", `${x.toFixed(2)}px`);
        bridgeEl.style.setProperty("--pot-y", `${y.toFixed(2)}px`);
        bridgeEl.style.setProperty("--pot-card-scale", `${cardScale.toFixed(4)}`);
        bridgeEl.style.setProperty("--pot-deg", `${deg.toFixed(3)}deg`);
        bridgeEl.style.setProperty("--pot-scale", `${innerScale.toFixed(4)}`);
        bridgeEl.style.transition =
          nextPhase === "docked" ? "opacity 0.14s ease-out" : "none";
        bridgeEl.style.visibility = "visible";
        bridgeEl.style.opacity = nextPhase === "docked" ? "0" : "1";
        bridgePainted = true;
      }

      if (!bridgePainted && bridgeEl) {
        bridgeEl.style.opacity = "0";
        bridgeEl.style.visibility = "hidden";
      }

      const isStillSettling = Math.abs(rawProgress - progress) > 0.0005;
      if (
        phaseRef.current === "scrolling" ||
        isCrossfadingOut ||
        isStillSettling ||
        isRevealSettling
      ) {
        rafRef.current = window.requestAnimationFrame(updateBridge);
      } else {
        lastFrameTimeRef.current = 0;
        rafRef.current = null;
      }
    };

    const handleScrollOrResize = () => {
      if (rafRef.current === null) {
        lastFrameTimeRef.current = performance.now();
        rafRef.current = window.requestAnimationFrame(updateBridge);
      }
    };

    updateBridge(performance.now());
    window.addEventListener("scroll", handleScrollOrResize, { passive: true });
    window.addEventListener("resize", handleScrollOrResize, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScrollOrResize);
      window.removeEventListener("resize", handleScrollOrResize);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const isPotPermanentlyInFactBand = hasDockedOnce || potPhase === "docked";

  return (
    <main
      ref={flowRef}
      className={`anurassa-flow-root ${
        isNextStageActive ? "anurassa-flow-root--next-active" : ""
      } ${className}`}
      role="main"
    >
      {/* Section 1: 1. Header and hero (Top Half of bg_whole.png) */}
      <div className="anurassa-hero-band">
        <div className="anurassa-bg-slice anurassa-bg-slice--top" aria-hidden="true">
          <Image
            src={backgroundImageUrl}
            alt=""
            fill
            preload
            sizes="100vw"
            quality={75}
            className="anurassa-flow-bg-img"
          />
        </div>

        <HeaderAndHero
          brandName={brandName}
          brandIconUrl={brandIconUrl}
          heroImageUrl={heroImageUrl}
          hideBackground
          hideHeroPot={isPotPermanentlyInFactBand || potPhase !== "hero"}
          isModalOpen={isSampleModalOpen}
          heroPotSlotRef={heroPotSlotRef}
          onOpenSampleModal={() => setIsSampleModalOpen(true)}
        />
      </div>

      {/* Section 2 -> Section 3 Sticky Eclipse Transition Stage */}
      {/* Section 2 & Sticky Eclipse Portal Transition */}
      <div ref={transitionStageRef} className="fb-eclipse-stage">
        <div className="fb-eclipse-sticky">
          {/* Bottom Half of bg_whole.png pinned seamlessly behind Fact Band */}
          <div className="anurassa-bg-slice anurassa-bg-slice--bottom" aria-hidden="true">
            <Image
              src={backgroundImageUrl}
              alt=""
              fill
              loading="eager"
              decoding="async"
              sizes="100vw"
              quality={75}
              className="anurassa-flow-bg-img"
            />
          </div>

          <FactBand
            items={factItems}
            hideBackground
            isMarqueePaused={!hasDockedOnce}
            hiddenPotIndex={isPotPermanentlyInFactBand ? null : CENTER_SLOT_INDEX}
            registerPotSlotRef={registerPotSlotRef}
            onRequestSample={() => setIsSampleModalOpen(true)}
          />

          {/* Soft Feathered Expanding Eclipse Portal revealing Section 3 */}
          <div className="ns-eclipse-dome" aria-hidden="true" />
        </div>
      </div>

      {/* Seamless Fixed 5% next-bg.png Wash (single continuous layer with zero horizontal seam) */}
      <div
        id="next-stage"
        className="ns-wash-overlay ns-wash-overlay--fixed"
        aria-hidden="true"
      >
        <Image
          src={nextBackgroundImageUrl}
          alt=""
          fill
          loading="eager"
          decoding="async"
          sizes="100vw"
          quality={75}
          className="ns-bg-image"
        />
      </div>

      {/* Section 3+: Pulls straight into the rising eclipse so the page is never empty */}
      <NextStorySection onSampleSubmit={onSampleSubmit} />

      {/* GPU-Accelerated Scroll Bridge for one-time pot1 Hero -> Fact Band Center Handoff */}
      <div ref={bridgeRef} className="hh-pot-bridge" aria-hidden="true">
        <Image
          src={heroImageUrl}
          alt=""
          fill
          loading="eager"
          decoding="async"
          sizes="(max-width: 900px) 60vw, 31vw"
          className="hh-pot-bridge-img"
        />
      </div>

      <SampleRequestModal
        isOpen={isSampleModalOpen}
        onClose={() => setIsSampleModalOpen(false)}
        onCustomSubmit={onSampleSubmit}
      />
    </main>
  );
};

export default AnurassaFlow;
