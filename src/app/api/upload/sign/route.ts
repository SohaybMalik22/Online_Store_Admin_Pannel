import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";

/**
 * Hands the browser a short-lived signature so it can PUT the file straight to
 * Cloudinary.
 *
 * The bytes deliberately never pass through this deployment: a Vercel function
 * caps request bodies at 4.5MB and times out in seconds, and a photo off a phone
 * is routinely larger than that. Signing is a few bytes of JSON, so it always
 * fits and always returns fast.
 */
export async function POST() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  const missing = [
    !cloudName && "CLOUDINARY_CLOUD_NAME",
    !apiKey && "CLOUDINARY_API_KEY",
    !apiSecret && "CLOUDINARY_API_SECRET",
  ].filter(Boolean);

  if (missing.length > 0) {
    const where =
      process.env.VERCEL === "1"
        ? "the Vercel project's Environment Variables (then redeploy)"
        : ".env.local";
    return NextResponse.json(
      {
        error: `Cloudinary is not configured — ${missing.join(", ")} ${
          missing.length === 1 ? "is" : "are"
        } not set in ${where}`,
      },
      { status: 503 },
    );
  }

  const folder = process.env.CLOUDINARY_FOLDER || "sonia-zari";
  const timestamp = Math.round(Date.now() / 1000);

  // Every parameter signed here must be sent verbatim by the browser, and the
  // browser must send nothing else that Cloudinary signs, or the signature
  // check fails.
  const signature = cloudinary.utils.api_sign_request(
    { folder, timestamp },
    apiSecret as string,
  );

  return NextResponse.json({ cloudName, apiKey, folder, timestamp, signature });
}
