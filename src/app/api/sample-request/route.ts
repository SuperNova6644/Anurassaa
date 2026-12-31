import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { SITE_CONTACT } from "@/lib/site";
import { SampleRequest } from "@/models/SampleRequest";

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const URL_TEST_REGEX = /https?:\/\/|www\./i;
const URL_MATCH_REGEX = /https?:\/\/|www\./gi;
const DISPOSABLE_DOMAINS = new Set([
  "mailinator.com",
  "tempmail.com",
  "temp-mail.org",
  "guerrillamail.com",
  "10minutemail.com",
  "yopmail.com",
  "trashmail.com",
  "sharklasers.com",
  "throwawaymail.com",
  "getnada.com",
  "dispostable.com",
  "fakeinbox.com",
  "maildrop.cc",
]);
const MIN_FORM_FILL_MS = 3000;
const IP_WINDOW_MS = 15 * 60 * 1000;
const IP_MAX_REQUESTS = 3;
const EMAIL_WINDOW_MS = 60 * 60 * 1000;
const EMAIL_MAX_REQUESTS = 2;

// shortcut: in-memory rate-limit maps reset on serverless cold starts; swap for Redis/Upstash under high traffic.
const ipSubmissions = new Map<string, number[]>();
const emailSubmissions = new Map<string, number[]>();

function isRateLimited(
  store: Map<string, number[]>,
  key: string,
  windowMs: number,
  maxRequests: number
): boolean {
  const now = Date.now();
  const recent = (store.get(key) ?? []).filter((ts) => now - ts < windowMs);
  if (recent.length >= maxRequests) {
    store.set(key, recent);
    return true;
  }
  recent.push(now);
  store.set(key, recent);
  return false;
}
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

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

async function sendNotificationEmail(payload: {
  fullName: string;
  email: string;
  company: string;
  sampleType: string;
  quantity: string;
  notes: string;
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn(
      `[SampleRequest] RESEND_API_KEY not set; skipping email to ${SITE_CONTACT.email}.`
    );
    return false;
  }

  const from =
    process.env.RESEND_FROM_EMAIL || "Anurassaa <onboarding@resend.dev>";

  const rows = [
    ["Name", payload.fullName],
    ["Email", payload.email],
    ["Role / Company", payload.company || "—"],
    ["Sample Type", payload.sampleType],
    ["Quantity", payload.quantity],
    ["Notes / Details", payload.notes || "—"],
  ];

  const html = `
    <div style="font-family: Georgia, serif; color: #1f1b17; line-height: 1.5;">
      <h2 style="margin: 0 0 16px; font-weight: 400;">New Anurassaa Sample Request</h2>
      <table style="border-collapse: collapse; width: 100%; max-width: 560px;">
        ${rows
          .map(
            ([label, value]) =>
              `<tr>
                <td style="padding: 8px 12px 8px 0; font-weight: 600; vertical-align: top; color: #5c5349; width: 140px;">${escapeHtml(label)}</td>
                <td style="padding: 8px 0; border-bottom: 1px solid #ece6dd;">${escapeHtml(value)}</td>
              </tr>`
          )
          .join("")}
      </table>
    </div>
  `;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [SITE_CONTACT.email],
        reply_to: payload.email,
        subject: `New Sample Request — ${payload.fullName}`,
        html,
        text: rows.map(([label, value]) => `${label}: ${value}`).join("\n"),
      }),
    });

    if (!res.ok) {
      const detail = await res.text();
      console.error("[SampleRequest Email Error]:", res.status, detail);
      return false;
    }

    return true;
  } catch (err) {
    console.error("[SampleRequest Email Error]:", err);
    return false;
  }
}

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
      website,
      formLoadedAt,
    } = body;

    // Silent trap for bots filling the hidden honeypot or submitting instantly
    const isHoneypotTripped =
      typeof website === "string" && website.trim().length > 0;
    const isTooFast =
      typeof formLoadedAt === "number" &&
      Date.now() - formLoadedAt < MIN_FORM_FILL_MS;
    if (isHoneypotTripped || isTooFast) {
      return NextResponse.json(
        {
          success: true,
          message:
            "Sample request received! Our formulation team will follow up shortly.",
        },
        { status: 200 }
      );
    }

    const ipAddress =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "unknown";
    if (
      ipAddress !== "unknown" &&
      isRateLimited(ipSubmissions, ipAddress, IP_WINDOW_MS, IP_MAX_REQUESTS)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Too many requests. Please wait a few minutes and try again.",
        },
        { status: 429 }
      );
    }

    const errors: Record<string, string> = {};

    if (!fullName || typeof fullName !== "string" || fullName.trim().length < 2) {
      errors.fullName = "Please enter your full name (at least 2 characters).";
    } else if (fullName.trim().length > 100) {
      errors.fullName = "Name cannot exceed 100 characters.";
    } else if (URL_TEST_REGEX.test(fullName)) {
      errors.fullName = "Name cannot contain website links.";
    }

    if (!email || typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
      errors.email = "Please enter a valid email address.";
    } else {
      const domain = email.trim().toLowerCase().split("@")[1] ?? "";
      if (DISPOSABLE_DOMAINS.has(domain)) {
        errors.email = "Please use a permanent email address.";
      }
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
    } else if (
      typeof notes === "string" &&
      (notes.match(URL_MATCH_REGEX)?.length ?? 0) > 1
    ) {
      errors.notes = "Please limit links in your message.";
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

    if (
      isRateLimited(
        emailSubmissions,
        cleanEmail,
        EMAIL_WINDOW_MS,
        EMAIL_MAX_REQUESTS
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "We already received recent requests from this email. Please try again later.",
        },
        { status: 429 }
      );
    }

    const emailSent = await sendNotificationEmail({
      fullName: cleanName,
      email: cleanEmail,
      company: cleanCompany,
      sampleType,
      quantity,
      notes: cleanNotes,
    });

    const mongooseConn = await connectToDatabase();

    if (mongooseConn) {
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
          emailSent,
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
        emailSent,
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

