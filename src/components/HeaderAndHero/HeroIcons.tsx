import React from "react";

export interface HeroSvgProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
  className?: string;
}

export const CheckIcon: React.FC<HeroSvgProps> = ({
  size = 18,
  className = "",
  ...props
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
    {...props}
  >
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

export const CloseIcon: React.FC<HeroSvgProps> = ({
  size = 18,
  className = "",
  ...props
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
    {...props}
  >
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

export const SparkleIcon: React.FC<HeroSvgProps> = ({
  size = 16,
  className = "",
  ...props
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
    {...props}
  >
    <path d="M12 2L13.8 8.2L20 10L13.8 11.8L12 18L10.2 11.8L4 10L10.2 8.2L12 2Z" />
  </svg>
);

/** Small circular dot icon matching the Figma Menu button bullet */
export const DotMenuIcon: React.FC<HeroSvgProps> = ({
  size = 11,
  className = "",
  ...props
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 12 12"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
    {...props}
  >
    <circle cx="6" cy="6" r="4.5" fill="currentColor" />
  </svg>
);

/** Botanical leaf outline icon for random text-icon swapping */
export const LeafSwapIcon: React.FC<HeroSvgProps> = ({
  size = 14,
  className = "",
  ...props
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
    {...props}
  >
    <path
      d="M13.5 2.5C8 2.5 3.5 5.8 3.5 11.5C3.5 12.2 3.6 12.8 3.8 13.4C9.5 13.4 13.5 9.2 13.5 2.5Z"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinejoin="round"
    />
    <path
      d="M2.5 13.5L9.5 6.5"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
    />
  </svg>
);

/** Sprout icon variation for random text-icon swapping */
export const SproutSwapIcon: React.FC<HeroSvgProps> = ({
  size = 14,
  className = "",
  ...props
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
    {...props}
  >
    <path d="M8 14V7" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    <path
      d="M8 9C5 8.5 3 6.2 3.5 4C6 3.8 7.8 6 8 9Z"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    <path
      d="M8 7.5C11 7 13 4.8 12.5 2.5C10 2.5 8.2 4.8 8 7.5Z"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
  </svg>
);

/** Diamond / botanical star icon variation for random text-icon swapping */
export const StarSwapIcon: React.FC<HeroSvgProps> = ({
  size = 14,
  className = "",
  ...props
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
    {...props}
  >
    <path
      d="M8 1.5L9.6 6.4L14.5 8L9.6 9.6L8 14.5L6.4 9.6L1.5 8L6.4 6.4L8 1.5Z"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
  </svg>
);

/** Concentric ring icon variation for random text-icon swapping */
export const RingSwapIcon: React.FC<HeroSvgProps> = ({
  size = 14,
  className = "",
  ...props
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
    {...props}
  >
    <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.25" />
    <circle cx="8" cy="8" r="2.2" fill="currentColor" />
  </svg>
);

export const TEXT_ICON_VARIATIONS = [
  { id: "dot", label: "Dot", Component: DotMenuIcon },
  { id: "leaf", label: "Botanical Leaf", Component: LeafSwapIcon },
  { id: "sprout", label: "Botanical Sprout", Component: SproutSwapIcon },
  { id: "star", label: "Botanical Star", Component: StarSwapIcon },
  { id: "ring", label: "Seed Ring", Component: RingSwapIcon },
] as const;

/**
 * Curved hand-drawn dashed arrow matching Figma Group 3598 -> Icon (158.44x158.44)
 * sweeps from the bottom of "Outcome" down-right to the "Request a sample" pill.
 */
export const CurvedArrowIcon: React.FC<HeroSvgProps> = ({
  size = 158,
  className = "",
  ...props
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 160 160"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
    {...props}
  >
    <path
      d="M22 14C20 76 58 124 134 132"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
    />
    <path
      d="M125 124.5L135.5 132.2L124.5 139"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** 3-bar sound equalizer matching Figma "Button - sound button" */
export const SoundEqualizerIcon: React.FC<{ isPlaying: boolean }> = ({
  isPlaying,
}) => (
  <span
    className={`hh-sound-bars ${isPlaying ? "hh-sound-bars--active" : ""}`}
    aria-hidden="true"
  >
    <span className="hh-sound-bar hh-sound-bar--1" />
    <span className="hh-sound-bar hh-sound-bar--2" />
    <span className="hh-sound-bar hh-sound-bar--3" />
  </span>
);

