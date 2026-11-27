import mongoose, { Schema, Model } from "mongoose";

export interface ISampleRequest {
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
  source: string;
  status: "pending" | "approved" | "shipped" | "contacted";
  ipAddress?: string;
  userAgent?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const EmailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

const SampleRequestSchema = new Schema<ISampleRequest>(
  {
    fullName: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
      minlength: [2, "Full name must be at least 2 characters"],
      maxlength: [100, "Full name cannot exceed 100 characters"],
    },
    email: {
      type: String,
      required: [true, "Email address is required"],
      trim: true,
      lowercase: true,
      match: [EmailRegex, "Please provide a valid email address"],
      index: true,
    },
    company: {
      type: String,
      trim: true,
      maxlength: [120, "Company name cannot exceed 120 characters"],
      default: "",
    },
    sampleType: {
      type: String,
      enum: {
        values: [
          "clean-protein-isolate",
          "textured-plant-protein",
          "rd-formulation-kit",
          "bulk-commercial",
          "general",
        ],
        message: "{VALUE} is not a valid sample type",
      },
      default: "clean-protein-isolate",
      required: [true, "Sample type is required"],
    },
    quantity: {
      type: String,
      enum: {
        values: ["100g-sample", "500g-eval", "2kg-pilot", "custom"],
        message: "{VALUE} is not a valid sample quantity",
      },
      default: "100g-sample",
      required: [true, "Sample quantity is required"],
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [1000, "Notes cannot exceed 1000 characters"],
      default: "",
    },
    acceptedPrivacy: {
      type: Boolean,
      required: [true, "Privacy consent is required"],
      validate: {
        validator: (v: boolean) => v === true,
        message: "You must accept the privacy terms to request a sample",
      },
    },
    source: {
      type: String,
      default: "anurassa-header-hero-v2",
      trim: true,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "shipped", "contacted"],
      default: "pending",
    },
    ipAddress: {
      type: String,
      default: undefined,
    },
    userAgent: {
      type: String,
      default: undefined,
    },
  },
  {
    timestamps: true,
    collection: "sample_requests",
  }
);

SampleRequestSchema.index({ email: 1, createdAt: -1 });
SampleRequestSchema.index({ status: 1, createdAt: -1 });

export const SampleRequest: Model<ISampleRequest> =
  (mongoose.models.SampleRequest as Model<ISampleRequest>) ||
  mongoose.model<ISampleRequest>("SampleRequest", SampleRequestSchema);

export default SampleRequest;

