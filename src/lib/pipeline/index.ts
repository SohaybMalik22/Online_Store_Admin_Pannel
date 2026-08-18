import { uploadImage, type UploadResult } from "../cloudinary";

/**
 * The image pipeline sits between "owner picked a photo" and "a public_id is on
 * the product". Right now it only uploads. The seam exists because the plan is
 * to insert a generation step later — put the dress on a consistent peachy
 * statue before the upload — and that should not require touching any caller.
 */

export type PipelineName = "passthrough" | "gemini";

export type PipelineInput = {
  buffer: Buffer;
  mimeType: string;
  filename?: string;
};

export type PipelineOutput = {
  /** What goes on the document. */
  upload: UploadResult;
  /** Set when a generation step ran and the untouched original was kept. */
  source?: UploadResult;
  pipeline: PipelineName;
  note?: string;
};

export function activePipeline(): PipelineName {
  return process.env.IMAGE_PIPELINE === "gemini" ? "gemini" : "passthrough";
}

/** Upload the photo exactly as shot. */
async function passthrough(input: PipelineInput): Promise<PipelineOutput> {
  const upload = await uploadImage(input.buffer, { filename: input.filename });
  return { upload, pipeline: "passthrough" };
}

export async function runPipeline(
  input: PipelineInput,
): Promise<PipelineOutput> {
  const name = activePipeline();

  if (name === "gemini") {
    // Deliberately not implemented yet — the owner chose to upload photos
    // as-is for now. When the statue step lands it goes here, and must keep
    // the original via `source` so a bad generation can be redone.
    const out = await passthrough(input);
    return {
      ...out,
      note:
        "IMAGE_PIPELINE=gemini is set but the generation step is not built " +
        "yet — the photo was uploaded unchanged.",
    };
  }

  return passthrough(input);
}
