"use client";

import React, { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  SampleRequestFormData,
  SampleRequestValidationErrors,
} from "@/types";
import { CheckIcon, CloseIcon, SparkleIcon } from "./HeroIcons";

export interface SampleRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitSuccess?: (data: SampleRequestFormData) => void;
  onCustomSubmit?: (
    data: SampleRequestFormData
  ) => Promise<{ success: boolean; message?: string }>;
}

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export const SampleRequestModal: React.FC<SampleRequestModalProps> = ({
  isOpen,
  onClose,
  onSubmitSuccess,
  onCustomSubmit,
}) => {
  const [formData, setFormData] = useState<SampleRequestFormData>({
    fullName: "",
    email: "",
    company: "",
    sampleType: "clean-protein-isolate",
    quantity: "100g-sample",
    notes: "",
    acceptedPrivacy: true,
  });

  const [errors, setErrors] = useState<SampleRequestValidationErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<"idle" | "success" | "error">("idle");
  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const validateField = (
    field: keyof SampleRequestFormData,
    value: unknown
  ): string => {
    switch (field) {
      case "fullName": {
        const val = typeof value === "string" ? value.trim() : "";
        if (!val) return "Please enter your full name.";
        if (val.length < 2) return "Name must be at least 2 characters.";
        if (val.length > 100) return "Name cannot exceed 100 characters.";
        return "";
      }
      case "email": {
        const val = typeof value === "string" ? value.trim() : "";
        if (!val) return "Please enter your email address.";
        if (!EMAIL_REGEX.test(val)) {
          return "Please enter a valid email address (e.g. name@company.com).";
        }
        return "";
      }
      case "company": {
        const val = typeof value === "string" ? value.trim() : "";
        if (val.length > 120) return "Company name cannot exceed 120 characters.";
        return "";
      }
      case "sampleType": {
        if (!value) return "Please select an ingredient sample.";
        return "";
      }
      case "quantity": {
        if (!value) return "Please select a sample quantity.";
        return "";
      }
      case "notes": {
        const val = typeof value === "string" ? value : "";
        if (val.length > 1000) return "Notes cannot exceed 1000 characters.";
        return "";
      }
      case "acceptedPrivacy": {
        if (!value) return "Please agree so our team can contact you regarding your sample.";
        return "";
      }
      default:
        return "";
    }
  };

  const handleBlur = (field: keyof SampleRequestFormData) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const err = validateField(field, formData[field]);
    setErrors((prev) => ({ ...prev, [field]: err || undefined }));
  };

  const handleChange = (
    field: keyof SampleRequestFormData,
    value: string | boolean
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (touched[field]) {
      const err = validateField(field, value);
      setErrors((prev) => ({ ...prev, [field]: err || undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const fieldsToValidate: (keyof SampleRequestFormData)[] = [
      "fullName",
      "email",
      "company",
      "sampleType",
      "quantity",
      "notes",
      "acceptedPrivacy",
    ];

    const newErrors: SampleRequestValidationErrors = {};
    const newTouched: Record<string, boolean> = {};

    for (const field of fieldsToValidate) {
      newTouched[field] = true;
      const msg = validateField(field, formData[field]);
      if (msg) {
        newErrors[field] = msg;
      }
    }

    setTouched(newTouched);

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus("idle");
    setStatusMessage("");

    try {
      if (onCustomSubmit) {
        const result = await onCustomSubmit(formData);
        if (result.success) {
          setSubmitStatus("success");
          setStatusMessage(
            result.message ||
              "Sample request received! Our formulation team will reach out shortly."
          );
          onSubmitSuccess?.(formData);
        } else {
          setSubmitStatus("error");
          setStatusMessage(
            result.message || "Unable to submit request. Please try again."
          );
        }
        return;
      }

      const response = await fetch("/api/sample-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setSubmitStatus("success");
        setStatusMessage(
          result.message ||
            "Sample request received! Our formulation team will reach out shortly."
        );
        onSubmitSuccess?.(formData);
      } else {
        setSubmitStatus("error");
        if (result.errors) {
          setErrors(result.errors);
        }
        setStatusMessage(
          result.message || "Unable to submit. Please check the fields and try again."
        );
      }
    } catch {
      setSubmitStatus("error");
      setStatusMessage("Network error. Please try again in a few moments.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence
      onExitComplete={() => {
        if (submitStatus === "success") {
          setSubmitStatus("idle");
          setStatusMessage("");
          setErrors({});
          setTouched({});
          setFormData({
            fullName: "",
            email: "",
            company: "",
            sampleType: "clean-protein-isolate",
            quantity: "100g-sample",
            notes: "",
            acceptedPrivacy: true,
          });
        }
      }}
    >
      {isOpen && (
        <motion.div
          className="hh-modal-backdrop"
          onClick={onClose}
          role="presentation"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.div
            className="hh-modal-card"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="sample-modal-title"
            aria-describedby="sample-modal-description"
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
        <div className="hh-modal-header">
          <div className="hh-modal-badge">
            <SparkleIcon size={14} />
            <span>R&amp;D Evaluation Sample</span>
          </div>
          <button
            type="button"
            className="hh-modal-close-btn"
            onClick={onClose}
            aria-label="Close sample request form"
          >
            <CloseIcon size={20} />
          </button>
        </div>

        <h3 id="sample-modal-title" className="hh-modal-title">
          Request an Anurassaa Sample
        </h3>
        <p id="sample-modal-description" className="hh-modal-description">
          Changing the input, not the outcome. Request a clean label plant protein sample for your formulation trials or commercial evaluation.
        </p>

        {submitStatus === "success" ? (
          <div className="hh-success-box" role="status" aria-live="polite">
            <div className="hh-success-icon-wrap">
              <CheckIcon size={28} />
            </div>
            <h4 className="hh-success-title">Sample Request Confirmed</h4>
            <p className="hh-success-text">{statusMessage}</p>
            <button
              type="button"
              className="hh-primary-button"
              onClick={onClose}
            >
              Return to Page
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="hh-form"
            noValidate
            role="form"
            aria-label="Sample request form"
          >
            {submitStatus === "error" && statusMessage && (
              <div className="hh-form-alert" role="alert">
                {statusMessage}
              </div>
            )}

            <div className="hh-form-group">
              <label htmlFor="sample-fullname" className="hh-form-label">
                Full Name <span className="hh-required">*</span>
              </label>
              <input
                id="sample-fullname"
                type="text"
                value={formData.fullName}
                onChange={(e) => handleChange("fullName", e.target.value)}
                onBlur={() => handleBlur("fullName")}
                placeholder="e.g. Maya Patel"
                className={`hh-form-input ${errors.fullName ? "hh-input-invalid" : ""}`}
                aria-invalid={Boolean(errors.fullName)}
                aria-describedby={errors.fullName ? "sample-fullname-err" : undefined}
                required
              />
              {errors.fullName && (
                <span id="sample-fullname-err" className="hh-field-error" role="alert">
                  {errors.fullName}
                </span>
              )}
            </div>

            <div className="hh-form-group">
              <label htmlFor="sample-email" className="hh-form-label">
                Work Email <span className="hh-required">*</span>
              </label>
              <input
                id="sample-email"
                type="email"
                value={formData.email}
                onChange={(e) => handleChange("email", e.target.value)}
                onBlur={() => handleBlur("email")}
                placeholder="name@company.com"
                className={`hh-form-input ${errors.email ? "hh-input-invalid" : ""}`}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "sample-email-err" : undefined}
                required
              />
              {errors.email && (
                <span id="sample-email-err" className="hh-field-error" role="alert">
                  {errors.email}
                </span>
              )}
            </div>

            <div className="hh-form-group">
              <label htmlFor="sample-company" className="hh-form-label">
                Company / Lab <span className="hh-optional">(Optional)</span>
              </label>
              <input
                id="sample-company"
                type="text"
                value={formData.company}
                onChange={(e) => handleChange("company", e.target.value)}
                onBlur={() => handleBlur("company")}
                placeholder="e.g. GreenHarvest Foods"
                className={`hh-form-input ${errors.company ? "hh-input-invalid" : ""}`}
                aria-invalid={Boolean(errors.company)}
                aria-describedby={errors.company ? "sample-company-err" : undefined}
              />
              {errors.company && (
                <span id="sample-company-err" className="hh-field-error" role="alert">
                  {errors.company}
                </span>
              )}
            </div>

            <div className="hh-form-grid">
              <div className="hh-form-group">
                <label htmlFor="sample-type" className="hh-form-label">
                  Sample Format <span className="hh-required">*</span>
                </label>
                <select
                  id="sample-type"
                  value={formData.sampleType}
                  onChange={(e) =>
                    handleChange(
                      "sampleType",
                      e.target.value as SampleRequestFormData["sampleType"]
                    )
                  }
                  onBlur={() => handleBlur("sampleType")}
                  className="hh-form-select"
                  aria-invalid={Boolean(errors.sampleType)}
                >
                  <option value="clean-protein-isolate">Clean Protein Isolate</option>
                  <option value="textured-plant-protein">Textured Plant Protein</option>
                  <option value="rd-formulation-kit">R&amp;D Formulation Kit</option>
                  <option value="bulk-commercial">Bulk Commercial Spec</option>
                  <option value="general">General / Partnership</option>
                </select>
              </div>

              <div className="hh-form-group">
                <label htmlFor="sample-quantity" className="hh-form-label">
                  Evaluation Tier <span className="hh-required">*</span>
                </label>
                <select
                  id="sample-quantity"
                  value={formData.quantity}
                  onChange={(e) =>
                    handleChange(
                      "quantity",
                      e.target.value as SampleRequestFormData["quantity"]
                    )
                  }
                  onBlur={() => handleBlur("quantity")}
                  className="hh-form-select"
                  aria-invalid={Boolean(errors.quantity)}
                >
                  <option value="100g-sample">100g Lab Sample</option>
                  <option value="500g-eval">500g Bench Trial</option>
                  <option value="2kg-pilot">2kg Pilot Run</option>
                  <option value="custom">Custom / Commercial</option>
                </select>
              </div>
            </div>

            <div className="hh-form-group">
              <label htmlFor="sample-notes" className="hh-form-label">
                Application &amp; Shipping Notes{" "}
                <span className="hh-optional">(Optional)</span>
              </label>
              <textarea
                id="sample-notes"
                value={formData.notes}
                onChange={(e) => handleChange("notes", e.target.value)}
                onBlur={() => handleBlur("notes")}
                placeholder="Share your target product application, protein %, or shipping details..."
                className={`hh-form-textarea ${errors.notes ? "hh-input-invalid" : ""}`}
                rows={3}
                maxLength={1000}
                aria-invalid={Boolean(errors.notes)}
                aria-describedby={errors.notes ? "sample-notes-err" : undefined}
              />
              {errors.notes && (
                <span id="sample-notes-err" className="hh-field-error" role="alert">
                  {errors.notes}
                </span>
              )}
            </div>

            <div className="hh-form-checkbox-row">
              <input
                id="sample-privacy"
                type="checkbox"
                checked={formData.acceptedPrivacy}
                onChange={(e) => handleChange("acceptedPrivacy", e.target.checked)}
                className="hh-form-checkbox"
                required
              />
              <label htmlFor="sample-privacy" className="hh-form-checkbox-label">
                I agree to be contacted by Anurassaa regarding sample fulfillment and formulation support.
              </label>
            </div>
            {errors.acceptedPrivacy && (
              <span className="hh-field-error" role="alert">
                {errors.acceptedPrivacy}
              </span>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className={`hh-primary-button ${isSubmitting ? "hh-button-loading" : ""}`}
            >
              {isSubmitting ? (
                <span className="hh-spinner-wrap">
                  <span className="hh-spinner" aria-hidden="true" />
                  <span>Submitting Request...</span>
                </span>
              ) : (
                "Submit Sample Request"
              )}
            </button>
          </form>
        )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SampleRequestModal;

