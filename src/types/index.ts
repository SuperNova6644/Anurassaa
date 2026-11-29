import type React from "react";

export type HeroVariant = "editorial" | "compact";

export interface NavLinkItem {
  id: string;
  label: string;
  hoverLabel?: string;
  href: string;
}

export interface SampleRequestFormData {
  fullName: string;
  email: string;
  company?: string;
  sampleType:
    | "clean-protein-isolate"
    | "textured-plant-protein"
    | "rd-formulation-kit"
    | "bulk-commercial"
    | "general";
  quantity: "100g-sample" | "500g-eval" | "2kg-pilot" | "custom";
  notes?: string;
  acceptedPrivacy: boolean;
}

export interface SampleRequestValidationErrors {
  fullName?: string;
  email?: string;
  company?: string;
  sampleType?: string;
  quantity?: string;
  notes?: string;
  acceptedPrivacy?: string;
  general?: string;
}

export interface HeaderAndHeroProps {
  brandName?: string;
  brandIconUrl?: string;
  displayWordmark?: string;
  backgroundImageUrl?: string;
  heroImageUrl?: string;
  heroImageAlt?: string;
  cardItems?: FactBandItem[];
  ctaLabel?: string;
  ctaHoverLabel?: string;
  homeLabel?: string;
  homeHoverLabel?: string;
  contactLabel?: string;
  variant?: HeroVariant;
  enableSampleModal?: boolean;
  enableSoundToggle?: boolean;
  isModalOpen?: boolean;
  hideBackground?: boolean;
  hideHeroPot?: boolean;
  heroPotSlotRef?: React.Ref<HTMLDivElement>;
  onOpenSampleModal?: () => void;
  onSampleSubmit?: (
    data: SampleRequestFormData
  ) => Promise<{ success: boolean; message?: string }>;
  className?: string;
}

export type FactCardVariant = "framed" | "elevated";

export interface FactBandItem {
  id: string;
  title: string;
  fact: string;
  imageUrl: string;
  imageAlt: string;
  aspectWidth: number;
  aspectHeight: number;
  isHeroPot?: boolean;
}

export interface FactBandCardProps {
  item: FactBandItem;
  variant?: FactCardVariant;
  isSelected?: boolean;
  isHiddenForScrollDock?: boolean;
  slotRef?: React.Ref<HTMLDivElement>;
  onSelect?: (item: FactBandItem) => void;
  onHoverChange?: (hovered: boolean) => void;
  className?: string;
}

export interface FactBandProps {
  items?: FactBandItem[];
  backgroundImageUrl?: string;
  hideBackground?: boolean;
  variant?: "marquee" | "grid";
  cardVariant?: FactCardVariant;
  autoScrollSeconds?: number;
  isMarqueePaused?: boolean;
  hiddenPotIndex?: number | null;
  registerPotSlotRef?: (index: number, el: HTMLDivElement | null) => void;
  registerCardSlotRef?: (
    itemId: string,
    index: number,
    el: HTMLDivElement | null
  ) => void;
  onRequestSample?: () => void;
  className?: string;
}

export interface AnurassaFlowProps {
  brandName?: string;
  brandIconUrl?: string;
  backgroundImageUrl?: string;
  nextBackgroundImageUrl?: string;
  heroImageUrl?: string;
  factItems?: FactBandItem[];
  onSampleSubmit?: (
    data: SampleRequestFormData
  ) => Promise<{ success: boolean; message?: string }>;
  className?: string;
}
