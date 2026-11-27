"use client";

import React from "react";
import Image from "next/image";
import { FactBandCardProps } from "@/types";

export const FactBandCard: React.FC<FactBandCardProps> = ({
  item,
  variant = "framed",
  isSelected = false,
  isHiddenForScrollDock = false,
  slotRef,
  onSelect,
  className = "",
}) => {
  const aspectRatioClass =
    item.aspectWidth === 436
      ? "fb-card--ratio-p1"
      : item.aspectWidth === 244
        ? "fb-card--ratio-p2"
        : "fb-card--ratio-square";

  return (
    <div
      ref={slotRef}
      className={`fb-card fb-card--${variant} ${aspectRatioClass} ${
        isHiddenForScrollDock ? "fb-card--dock-hidden" : ""
      } ${isSelected ? "fb-card--selected" : ""} ${className}`}
    >
      <button
        type="button"
        onClick={() => onSelect?.(item)}
        className="fb-card-button"
        aria-expanded={isSelected}
        aria-label={`${item.title}: ${item.fact}`}
      >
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
      </button>
    </div>
  );
};

export default FactBandCard;

