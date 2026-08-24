import { v2 as cloudinary } from "cloudinary";

let configured = false;

function configure() {
  if (configured) return;
  const cloud_name = process.env.CLOUDINARY_CLOUD_NAME;
  const api_key = process.env.CLOUDINARY_API_KEY;
  const api_secret = process.env.CLOUDINARY_API_SECRET;
  if (!cloud_name || !api_key || !api_secret) {
    // Name the ones actually missing, and point at the right place to set them:
    // there is no .env.local on a deployment.
    const missing = [
      !cloud_name && "CLOUDINARY_CLOUD_NAME",
      !api_key && "CLOUDINARY_API_KEY",
      !api_secret && "CLOUDINARY_API_SECRET",
    ].filter(Boolean);
    const where =
      process.env.VERCEL === "1"
        ? "the Vercel project's Environment Variables (then redeploy)"
        : ".env.local";
    throw new Error(
      `Cloudinary is not configured — ${missing.join(", ")} ` +
        `${missing.length === 1 ? "is" : "are"} not set in ${where}`,
    );
  }
  cloudinary.config({ cloud_name, api_key, api_secret, secure: true });
  configured = true;
}

export type UploadResult = {
  /** Cloudinary public_id — this is what gets stored on the document. */
  id: string;
  width: number;
  height: number;
  bytes: number;
  format: string;
};

/**
 * Push a buffer to Cloudinary and return its public_id.
 *
 * Nothing is transformed on the way in: the original stays the master copy, and
 * every storefront size is derived from it by URL at request time. That keeps
 * one image in storage instead of a dozen, which matters on a 25-credit plan.
 */
export async function uploadImage(
  buffer: Buffer,
  opts: { folder?: string; filename?: string } = {},
): Promise<UploadResult> {
  configure();
  const folder = opts.folder ?? process.env.CLOUDINARY_FOLDER ?? "sonia-zari";

  const result = await new Promise<Record<string, unknown>>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
        // Let Cloudinary derive the id but keep the original name readable.
        public_id: opts.filename
          ? opts.filename.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9-_]/g, "-")
          : undefined,
        unique_filename: true,
        overwrite: false,
      },
      (error, uploaded) => {
        if (error) return reject(error);
        if (!uploaded) return reject(new Error("Cloudinary returned no result"));
        resolve(uploaded as unknown as Record<string, unknown>);
      },
    );
    stream.end(buffer);
  });

  return {
    id: String(result.public_id),
    width: Number(result.width),
    height: Number(result.height),
    bytes: Number(result.bytes),
    format: String(result.format),
  };
}

export async function deleteImage(publicId: string): Promise<void> {
  configure();
  await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
}
