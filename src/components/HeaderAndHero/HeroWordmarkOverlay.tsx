"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { FactBandItem } from "@/types";
import { CurvedArrowIcon } from "./HeroIcons";

export interface HeroWordmarkOverlayProps {
  displayWordmark?: string;
  heroImageUrl?: string;
  heroImageAlt?: string;
  cardItems?: FactBandItem[];
  ctaLabel?: string;
  hideHeroPot?: boolean;
  heroPotSlotRef?: React.Ref<HTMLDivElement>;
}

export const HeroWordmarkOverlay: React.FC<HeroWordmarkOverlayProps> = ({
  displayWordmark = "ANURASSAA",
  heroImageUrl = "/images/pot1.png",
  heroImageAlt = "Expressive oil painting of a terracotta pot filled with golden plant protein grains and soybeans beside a sunlit window",
  cardItems,
  ctaLabel = "Request a sample",
  hideHeroPot = false,
  heroPotSlotRef,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const dragRafRef = useRef<number | null>(null);
  const groupRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    currentX: number;
    currentY: number;
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  }>({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
    currentX: 0,
    currentY: 0,
    minX: -400,
    maxX: 900,
    minY: -220,
    maxY: 360,
  });

  const isDraggingRef = useRef(false);

  useEffect(() => {
    isDraggingRef.current = isDragging;
  }, [isDragging]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let rafId = 0;
    let lastTime = performance.now();
    let currentX = 0;
    let currentY = 0;
    let currentDeg = 0;
    let targetX = (Math.random() * 2 - 1) * 12;
    let targetY = (Math.random() * 2 - 1) * 9;
    let targetDeg = (Math.random() * 2 - 1) * 3.2;
    let nextRetargetAt = lastTime + 2200 + Math.random() * 1400;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (!isDraggingRef.current && !hideHeroPot) {
        if (now >= nextRetargetAt) {
          targetX = (Math.random() * 2 - 1) * 12;
          targetY = (Math.random() * 2 - 1) * 9;
          targetDeg = (Math.random() * 2 - 1) * 3.2;
          nextRetargetAt = now + 2200 + Math.random() * 1600;
        }

        const ease = 1 - Math.exp(-1.7 * dt);
        currentX += (targetX - currentX) * ease;
        currentY += (targetY - currentY) * ease;
        currentDeg += (targetDeg - currentDeg) * ease;

        const canvasEl = groupRef.current?.closest(
          ".hh-hero-canvas"
        ) as HTMLElement | null;
        if (canvasEl) {
          canvasEl.style.setProperty("--pot-idle-x", `${currentX.toFixed(2)}px`);
          canvasEl.style.setProperty("--pot-idle-y", `${currentY.toFixed(2)}px`);
          canvasEl.style.setProperty("--pot-idle-deg", `${currentDeg.toFixed(3)}deg`);
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [hideHeroPot]);

  const applyDragVars = (cardEl: HTMLElement, x: number, y: number) => {
    const canvasEl = cardEl.closest(".hh-hero-canvas") as HTMLElement | null;
    if (!canvasEl) return;
    canvasEl.style.setProperty("--pot-drag-x", `${x.toFixed(2)}px`);
    canvasEl.style.setProperty("--pot-drag-y", `${y.toFixed(2)}px`);
  };

  const scheduleDragVars = (cardEl: HTMLElement, x: number, y: number) => {
    if (dragRafRef.current !== null) return;
    dragRafRef.current = window.requestAnimationFrame(() => {
      dragRafRef.current = null;
      applyDragVars(
        cardEl,
        dragStateRef.current.currentX,
        dragStateRef.current.currentY
      );
    });
    void x;
    void y;
  };

  const computeBounds = (cardEl: HTMLElement) => {
    const canvasEl = cardEl.closest(".hh-hero-canvas") as HTMLElement | null;
    if (!canvasEl) return;
    const canvasRect = canvasEl.getBoundingClientRect();
    const cardRect = cardEl.getBoundingClientRect();
    const baseLeft = cardRect.left - dragStateRef.current.currentX;
    const baseTop = cardRect.top - dragStateRef.current.currentY;
    dragStateRef.current.minX = canvasRect.left - baseLeft;
    dragStateRef.current.maxX = canvasRect.right - cardRect.width - baseLeft;
    dragStateRef.current.minY = canvasRect.top - baseTop;
    dragStateRef.current.maxY = canvasRect.bottom - cardRect.height - baseTop;
  };

  const clampDrag = (x: number, y: number) => {
    const s = dragStateRef.current;
    return {
      x: Math.min(s.maxX, Math.max(s.minX, x)),
      y: Math.min(s.maxY, Math.max(s.minY, y)),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (hideHeroPot) return;
    if (e.button !== 0 && e.pointerType === "mouse") return;
    e.preventDefault();
    computeBounds(e.currentTarget);
    const s = dragStateRef.current;
    s.active = true;
    s.pointerId = e.pointerId;
    s.startX = e.clientX;
    s.startY = e.clientY;
    s.originX = s.currentX;
    s.originY = s.currentY;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const s = dragStateRef.current;
    if (!s.active || s.pointerId !== e.pointerId) return;
    const rawX = s.originX + (e.clientX - s.startX);
    const rawY = s.originY + (e.clientY - s.startY);
    const clamped = clampDrag(rawX, rawY);
    s.currentX = clamped.x;
    s.currentY = clamped.y;
    scheduleDragVars(e.currentTarget, clamped.x, clamped.y);
  };

  const endDrag = (e: React.PointerEvent<HTMLElement>) => {
    const s = dragStateRef.current;
    if (!s.active || s.pointerId !== e.pointerId) return;
    s.active = false;
    s.pointerId = null;
    if (dragRafRef.current !== null) {
      window.cancelAnimationFrame(dragRafRef.current);
      dragRafRef.current = null;
    }
    applyDragVars(e.currentTarget, s.currentX, s.currentY);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDragging(false);
  };

  const handleResetPosition = (cardEl: HTMLElement) => {
    dragStateRef.current.currentX = 0;
    dragStateRef.current.currentY = 0;
    applyDragVars(cardEl, 0, 0);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (hideHeroPot) return;
    const step = e.shiftKey ? 32 : 14;
    let dx = 0;
    let dy = 0;
    if (e.key === "ArrowLeft") dx = -step;
    else if (e.key === "ArrowRight") dx = step;
    else if (e.key === "ArrowUp") dy = -step;
    else if (e.key === "ArrowDown") dy = step;
    else if (e.key === "Enter" || e.key === " " || e.key === "Escape") {
      e.preventDefault();
      handleResetPosition(e.currentTarget);
      return;
    } else {
      return;
    }

    e.preventDefault();
    computeBounds(e.currentTarget);
    const s = dragStateRef.current;
    const clamped = clampDrag(s.currentX + dx, s.currentY + dy);
    s.currentX = clamped.x;
    s.currentY = clamped.y;
    applyDragVars(e.currentTarget, clamped.x, clamped.y);
  };

  return (
    <div ref={groupRef} className="hh-wordmark-group">
      {/* Base Black Wordmark (Figma Container: 1536x202.8 at 192,318) */}
      <div className="hh-wordmark-layer hh-wordmark-layer--black">
        <span className="hh-display-wordmark">{displayWordmark}</span>
      </div>

      {/* Draggable Pre-rotated Artwork Card (Figma Group 3600) */}
      <figure
        ref={heroPotSlotRef}
        tabIndex={hideHeroPot ? -1 : 0}
        role="img"
        aria-roledescription="draggable artwork"
        aria-label="Draggable Anurassaa protein pot painting. Drag across text to invert it white, use arrow keys to move, or double-click to reset."
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onDoubleClick={(e) => handleResetPosition(e.currentTarget)}
        onKeyDown={handleKeyDown}
        className={`hh-painting-card ${isDragging ? "hh-painting-card--dragging" : ""} ${
          hideHeroPot ? "hh-painting-card--floating" : ""
        }`}
      >
        {cardItems && cardItems.length > 0 ? (
          cardItems.map((card) => (
            <span
              key={card.id}
              data-card-id={card.id}
              className={`hh-painting-slot ${
                card.isHeroPot ? "" : "hh-painting-slot--tilted"
              }`}
            >
              <Image
                src={card.imageUrl}
                alt={card.imageAlt}
                fill
                draggable={false}
                sizes="(max-width: 900px) 72vw, 31vw"
                loading="eager"
                className={`hh-painting-image ${
                  card.isHeroPot ? "" : "hh-painting-image--cover"
                }`}
              />
            </span>
          ))
        ) : (
          <Image
            src={heroImageUrl}
            alt={heroImageAlt}
            fill
            draggable={false}
            sizes="(max-width: 900px) 72vw, 31vw"
            loading="eager"
            className="hh-painting-image"
          />
        )}
      </figure>

      {/* Sibling Dynamic Negative Mask (controlled by CSS --wordmark-mask-alpha for zero re-renders) */}
      <div className="hh-painting-mask-counter" aria-hidden="true">
        <div className="hh-negative-unrotate">
          <div className="hh-negative-canvas">
            <div className="hh-wordmark-layer hh-wordmark-layer--white-abs">
              <span className="hh-display-wordmark">{displayWordmark}</span>
            </div>

            <div className="hh-quote-cta-group hh-quote-cta-group--white-abs">
              <div className="hh-staggered-quote hh-staggered-quote--white">
                <span className="hh-quote-line hh-quote-line--1">Changing</span>
                <span className="hh-quote-line hh-quote-line--2">the Input,</span>
                <span className="hh-quote-line hh-quote-line--3">Not</span>
                <span className="hh-quote-line hh-quote-line--4">the</span>
                <span className="hh-quote-line hh-quote-line--5">Outcome</span>
              </div>
              <div className="hh-curved-arrow-wrap hh-curved-arrow-wrap--white">
                <CurvedArrowIcon size={158} className="hh-curved-arrow-svg" />
              </div>
              <div className="hh-cta-wrap">
                <span className="hh-cta-pill hh-cta-pill--white">{ctaLabel}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeroWordmarkOverlay;
