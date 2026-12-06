"use client";

import React from "react";
import Image from "next/image";

interface StandPolaroidItem {
  id: string;
  imageSrc: string;
  imageAlt: string;
  title: string;
  description: string;
  tiltDeg: number;
}

const STANDS_POLAROIDS: StandPolaroidItem[] = [
  {
    id: "stand-full-circle",
    imageSrc: "/images/stand-1.jpg",
    imageAlt:
      "Thick impasto oil painting of golden split lentils spilling beside a fine brass flour sieve",
    title: "FULL CIRCLE",
    description:
      "In the old way of living, every part of the harvest was honored for its fullest worth. Anurassaa carries that belief into the modern mill, returning protein once set aside back to the table where it belongs.",
    tiltDeg: -1.6,
  },
  {
    id: "stand-wisdom-of-generations",
    imageSrc: "/images/stand-manuscripts.jpg",
    imageAlt:
      "Thick impasto oil painting of ancient culinary manuscripts, botanical sketches, and terracotta fermentation bowls by candlelight",
    title: "THE WISDOM OF GENERATIONS",
    description:
      "Long before laboratories, kitchens around the world trusted fermentation to transform batters, curds and pickles, slowly and patiently. Anurassaa honors that inherited knowledge, letting an ancient craft meet the needs of today.",
    tiltDeg: 1.4,
  },
  {
    id: "stand-nature-does-the-work",
    imageSrc: "/images/stand-3.jpg",
    imageAlt:
      "Thick impasto oil painting of an artisan bowl filled with velvety ivory plant protein powder beside a carafe of smooth plant milk",
    title: "NATURE DOES THE WORK",
    description:
      "The finest things are often coaxed rather than forced. Given time and the right conditions, living cultures do what harsh chemistry once did, and what remains is pure, gentle and whole.",
    tiltDeg: 1.2,
  },
  {
    id: "stand-patience-over-shortcuts",
    imageSrc: "/images/stand-2.jpg",
    imageAlt:
      "Thick impasto oil painting of glazed earthenware fermentation crocks and an amber vessel surrounded by fresh leaves",
    title: "PATIENCE OVER SHORTCUTS",
    description:
      "Good food has never been rushed. Anurassaa chooses the slower, truer path, trusting that care at every step shows in the final ingredient.",
    tiltDeg: -1.5,
  },
];

export const PolaroidMarquee: React.FC = React.memo(() => (
  <div
    className="nx-polaroid-marquee-viewport"
    role="region"
    aria-label="Continuous showcase of What Anurassaa Stands For"
  >
    <div className="nx-polaroid-marquee-track">
      {[0, 1, 2, 3].map((copyIdx) => (
        <div
          key={copyIdx}
          className="nx-polaroid-marquee-set"
          aria-hidden={copyIdx > 0 || undefined}
        >
          {STANDS_POLAROIDS.map((polaroid) => (
            <figure
              key={`${copyIdx}-${polaroid.id}`}
              className="nx-polaroid-card"
              style={
                {
                  "--polaroid-tilt": `${polaroid.tiltDeg}deg`,
                } as React.CSSProperties
              }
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
                    sizes="(max-width: 900px) 78vw, 360px"
                    className="nx-polaroid-img"
                  />
                </div>
                <figcaption className="nx-polaroid-caption">
                  <h3 className="nx-polaroid-title">{polaroid.title}</h3>
                  <p className="nx-polaroid-description">
                    {polaroid.description}
                  </p>
                </figcaption>
              </div>
            </figure>
          ))}
        </div>
      ))}
    </div>
  </div>
));

PolaroidMarquee.displayName = "PolaroidMarquee";
