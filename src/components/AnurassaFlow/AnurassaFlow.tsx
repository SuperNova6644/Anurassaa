"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import Lenis from "lenis";
import { MotionConfig } from "framer-motion";
import { AnurassaFlowProps, FactBandItem } from "@/types";
import { HeaderAndHero, SampleRequestModal } from "../HeaderAndHero";
import { FactBand, DEFAULT_FACT_BAND_ITEMS } from "../FactBand";
import { NextStorySection } from "../NextStorySection";

type BridgeStage = "hero" | "scrolling" | "docked";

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
  const [isMarqueePaused, setIsMarqueePaused] = useState(true);
  const [isNextStageActive, setIsNextStageActive] = useState(false);

  const flowRef = useRef<HTMLDivElement | null>(null);
  const heroPotSlotRef = useRef<HTMLDivElement | null>(null);
  const transitionStageRef = useRef<HTMLDivElement | null>(null);
  const bandCardSlotsRef = useRef<Record<string, (HTMLDivElement | null)[]>>({});
  const hiddenSlotElRef = useRef<HTMLDivElement | null>(null);
  const bridgeRef = useRef<HTMLDivElement | null>(null);

  const firstIdx = Math.max(
    0,
    factItems.findIndex((item) => item.isHeroPot)
  );
  const initialCard = factItems[firstIdx] ?? DEFAULT_FACT_BAND_ITEMS[1];

  const CENTER_SLOT_INDEX = 1;

  const activeFlightRef = useRef<{ card: FactBandItem; copyIdx: number }>({
    card: initialCard,
    copyIdx: CENTER_SLOT_INDEX,
  });
  const stageRef = useRef<BridgeStage>("hero");
  const isNextStageActiveRef = useRef<boolean>(false);
  const isMarqueePausedRef = useRef<boolean>(true);
  const smoothProgressRef = useRef<number>(0);
  const smoothRevealRef = useRef<number>(0);
  const lastFrameTimeRef = useRef<number>(0);
  const dockedAtRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const onScrollSyncRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", () => {
      onScrollSyncRef.current?.();
    });

    const handleAnchorClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest(
        'a[href^="#"]'
      ) as HTMLAnchorElement | null;
      if (!target) return;
      const hash = target.getAttribute("href");
      if (!hash || hash === "#") return;
      const dest =
        hash === "#fact-band" && transitionStageRef.current
          ? transitionStageRef.current
          : document.querySelector(hash);
      if (dest instanceof HTMLElement) {
        e.preventDefault();
        lenis.scrollTo(dest, { duration: 1.15 });
      }
    };

    document.addEventListener("click", handleAnchorClick);

    let lenisRaf = 0;
    const onRaf = (time: number) => {
      lenis.raf(time);
      lenisRaf = window.requestAnimationFrame(onRaf);
    };
    lenisRaf = window.requestAnimationFrame(onRaf);

    return () => {
      window.cancelAnimationFrame(lenisRaf);
      document.removeEventListener("click", handleAnchorClick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (isSampleModalOpen) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [isSampleModalOpen]);

  const scrollToInquiryForm = useCallback(() => {
    const formEl = document.getElementById("inquiry-form");
    if (!formEl) return;
    if (lenisRef.current) {
      const centerOffset = -Math.max(0, (window.innerHeight - formEl.offsetHeight) / 2);
      lenisRef.current.scrollTo(formEl, { duration: 1.15, offset: centerOffset });
    } else {
      formEl.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, []);

  const registerCardSlotRef = useCallback(
    (itemId: string, copyIdx: number, el: HTMLDivElement | null) => {
      if (!bandCardSlotsRef.current[itemId]) {
        bandCardSlotsRef.current[itemId] = [null, null, null, null];
      }
      bandCardSlotsRef.current[itemId][copyIdx] = el;
    },
    []
  );

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const syncHiddenFactSlot = (slotToHide: HTMLDivElement | null) => {
      const prevEl = hiddenSlotElRef.current;
      if (prevEl && prevEl !== slotToHide) {
        prevEl.removeAttribute("data-bridge-hidden");
      }
      if (slotToHide && slotToHide.getAttribute("data-bridge-hidden") !== "true") {
        slotToHide.setAttribute("data-bridge-hidden", "true");
      }
      hiddenSlotElRef.current = slotToHide;
    };

    const setMarqueePaused = (paused: boolean) => {
      if (isMarqueePausedRef.current !== paused) {
        isMarqueePausedRef.current = paused;
        setIsMarqueePaused(paused);
      }
    };

    const findBestCenteredCard = (): { card: FactBandItem; copyIdx: number } => {
      const vpCenter = (window.innerWidth || 1280) / 2;
      let bestCard = initialCard;
      let bestCopy = CENTER_SLOT_INDEX;
      let bestDist = Number.POSITIVE_INFINITY;

      for (const card of factItems) {
        const copies = bandCardSlotsRef.current[card.id];
        if (!copies) continue;
        for (let i = 0; i < copies.length; i += 1) {
          const el = copies[i];
          if (!el) continue;
          const rect = el.getBoundingClientRect();
          if (rect.width <= 0) continue;
          const dist = Math.abs(rect.left + rect.width / 2 - vpCenter);
          if (dist < bestDist) {
            bestDist = dist;
            bestCard = card;
            bestCopy = i;
          }
        }
      }

      return { card: bestCard, copyIdx: bestCopy };
    };

    const getSlotEl = (itemId: string, copyIdx: number): HTMLDivElement | null => {
      return bandCardSlotsRef.current[itemId]?.[copyIdx] ?? null;
    };

    const paintBridgeCard = (
      bridgeEl: HTMLDivElement,
      cardId: string,
      isHeroPot: boolean,
      heroRect: DOMRect,
      bandRect: DOMRect,
      t: number,
      fadeOut: boolean
    ) => {
      const x = lerp(heroRect.left, bandRect.left, t);
      const y = lerp(heroRect.top, bandRect.top, t);
      const scaleX = lerp(heroRect.width / bandRect.width, 1, t);
      const scaleY = lerp(heroRect.height / bandRect.height, 1, t);
      const deg = isHeroPot ? lerp(0, 10.3, t) : lerp(-10.3, 0, t);
      const innerScale = isHeroPot ? lerp(1, 1.17, t) : lerp(0.86, 1, t);

      bridgeEl.dataset.activeCard = cardId;
      bridgeEl.style.setProperty("--pot-base-w", `${bandRect.width.toFixed(2)}px`);
      bridgeEl.style.setProperty("--pot-base-h", `${bandRect.height.toFixed(2)}px`);
      bridgeEl.style.setProperty("--pot-x", `${x.toFixed(2)}px`);
      bridgeEl.style.setProperty("--pot-y", `${y.toFixed(2)}px`);
      bridgeEl.style.setProperty("--pot-card-sx", `${scaleX.toFixed(4)}`);
      bridgeEl.style.setProperty("--pot-card-sy", `${scaleY.toFixed(4)}`);
      bridgeEl.style.setProperty("--pot-deg", `${deg.toFixed(3)}deg`);
      bridgeEl.style.setProperty("--pot-scale", `${innerScale.toFixed(4)}`);
      bridgeEl.style.transition = fadeOut ? "opacity 0.14s ease-out" : "none";
      bridgeEl.style.visibility = "visible";
      bridgeEl.style.opacity = fadeOut ? "0" : "1";
    };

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
        flowEl.dataset.heroCard = initialCard.id;
        flowEl.dataset.heroHidden = "false";
        syncHiddenFactSlot(null);
        setMarqueePaused(true);
        rafRef.current = isRevealSettling
          ? window.requestAnimationFrame(updateBridge)
          : null;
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

      let nextStage: BridgeStage = "scrolling";
      if (progress >= 0.994 && rawProgress >= 0.994) {
        nextStage = "docked";
      } else if (progress <= 0.003 && rawProgress <= 0.003) {
        nextStage = "hero";
      }

      const prevStage = stageRef.current;
      if (nextStage !== prevStage) {
        if (nextStage === "docked") {
          dockedAtRef.current = now;
          setMarqueePaused(false);
        } else {
          if (prevStage === "docked") {
            // Returning from Page 2 to Page 1: pick the single card currently centered in FactBand
            activeFlightRef.current = findBestCenteredCard();
          } else if (nextStage === "hero" && prevStage === "scrolling") {
            dockedAtRef.current = now;
          }
          setMarqueePaused(true);
        }
        stageRef.current = nextStage;
      }

      const { card, copyIdx } = activeFlightRef.current;
      const slotEl = getSlotEl(card.id, copyIdx);

      flowEl.dataset.heroCard = card.id;
      flowEl.dataset.heroHidden = nextStage === "hero" ? "false" : "true";

      const maskAlpha =
        nextStage === "docked" ? 0 : Math.max(0, Math.min(1, 1 - progress / 0.22));
      flowEl.style.setProperty("--wordmark-mask-alpha", maskAlpha.toFixed(3));

      if (nextStage === "docked") {
        syncHiddenFactSlot(null);
      } else {
        syncHiddenFactSlot(slotEl);
      }

      const isCrossfadingOut =
        (nextStage === "docked" || nextStage === "hero") &&
        now - dockedAtRef.current < 160;

      let bridgePainted = false;
      if ((nextStage === "scrolling" || isCrossfadingOut) && bridgeEl && slotEl) {
        const rawHeroRect = heroEl.getBoundingClientRect();
        const unrotatedW = heroEl.offsetWidth || rawHeroRect.width;
        const unrotatedH = heroEl.offsetHeight || rawHeroRect.height;
        const heroRect = new DOMRect(
          rawHeroRect.left + (rawHeroRect.width - unrotatedW) / 2,
          rawHeroRect.top + (rawHeroRect.height - unrotatedH) / 2,
          unrotatedW,
          unrotatedH
        );
        const bandRect = slotEl.getBoundingClientRect();

        if (heroRect.width > 10 && bandRect.width > 10) {
          const t =
            nextStage === "docked"
              ? 1
              : nextStage === "hero"
                ? 0
                : easeSmoothScroll(progress);
          paintBridgeCard(
            bridgeEl,
            card.id,
            Boolean(card.isHeroPot),
            heroRect,
            bandRect,
            t,
            nextStage !== "scrolling"
          );
          bridgePainted = true;
        }
      }

      if (!bridgePainted && bridgeEl) {
        bridgeEl.style.opacity = "0";
        bridgeEl.style.visibility = "hidden";
      }

      const isStillSettling = Math.abs(rawProgress - progress) > 0.0005;
      if (
        nextStage === "scrolling" ||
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

    onScrollSyncRef.current = handleScrollOrResize;
    updateBridge(performance.now());
    window.addEventListener("scroll", handleScrollOrResize, { passive: true });
    window.addEventListener("resize", handleScrollOrResize, { passive: true });

    return () => {
      onScrollSyncRef.current = null;
      window.removeEventListener("scroll", handleScrollOrResize);
      window.removeEventListener("resize", handleScrollOrResize);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [factItems, initialCard]);

  return (
    <MotionConfig reducedMotion="user">
      <main
        ref={flowRef}
        data-hero-card={initialCard.id}
        data-hero-hidden="false"
        className={`anurassa-flow-root ${isNextStageActive ? "anurassa-flow-root--next-active" : ""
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
            cardItems={factItems}
            hideBackground
            hideHeroPot={false}
            isModalOpen={isSampleModalOpen}
            heroPotSlotRef={heroPotSlotRef}
            onOpenSampleModal={scrollToInquiryForm}
          />
        </div>

        {/* Section 2 -> Section 3 Sticky Eclipse Transition Stage */}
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
              isMarqueePaused={isMarqueePaused}
              registerCardSlotRef={registerCardSlotRef}
              onRequestSample={scrollToInquiryForm}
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
        <NextStorySection
          onSampleSubmit={onSampleSubmit}
          onRequestSample={scrollToInquiryForm}
        />

        {/* GPU-Accelerated Bidirectional Scroll Bridge for Hero <-> Fact Band Card Handoff */}
        <div
          ref={bridgeRef}
          data-active-card={initialCard.id}
          className="hh-pot-bridge"
          aria-hidden="true"
        >
          {factItems.map((card) => (
            <span
              key={card.id}
              data-card-id={card.id}
              className="hh-pot-bridge-layer"
            >
              <Image
                src={card.imageUrl}
                alt=""
                fill
                loading="eager"
                decoding="async"
                sizes="(max-width: 900px) 60vw, 31vw"
                className={`hh-pot-bridge-img ${card.isHeroPot ? "" : "hh-pot-bridge-img--cover"
                  }`}
              />
            </span>
          ))}
        </div>

        <SampleRequestModal
          isOpen={isSampleModalOpen}
          onClose={() => setIsSampleModalOpen(false)}
          onCustomSubmit={onSampleSubmit}
        />
      </main>
    </MotionConfig>
  );
};

export default AnurassaFlow;
