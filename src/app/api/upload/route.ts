import { NextResponse } from "next/server";
import { runPipeline } from "@/lib/pipeline";

/** Phone photos are large; anything past this is a mistake, not a dress. */
const MAX_BYTES = 15 * 1024 * 1024;
const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/avif"];

export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  if (!form) {
    return NextResponse.json({ error: "Expected multipart form data" }, { status: 400 });
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file field in the upload" }, { status: 400 });
  }
  if (!ALLOWED.includes(file.type)) {
    return NextResponse.json(
      { error: `Unsupported type ${file.type || "(unknown)"} — use JPEG, PNG, WebP or AVIF` },
      { status: 415 },
    );
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: `That image is ${(file.size / 1024 / 1024).toFixed(1)}MB — the limit is 15MB` },
      { status: 413 },
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  try {
    const result = await runPipeline({
      buffer,
      mimeType: file.type,
      filename: file.name,
    });
    return NextResponse.json({
      id: result.upload.id,
      width: result.upload.width,
      height: result.upload.height,
      bytes: result.upload.bytes,
      format: result.upload.format,
      sourceId: result.source?.id,
      pipeline: result.pipeline,
      note: result.note,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Upload failed";
    // Config problems are the owner's to fix and worth saying out loud.
    const isConfig = message.includes("not configured");
    return NextResponse.json({ error: message }, { status: isConfig ? 503 : 502 });
  }
}
