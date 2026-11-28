"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { FactBandItem, FactBandProps } from "@/types";
import { FactBandCard } from "./FactBandCard";
import { CloseIcon, TEXT_ICON_VARIATIONS } from "../HeaderAndHero/HeroIcons";

export const DEFAULT_FACT_BAND_ITEMS: FactBandItem[] = [
  {
    id: "fact-p1",
    title: "Upcycled Botanical Milling",
    fact: "Gently cold-milled from overlooked plant-protein streams to preserve full amino acid integrity.",
    imageUrl: "/images/p1.png",
    imageAlt:
      "Oil painting of golden legumes spilling from burlap beside a wooden bowl of milled protein",
    aspectWidth: 436,
    aspectHeight: 500,
  },
  {
    id: "fact-pot1",
    title: "Pure Clean-Label Isolate",
    fact: "Zero synthetic binders or masking agents—clean, neutral functionality ready for any recipe.",
    imageUrl: "/images/pot1.png",
    imageAlt:
      "Oil painting of a rustic terracotta pot filled with golden plant protein grains and soybeans",
    aspectWidth: 500,
    aspectHeight: 500,
    isHeroPot: true,
  },
  {
    id: "fact-p3",
    title: "Fine Formulation Powder",
    fact: "Ultra-fine particle dispersion engineered for smooth mouthfeel across dairy alternatives and baked goods.",
    imageUrl: "/images/p3.png",
    imageAlt:
      "Oil painting of fine plant protein powder mounded in a wooden bowl with fresh leaves",
    aspectWidth: 500,
    aspectHeight: 500,
  },
];

