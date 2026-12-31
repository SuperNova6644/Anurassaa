"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { CloseIcon } from "../HeaderAndHero/HeroIcons";
import { SampleRequestFormData } from "@/types";
import { SITE_CONTACT } from "@/lib/site";

const ROLE_OPTIONS = ["customer", "consumer", "investor"] as const;
const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const PHONE_CHARS_REGEX = /^[+\d\s().-]+$/;

export interface ConnectFormCardProps {
  onSampleSubmit?: (
    data: SampleRequestFormData
  ) => Promise<{ success: boolean; message?: string }>;
}

export const ConnectFormCard: React.FC<ConnectFormCardProps> = React.memo(
  ({ onSampleSubmit }) => {
    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [selectedRole, setSelectedRole] = useState<string>("customer");
    const [interest, setInterest] = useState("");
    const [website, setWebsite] = useState("");
    const [formError, setFormError] = useState<string | null>(null);
    const [formSuccess, setFormSuccess] = useState<string | null>(null);
    const [isSubmittedFlipped, setIsSubmittedFlipped] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const formLoadedAtRef = useRef<number>(0);
    const convFormRef = useRef<HTMLFormElement | null>(null);
    const convEnvelopeRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
      formLoadedAtRef.current = Date.now();
    }, []);

    useEffect(() => {
      if (convFormRef.current) {
        convFormRef.current.inert = isSubmittedFlipped;
      }
      if (convEnvelopeRef.current) {
        convEnvelopeRef.current.inert = !isSubmittedFlipped;
      }
    }, [isSubmittedFlipped]);

    const handleInquirySubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setFormError(null);
      setFormSuccess(null);

      if (fullName.trim().length < 2) {
        setFormError("Please enter your name (at least 2 characters).");
        return;
      }
      if (!EMAIL_REGEX.test(email.trim())) {
        setFormError("Please enter a valid email address.");
        return;
      }
      const trimmedPhone = phone.trim();
      if (
        trimmedPhone &&
        (!PHONE_CHARS_REGEX.test(trimmedPhone) ||
          trimmedPhone.replace(/\D/g, "").length < 7)
      ) {
        setFormError("Please enter a valid phone number.");
        return;
      }

      const payload: SampleRequestFormData = {
        fullName: fullName.trim(),
        email: email.trim(),
        company: selectedRole,
        sampleType: "clean-protein-isolate",
        quantity: "100g-sample",
        notes: [
          trimmedPhone ? `Phone: ${trimmedPhone}` : "",
          interest.trim() ? `Formulating on: ${interest.trim()}` : "",
        ]
          .filter(Boolean)
          .join(" | "),
        acceptedPrivacy: true,
      };

      setIsSubmitting(true);
      try {
        if (onSampleSubmit) {
          const res = await onSampleSubmit(payload);
          if (!res.success) {
            setFormError(res.message || "Could not submit your inquiry.");
            return;
          }
        } else {
          const res = await fetch("/api/sample-request", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ...payload,
              website,
              formLoadedAt: formLoadedAtRef.current,
            }),
          });
          const data = await res.json();
          if (!res.ok || !data.success) {
            setFormError(data.message || "Please check your details and try again.");
            return;
          }
        }

        setFormSuccess("Thank you, our formulation team will respond shortly.");
        setIsSubmittedFlipped(true);
        setFullName("");
        setEmail("");
        setPhone("");
        setInterest("");
        setWebsite("");
      } catch {
        setFormError("Network error while sending request. Please try again.");
      } finally {
        setIsSubmitting(false);
      }
    };

    const handleFlipBackToForm = () => {
      setIsSubmittedFlipped(false);
      setFormSuccess(null);
      setFormError(null);
      formLoadedAtRef.current = Date.now();
    };

    return (
      <div id="inquiry-form" className="nx-conv-flip-stage">
        <motion.div
          className="nx-conv-flip-inner"
          animate={{ rotateY: isSubmittedFlipped ? 180 : 0 }}
          transition={{ duration: 0.78, ease: [0.22, 1, 0.36, 1] }}
        >
          <form
            ref={convFormRef}
            className={`nx-conv-form nx-conv-face nx-conv-face--front ${isSubmittedFlipped ? "nx-conv-face--inactive" : ""
              }`}
            onSubmit={handleInquirySubmit}
            aria-hidden={isSubmittedFlipped}
            noValidate
          >
            <div className="nx-conv-sentence">
              {/* Hidden honeypot field to catch spam bots without bothering real users */}
              <input
                type="text"
                name="website"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                style={{
                  position: "absolute",
                  left: "-9999px",
                  width: 1,
                  height: 1,
                  opacity: 0,
                  pointerEvents: "none",
                }}
              />
              <div className="nx-conv-line">
                <span>Hello! My name is</span>
                <input
                  type="text"
                  aria-label="Your name"
                  placeholder="type..."
                  maxLength={100}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="nx-inline-input nx-inline-input--md"
                />
                <span>, this is my email</span>
                <input
                  type="email"
                  aria-label="Your email"
                  placeholder="type..."
                  maxLength={120}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="nx-inline-input nx-inline-input--fill"
                />
              </div>

              <div className="nx-conv-line">
                <span>and my phone number</span>
                <input
                  type="tel"
                  aria-label="Your phone number"
                  placeholder="type..."
                  maxLength={32}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="nx-inline-input nx-inline-input--fill"
                />
              </div>

              <div className="nx-conv-line">
                <span>I am a</span>
                <span className="nx-role-group" role="radiogroup" aria-label="Your role">
                  {ROLE_OPTIONS.map((role) => (
                    <button
                      key={role}
                      type="button"
                      role="radio"
                      aria-checked={selectedRole === role}
                      onClick={() => setSelectedRole(role)}
                      className={`nx-role-chip ${selectedRole === role ? "nx-role-chip--active" : ""
                        }`}
                    >
                      <span className="nx-role-radio" aria-hidden="true" />
                      <span>{role}</span>
                    </button>
                  ))}
                </span>
              </div>

              <div className="nx-conv-line">
                <span>I am interested in discussing</span>
                <input
                  type="text"
                  aria-label="Topic you are interested in discussing"
                  placeholder="type..."
                  maxLength={400}
                  value={interest}
                  onChange={(e) => setInterest(e.target.value)}
                  className="nx-inline-input nx-inline-input--fill"
                />
              </div>
            </div>

            <AnimatePresence>
              {formError && (
                <motion.p
                  className="nx-form-feedback nx-form-feedback--error"
                  role="alert"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                >
                  {formError}
                  <button
                    type="button"
                    onClick={() => setFormError(null)}
                    className="nx-feedback-close"
                    aria-label="Dismiss error"
                  >
                    <CloseIcon size={12} />
                  </button>
                </motion.p>
              )}

              {formSuccess && (
                <motion.p
                  className="nx-form-feedback nx-form-feedback--ok"
                  role="status"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                >
                  {formSuccess}
                </motion.p>
              )}
            </AnimatePresence>

            <div className="nx-conv-bottom-row">
              <div className="nx-conv-legal">
                <p className="nx-legal-note">
                  By clicking the button, you agree to discover
                  <br />
                  market{" "}
                  <a href="#terms" onClick={(e) => e.preventDefault()}>
                    Terms of Use
                  </a>{" "}
                  and{" "}
                  <a href="#privacy" onClick={(e) => e.preventDefault()}>
                    Privacy Policy
                  </a>
                  .
                </p>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="nx-send-btn"
                >
                  {isSubmitting ? "SENDING..." : "SUBMIT"}
                </button>
              </div>

              <div className="nx-direct-contact">
                <div className="nx-contact-block">
                  <span className="nx-contact-kicker">PHONE</span>
                  <a href={SITE_CONTACT.phoneHref} className="nx-contact-val">
                    {SITE_CONTACT.phone}
                  </a>
                </div>
                <div className="nx-contact-block">
                  <span className="nx-contact-kicker">EMAIL</span>
                  <a href={`mailto:${SITE_CONTACT.email}`} className="nx-contact-val">
                    {SITE_CONTACT.email}
                  </a>
                </div>
              </div>
            </div>
          </form>

          <div
            ref={convEnvelopeRef}
            className={`nx-conv-envelope nx-conv-face nx-conv-face--back ${isSubmittedFlipped ? "" : "nx-conv-face--inactive"
              }`}
            aria-hidden={!isSubmittedFlipped}
          >
            <Image
              src="/images/envelope-hands.jpg"
              alt=""
              fill
              sizes="(max-width: 1100px) 92vw, 1020px"
              className="nx-envelope-bg-img"
            />
            <div className="nx-envelope-veil" aria-hidden="true" />

            {/* Subtle envelope flap fold lines converging behind the wax seal */}
            <svg
              viewBox="0 0 1020 340"
              preserveAspectRatio="none"
              className="nx-envelope-flap-svg"
              aria-hidden="true"
            >
              <path
                d="M0 0 L44 52 L510 176 L976 52 L1020 0"
                fill="rgba(255, 255, 255, 0.08)"
                stroke="rgba(90, 82, 72, 0.24)"
                strokeWidth="1.2"
              />
            </svg>

            <div className="nx-envelope-seal-wrap">
              <Image
                src="/images/anurassaa-seal.png"
                alt="Anurassaa red wax seal"
                width={156}
                height={156}
                className="nx-envelope-seal-img"
              />
            </div>

            <div className="nx-envelope-center">
              <p className="nx-envelope-thanks">
                Thank you.
                <br />
                The Anurassaa team will be in
                <br />
                touch about your sample.
              </p>

              <button
                type="button"
                onClick={handleFlipBackToForm}
                tabIndex={isSubmittedFlipped ? 0 : -1}
                className="nx-envelope-reset-btn"
              >
                SEND AGAIN
              </button>
            </div>

            <div className="nx-envelope-footer">
              <div className="nx-envelope-meta nx-envelope-meta--left">
                <span>Anurassaa</span>
                <span>Changing the Input, Not the Outcome.</span>
              </div>
              <div className="nx-envelope-meta nx-envelope-meta--right">
                <span>USA</span>
                <span>anurassaa.com</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }
);

ConnectFormCard.displayName = "ConnectFormCard";
