import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { SampleRequest } from "@/models/SampleRequest";

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const VALID_SAMPLE_TYPES = [
  "clean-protein-isolate",
  "textured-plant-protein",
  "rd-formulation-kit",
  "bulk-commercial",
  "general",
] as const;
const VALID_QUANTITIES = [
  "100g-sample",
  "500g-eval",
  "2kg-pilot",
  "custom",
] as const;

interface StoredSampleRequest {
  id: string;
  fullName: string;
  email: string;
  company?: string;
  sampleType: string;
  quantity: string;
  notes?: string;
  createdAt: string;
}

const memorySampleStore: StoredSampleRequest[] = [];

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      fullName,
      email,
      company,
      sampleType,
      quantity,
      notes,
      acceptedPrivacy,
    } = body;

    const errors: Record<string, string> = {};

    if (!fullName || typeof fullName !== "string" || fullName.trim().length < 2) {
      errors.fullName = "Please enter your full name (at least 2 characters).";
    } else if (fullName.trim().length > 100) {
      errors.fullName = "Name cannot exceed 100 characters.";
    }

    if (!email || typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
      errors.email = "Please enter a valid email address.";
    }

    if (company && (typeof company !== "string" || company.trim().length > 120)) {
      errors.company = "Company name cannot exceed 120 characters.";
    }

    if (
      !sampleType ||
      !VALID_SAMPLE_TYPES.includes(sampleType as (typeof VALID_SAMPLE_TYPES)[number])
    ) {
      errors.sampleType = "Please select a valid sample type.";
    }

    if (
      !quantity ||
      !VALID_QUANTITIES.includes(quantity as (typeof VALID_QUANTITIES)[number])
    ) {
      errors.quantity = "Please select a valid sample quantity.";
    }

    if (notes && (typeof notes !== "string" || notes.trim().length > 1000)) {
      errors.notes = "Notes cannot exceed 1000 characters.";
    }

    if (acceptedPrivacy !== true) {
      errors.acceptedPrivacy = "Please confirm consent so we can process your request.";
    }

    if (Object.keys(errors).length > 0) {
      return NextResponse.json(
        { success: false, errors, message: "Validation failed." },
        { status: 400 }
      );
    }

    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanCompany = typeof company === "string" ? company.trim() : "";
    const cleanNotes = typeof notes === "string" ? notes.trim() : "";

    const mongooseConn = await connectToDatabase();

    if (mongooseConn) {
      const ipAddress =
        request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
        "unknown";
      const userAgent = request.headers.get("user-agent") || "unknown";

      const created = await SampleRequest.create({
        fullName: cleanName,
        email: cleanEmail,
        company: cleanCompany,
        sampleType,
        quantity,
        notes: cleanNotes,
        acceptedPrivacy: true,
        source: "anurassa-header-hero-v2",
        status: "pending",
        ipAddress,
        userAgent,
      });

      return NextResponse.json(
        {
          success: true,
          message:
            "Sample request received! Our formulation team will follow up shortly.",
          data: {
            id: created._id,
            fullName: created.fullName,
            email: created.email,
            sampleType: created.sampleType,
            quantity: created.quantity,
            createdAt: created.createdAt,
          },
        },
        { status: 201 }
      );
    }

    const entry: StoredSampleRequest = {
      id: `mem_sample_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      fullName: cleanName,
      email: cleanEmail,
      company: cleanCompany,
      sampleType,
      quantity,
      notes: cleanNotes,
      createdAt: new Date().toISOString(),
    };
    memorySampleStore.push(entry);

    return NextResponse.json(
      {
        success: true,
        message:
          "Sample request received! Our formulation team will follow up shortly.",
        data: entry,
        mode: "memory-fallback",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[SampleRequest POST Error]:", error);
    return NextResponse.json(
      {
        success: false,
        message: "An unexpected error occurred while submitting your request.",
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json(
    {
      service: "Anurassaa Sample Request API",
      status: "operational",
    },
    { status: 200 }
  );
}