export const FactBand: React.FC<FactBandProps> = ({
  items = DEFAULT_FACT_BAND_ITEMS,
  backgroundImageUrl = "/images/bg_whole.png",
  hideBackground = false,
  variant = "marquee",
  cardVariant = "framed",
  autoScrollSeconds = 22,
  isMarqueePaused = false,
  hiddenPotIndex = null,
  registerPotSlotRef,
  registerCardSlotRef,
  onRequestSample,
  className = "",
}) => {
  const [isPaused, setIsPaused] = useState(false);
  const [isDraggingTrack, setIsDraggingTrack] = useState(false);
  const [isPointerInside, setIsPointerInside] = useState(false);
  const [selectedItem, setSelectedItem] = useState<FactBandItem | null>(null);
  const [swapIconIdx, setSwapIconIdx] = useState(1);

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const firstSetRef = useRef<HTMLDivElement | null>(null);
  const localPotSlotRefs = useRef<(HTMLDivElement | null)[]>([
    null,
    null,
    null,
    null,
  ]);
  const dragPillRef = useRef<HTMLDivElement | null>(null);

  // Continuous loop & bidirectional drag state (updated in rAF with zero React re-renders)
  const setWidthRef = useRef<number>(0);
  const baseOffsetRef = useRef<number>(0);
  const scrollDeltaRef = useRef<number>(0);
  const dragVelocityRef = useRef<number>(0);
  const lastFrameRef = useRef<number>(0);
  const pausedRef = useRef<boolean>(false);
  const externalPausedRef = useRef<boolean>(isMarqueePaused);

  const dragStateRef = useRef<{
    pointerId: number | null;
    startX: number;
    lastX: number;
    lastTime: number;
    didDrag: boolean;
    captured: boolean;
  }>({
    pointerId: null,
    startX: 0,
    lastX: 0,
    lastTime: 0,
    didDrag: false,
    captured: false,
  });

  useEffect(() => {
    pausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    externalPausedRef.current = isMarqueePaused;
  }, [isMarqueePaused]);

  const measureGeometry = useCallback(() => {
    const viewportEl = viewportRef.current;
    const setEl = firstSetRef.current;
    const centerPotEl = localPotSlotRefs.current[1];
    if (!viewportEl || !setEl) return;

    const setWidth = setEl.offsetWidth;
    setWidthRef.current = setWidth;

    if (centerPotEl) {
      const targetCenter = viewportEl.clientWidth / 2;
      const potCenter = centerPotEl.offsetLeft + centerPotEl.offsetWidth / 2;
      baseOffsetRef.current = targetCenter - potCenter;
    }
  }, []);

  useEffect(() => {
    if (variant !== "marquee") return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    measureGeometry();

    const ro = new ResizeObserver(() => {
      measureGeometry();
    });
    if (viewportRef.current) ro.observe(viewportRef.current);
    if (firstSetRef.current) ro.observe(firstSetRef.current);

    let rafId = 0;

    const tick = (now: number) => {
      const dt = lastFrameRef.current
        ? Math.min(0.05, (now - lastFrameRef.current) / 1000)
        : 0.016;
      lastFrameRef.current = now;

      const setWidth = setWidthRef.current;
      const trackEl = trackRef.current;

      if (trackEl && setWidth > 0) {
        const shouldAutoAdvance =
          !prefersReducedMotion && !pausedRef.current && !externalPausedRef.current;

        // Continuous auto-scroll never stops on hover OR while dragging
        if (shouldAutoAdvance) {
          const speedPxPerSec = setWidth / Math.max(4, autoScrollSeconds);
          scrollDeltaRef.current -= speedPxPerSec * dt;
        }

        // Apply gentle inertial glide after releasing a drag
        if (!dragStateRef.current.captured && Math.abs(dragVelocityRef.current) > 4) {
          scrollDeltaRef.current += dragVelocityRef.current * dt;
          dragVelocityRef.current *= Math.exp(-6 * dt);
        } else if (!dragStateRef.current.captured) {
          dragVelocityRef.current = 0;
        }

        // Wrap seamlessly across [-setWidth, 0) so both left and right dragging loop infinitely
        while (scrollDeltaRef.current <= -setWidth) {
          scrollDeltaRef.current += setWidth;
        }
        while (scrollDeltaRef.current > 0) {
          scrollDeltaRef.current -= setWidth;
        }

        const totalX = baseOffsetRef.current + scrollDeltaRef.current;
        trackEl.style.transform = `translate3d(${totalX.toFixed(2)}px, 0, 0)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      lastFrameRef.current = 0;
    };
  }, [variant, autoScrollSeconds, measureGeometry]);

  const updateDragPillPosition = (clientX: number, clientY: number) => {
    const viewportEl = viewportRef.current;
    const pillEl = dragPillRef.current;
    if (!viewportEl || !pillEl) return;
    const rect = viewportEl.getBoundingClientRect();
    pillEl.style.setProperty("--drag-pill-x", `${(clientX - rect.left).toFixed(1)}px`);
    pillEl.style.setProperty("--drag-pill-y", `${(clientY - rect.top).toFixed(1)}px`);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (variant !== "marquee") return;
    if (e.button !== 0 && e.pointerType === "mouse") return;
    const ds = dragStateRef.current;
    ds.pointerId = e.pointerId;
    ds.startX = e.clientX;
    ds.lastX = e.clientX;
    ds.lastTime = performance.now();
    ds.didDrag = false;
    ds.captured = false;
    dragVelocityRef.current = 0;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (variant !== "marquee") return;
    updateDragPillPosition(e.clientX, e.clientY);

    const ds = dragStateRef.current;
    if (ds.pointerId !== e.pointerId) return;

    const totalDx = e.clientX - ds.startX;
    if (!ds.captured && Math.abs(totalDx) > 6) {
      ds.captured = true;
      ds.didDrag = true;
      setIsDraggingTrack(true);
      e.currentTarget.setPointerCapture(e.pointerId);
    }

    if (ds.captured) {
      const now = performance.now();
      const dx = e.clientX - ds.lastX;
      const dt = Math.max(0.004, (now - ds.lastTime) / 1000);
      scrollDeltaRef.current += dx;
      dragVelocityRef.current = dx / dt;
      ds.lastX = e.clientX;
      ds.lastTime = now;
    }
  };

  const handlePointerUpOrCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    const ds = dragStateRef.current;
    if (ds.pointerId !== e.pointerId) return;
    ds.pointerId = null;
    if (ds.captured && e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    ds.captured = false;
    setIsDraggingTrack(false);
  };

  const handleClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (dragStateRef.current.didDrag) {
      e.stopPropagation();
      e.preventDefault();
      dragStateRef.current.didDrag = false;
    }
  };

  const pickRandomIcon = (current: number) => {
    let next = Math.floor(Math.random() * TEXT_ICON_VARIATIONS.length);
    if (next === current) {
      next = (current + 1) % TEXT_ICON_VARIATIONS.length;
    }
    return next;
  };

  const handleTogglePause = () => {
    setIsPaused((prev) => !prev);
    setSwapIconIdx((prev) => pickRandomIcon(prev));
  };

  const handleSelectItem = (item: FactBandItem) => {
    setSelectedItem((prev) => (prev?.id === item.id ? null : item));
  };

  const ActiveSwapIcon =
    TEXT_ICON_VARIATIONS[swapIconIdx]?.Component ||
    TEXT_ICON_VARIATIONS[1].Component;

  const trackCopies = variant === "marquee" ? [0, 1, 2, 3] : [0];

  return (
    <section
      id="fact-band"
      className={`fb-root fb-root--${variant} ${
        hideBackground ? "fb-root--transparent" : ""
      } ${className}`}
      aria-label="Anurassaa Ingredient Fact Band"
    >
      {!hideBackground && (
        <div className="fb-bg-layer" aria-hidden="true">
          <Image
            src={backgroundImageUrl}
            alt=""
            fill
            sizes="100vw"
            className="fb-bg-image"
          />
        </div>
      )}

      {/* Continuous Bidirectional Draggable Scroll Track */}
      <div
        ref={viewportRef}
        className={`fb-viewport ${
          isDraggingTrack ? "fb-viewport--dragging" : ""
        }`}
        role="region"
        aria-label="Scrolling showcase of Anurassaa protein ingredients — drag left or right to explore"
        onPointerEnter={(e) => {
          setIsPointerInside(true);
          updateDragPillPosition(e.clientX, e.clientY);
        }}
        onPointerLeave={() => setIsPointerInside(false)}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUpOrCancel}
        onPointerCancel={handlePointerUpOrCancel}
        onClickCapture={handleClickCapture}
        onDragStart={(e) => e.preventDefault()}
      >
        <div
          ref={trackRef}
          className={`fb-track ${
            variant === "marquee" ? "fb-track--js-loop" : "fb-track--grid"
          }`}
        >
          {trackCopies.map((copyIdx) => (
            <div
              key={copyIdx}
              ref={copyIdx === 0 ? firstSetRef : undefined}
              className="fb-track-set"
              aria-hidden={copyIdx > 0 || undefined}
            >
              {items.map((item) => {
                const isPotSlot = Boolean(item.isHeroPot);
                const shouldHideForDock =
                  isPotSlot && hiddenPotIndex !== null && copyIdx === hiddenPotIndex;

                return (
                  <FactBandCard
                    key={`${copyIdx}-${item.id}`}
                    item={item}
                    variant={cardVariant}
                    isSelected={selectedItem?.id === item.id}
                    isHiddenForScrollDock={shouldHideForDock}
                    slotRef={(el) => {
                      if (isPotSlot) {
                        localPotSlotRefs.current[copyIdx] = el;
                        registerPotSlotRef?.(copyIdx, el);
                      }
                      registerCardSlotRef?.(item.id, copyIdx, el);
                    }}
                    onSelect={handleSelectItem}
                  />
                );
              })}
            </div>
          ))}
        </div>

        {/* Floating DRAG badge matching reference */}
        {variant === "marquee" && (
          <div
            ref={dragPillRef}
            className={`fb-drag-pill ${
              isPointerInside && !isMarqueePaused ? "fb-drag-pill--visible" : ""
            }`}
            aria-hidden="true"
          >
            Drag
          </div>
        )}
      </div>

      {/* Minimal Accessible Controls & Active Fact Drawer */}
      <div className="fb-controls-bar">
        {variant === "marquee" && (
          <button
            type="button"
            onClick={handleTogglePause}
            className="fb-control-pill"
            aria-pressed={isPaused}
            aria-label={
              isPaused ? "Resume scrolling showcase" : "Pause scrolling showcase"
            }
          >
            <span className="fb-control-icon" aria-hidden="true">
              <ActiveSwapIcon size={13} />
            </span>
            <span>{isPaused ? "Resume motion" : "Pause motion"}</span>
          </button>
        )}

        {onRequestSample && (
          <button
            type="button"
            onClick={onRequestSample}
            className="fb-control-pill fb-control-pill--accent"
            aria-label="Request a sample from Fact Band"
          >
            <span>Request a sample</span>
          </button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {selectedItem && (
          <motion.div
            key={selectedItem.id}
            className="fb-fact-popover"
            role="dialog"
            aria-label={selectedItem.title}
            initial={{ opacity: 0, y: 14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="fb-fact-popover-header">
              <span className="fb-fact-popover-title">{selectedItem.title}</span>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="fb-fact-popover-close"
                aria-label="Close ingredient fact"
              >
                <CloseIcon size={16} />
              </button>
            </div>
            <p className="fb-fact-popover-text">{selectedItem.fact}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default FactBand;
