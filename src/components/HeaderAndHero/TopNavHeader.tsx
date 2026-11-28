"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  TEXT_ICON_VARIATIONS,
  SoundEqualizerIcon,
  CloseIcon,
} from "./HeroIcons";

export interface TopNavHeaderProps {
  brandName?: string;
  brandIconUrl?: string;
  homeLabel?: string;
  homeHoverLabel?: string;
  contactLabel?: string;
  enableSoundToggle?: boolean;
  onOpenSampleModal?: () => void;
  isModalOpen?: boolean;
}

export const TopNavHeader: React.FC<TopNavHeaderProps> = ({
  brandName = "Anurassaa",
  brandIconUrl = "/images/a_icon.png",
  homeLabel = "Home",
  homeHoverLabel = "Catalogue",
  contactLabel = "Contact",
  enableSoundToggle = true,
  onOpenSampleModal,
  isModalOpen = false,
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isHomeHovered, setIsHomeHovered] = useState(false);
  const [isContactHovered, setIsContactHovered] = useState(false);
  const [isMenuHovered, setIsMenuHovered] = useState(false);
  const [textIconIdx, setTextIconIdx] = useState(0);
  const [isSoundOn, setIsSoundOn] = useState(true);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  const pickRandomIconIndex = (currentIdx: number) => {
    if (TEXT_ICON_VARIATIONS.length <= 1) return 0;
    let next = Math.floor(Math.random() * TEXT_ICON_VARIATIONS.length);
    if (next === currentIdx) {
      next = (currentIdx + 1) % TEXT_ICON_VARIATIONS.length;
    }
    return next;
  };

  const handleToggleMenu = () => {
    setTextIconIdx((prev) => pickRandomIconIndex(prev));
    setIsMenuOpen((prev) => !prev);
  };

  const handleSwapTextIconOnly = (e: React.MouseEvent) => {
    e.stopPropagation();
    setTextIconIdx((prev) => pickRandomIconIndex(prev));
  };

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isMenuOpen) {
        setIsMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isMenuOpen]);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const handleToggleSound = () => {
    const nextState = !isSoundOn;
    setIsSoundOn(nextState);

    try {
      if (nextState) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (!audioCtxRef.current && AudioCtx) {
          audioCtxRef.current = new AudioCtx();
        }
        const ctx = audioCtxRef.current;
        if (ctx) {
          if (ctx.state === "suspended") {
            ctx.resume().catch(() => {});
          }
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(432, ctx.currentTime);
          gain.gain.setValueAtTime(0.0001, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.025, ctx.currentTime + 0.08);
          gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.55);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.6);
          gainNodeRef.current = gain;
        }
      } else if (audioCtxRef.current && gainNodeRef.current) {
        gainNodeRef.current.gain.setTargetAtTime(
          0.0001,
          audioCtxRef.current.currentTime,
          0.05
        );
      }
    } catch {
      // Audio playback is optional and strictly progressive enhancement
    }
  };

  const ActiveTextIcon =
    TEXT_ICON_VARIATIONS[textIconIdx]?.Component ||
    TEXT_ICON_VARIATIONS[0].Component;

  return (
    <header className="hh-header" role="banner">
      <div className="hh-header-inner">
        {/* Left Navigation Controls */}
        <nav className="hh-header-left" aria-label="Primary navigation">
          <div className="hh-menu-group">
            <button
              type="button"
              onClick={handleToggleMenu}
              onMouseEnter={() => setIsMenuHovered(true)}
              onMouseLeave={() => setIsMenuHovered(false)}
              className="hh-menu-button"
              aria-expanded={isMenuOpen}
              aria-controls="hh-navigation-drawer"
              aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            >
              <span
                className="hh-menu-icon-slot"
                onClick={handleSwapTextIconOnly}
                title={`Current icon: ${TEXT_ICON_VARIATIONS[textIconIdx].label}. Click to randomize icon`}
                aria-hidden="true"
              >
                <ActiveTextIcon size={12} />
              </span>
              <span
                className={`hh-swap-text-viewport ${isMenuHovered ? "hh-swap-text-viewport--hovered" : ""}`}
              >
                <span className="hh-swap-text-track">
                  <span className="hh-swap-text-item">Menu</span>
                  <span className="hh-swap-text-item" aria-hidden="true">
                    Menu
                  </span>
                </span>
              </span>
            </button>
          </div>

          <a
            href="#fact-band"
            className="hh-nav-link hh-nav-link--home"
            onMouseEnter={() => setIsHomeHovered(true)}
            onMouseLeave={() => setIsHomeHovered(false)}
            onFocus={() => setIsHomeHovered(true)}
            onBlur={() => setIsHomeHovered(false)}
            aria-label={`${homeLabel} / ${homeHoverLabel}`}
          >
            <span
              className={`hh-swap-text-viewport ${isHomeHovered ? "hh-swap-text-viewport--hovered" : ""}`}
            >
              <span className="hh-swap-text-track">
                <span className="hh-swap-text-item">{homeLabel}</span>
                <span className="hh-swap-text-item" aria-hidden="true">
                  {homeHoverLabel}
                </span>
              </span>
            </span>
          </a>

          {enableSoundToggle && (
            <button
              type="button"
              onClick={handleToggleSound}
              className="hh-sound-button"
              aria-pressed={isSoundOn}
              aria-label={isSoundOn ? "Mute ambient sound" : "Play ambient chime"}
              title={isSoundOn ? "Sound active" : "Toggle sound"}
            >
              <SoundEqualizerIcon isPlaying={isSoundOn} />
            </button>
          )}
        </nav>

        {/* Center Brand Identity (Figma Frame 49) */}
        <a href="#hero-stage" className="hh-brand-link" aria-label={brandName}>
          <span className="hh-brand-emblem" aria-hidden="true">
            <Image
              src={brandIconUrl}
              alt=""
              width={40}
              height={40}
              loading="eager"
              className="hh-brand-emblem-img"
            />
          </span>
          <span className="hh-brand-title">{brandName}</span>
        </a>

        {/* Right Contact Trigger */}
        <div className="hh-header-right">
          <button
            type="button"
            onClick={onOpenSampleModal}
            onMouseEnter={() => setIsContactHovered(true)}
            onMouseLeave={() => setIsContactHovered(false)}
            onFocus={() => setIsContactHovered(true)}
            onBlur={() => setIsContactHovered(false)}
            className="hh-nav-link hh-contact-btn"
            aria-haspopup="dialog"
            aria-expanded={isModalOpen}
            aria-label="Open contact and sample request form"
          >
            <span
              className={`hh-swap-text-viewport ${isContactHovered ? "hh-swap-text-viewport--hovered" : ""}`}
            >
              <span className="hh-swap-text-track">
                <span className="hh-swap-text-item">{contactLabel}</span>
                <span className="hh-swap-text-item" aria-hidden="true">
                  {contactLabel}
                </span>
              </span>
            </span>
          </button>
        </div>
      </div>

      {/* Accessible Collapsible Navigation Drawer */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            id="hh-navigation-drawer"
            className="hh-nav-drawer hh-nav-drawer--open"
            role="region"
            aria-label="Expanded navigation menu"
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="hh-nav-drawer-card">
              <div className="hh-nav-drawer-header">
                <span className="hh-nav-drawer-kicker">Explore {brandName}</span>
                <button
                  type="button"
                  onClick={() => setIsMenuOpen(false)}
                  className="hh-nav-drawer-close"
                  aria-label="Close navigation menu"
                >
                  <CloseIcon size={18} />
                </button>
              </div>
              <ul className="hh-nav-drawer-list" role="list">
                <li>
                  <a
                    href="#hero-stage"
                    onClick={() => setIsMenuOpen(false)}
                    className="hh-nav-drawer-item"
                  >
                    <span>Home</span>
                    <span className="hh-nav-drawer-meta">Hero Overview</span>
                  </a>
                </li>
                <li>
                  <a
                    href="#fact-band"
                    onClick={() => setIsMenuOpen(false)}
                    className="hh-nav-drawer-item"
                  >
                    <span>Catalogue &amp; Facts</span>
                    <span className="hh-nav-drawer-meta">Clean-Label Protein</span>
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setIsMenuOpen(false);
                      onOpenSampleModal?.();
                    }}
                    className="hh-nav-drawer-item"
                  >
                    <span>Contact &amp; Inquiries</span>
                    <span className="hh-nav-drawer-meta">Formulation Team</span>
                  </button>
                </li>
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default TopNavHeader;

