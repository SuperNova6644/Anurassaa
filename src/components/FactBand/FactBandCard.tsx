"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { FactBandCardProps } from "@/types";

export const FactBandCard: React.FC<FactBandCardProps> = React.memo(({
  item,
  variant = "framed",
  isSelected = false,
  isHiddenForScrollDock = false,
  slotRef,
  onSelect,
  onHoverChange,
  className = "",
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const isFlipped = isSelected || isHovered;
  const [showFrontImage, setShowFrontImage] = useState(!isFlipped);
  const showFrontRef = useRef(!isFlipped);

  const aspectRatioClass =
    item.aspectWidth === 436 ? "fb-card--ratio-p1" : "fb-card--ratio-square";

  const handleHover = (hovered: boolean) => {
    setIsHovered((prev) => {
      if (prev === hovered) return prev;
      onHoverChange?.(hovered);
      return hovered;
    });
  };

  return (
    <div
      ref={slotRef}
      className={`fb-card fb-card--${variant} ${aspectRatioClass} ${isHiddenForScrollDock ? "fb-card--dock-hidden" : ""
        } ${isFlipped ? "fb-card--selected" : ""} ${className}`}
    >
      <button
        type="button"
        onClick={() => onSelect?.(item)}
        onPointerEnter={(e) => {
          if (e.pointerType !== "touch") {
            handleHover(true);
          }
        }}
        onPointerLeave={(e) => {
          if (e.pointerType !== "touch") {
            handleHover(false);
          }
        }}
        className="fb-card-button"
        aria-pressed={isSelected}
        aria-label={`${item.title}: ${item.fact}`}
      >
        <motion.span
          className="fb-card-flip-inner"
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          onUpdate={(latest) => {
            const rot =
              typeof latest.rotateY === "number"
                ? latest.rotateY
                : parseFloat(String(latest.rotateY ?? 0));
            const shouldShowFront = Number.isNaN(rot) ? !isFlipped : rot < 90;
            if (shouldShowFront !== showFrontRef.current) {
              showFrontRef.current = shouldShowFront;
              setShowFrontImage(shouldShowFront);
            }
          }}
        >
          {showFrontImage && (
            <span className="fb-card-face fb-card-face--front">
              <span className="fb-card-media">
                <Image
                  src={item.imageUrl}
                  alt={item.imageAlt}
                  fill
                  draggable={false}
                  loading="eager"
                  decoding="async"
                  sizes="(max-width: 900px) 60vw, 27vw"
                  className={`fb-card-img ${item.isHeroPot ? "fb-card-img--upright-pot" : ""}`}
                />
              </span>
            </span>
          )}

          <span
            className="fb-card-face fb-card-face--back"
            aria-hidden={!isFlipped}
          >
            <span className="fb-card-glass">
              <span className="fb-card-back-top">
                <span className="fb-card-back-kicker">Anurassaa</span>
                <span className="fb-card-back-title">{item.title}</span>
              </span>
              <span className="fb-card-back-fact">{item.fact}</span>
              <span className="fb-card-back-hint">Move away or click</span>
            </span>
          </span>
        </motion.span>
      </button>
    </div>
  );
});

FactBandCard.displayName = "FactBandCard";

export default FactBandCard;

