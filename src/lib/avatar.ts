/**
 * Client-side profile-photo processing.
 *
 * Photos are cropped to a centred square, downscaled, and re-encoded as a
 * compact JPEG data URL before they are sent to the API. That keeps the avatar
 * payload small (typically 10–40 KB) while preserving enough detail for the
 * 32–128 px circles used throughout the app.
 */

export const AVATAR_ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/webp"] as const;
export const AVATAR_MAX_SOURCE_BYTES = 5 * 1024 * 1024; // 5 MB
const AVATAR_EDGE = 256; // px — displayed at up to 128 CSS px
const AVATAR_MAX_DATA_URL_CHARS = 480_000; // must stay below the API limit

export type AvatarPreparationError = "INVALID_TYPE" | "FILE_TOO_LARGE" | "UNSUPPORTED" | "DECODE_FAILED";

function fail(code: AvatarPreparationError): never {
  throw new Error(code);
}

/** Loads a file into something drawable on a canvas, honouring EXIF rotation. */
async function loadImageSource(file: File): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === "function") {
    try {
      return await createImageBitmap(file, { imageOrientation: "from-image" });
    } catch {
      // Fall through to the <img> path (older Safari, exotic colour profiles).
    }
  }

  return await new Promise<HTMLImageElement>((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("DECODE_FAILED"));
    };
    img.src = url;
  });
}

function encode(source: ImageBitmap | HTMLImageElement): string {
  const width = source.width;
  const height = source.height;
  if (!width || !height) fail("DECODE_FAILED");

  const canvas = document.createElement("canvas");
  canvas.width = AVATAR_EDGE;
  canvas.height = AVATAR_EDGE;
  const ctx = canvas.getContext("2d");
  if (!ctx) fail("UNSUPPORTED");

  // JPEG has no alpha channel — matte transparent PNGs on white instead of black.
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, AVATAR_EDGE, AVATAR_EDGE);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  // "cover" fit: fill the square, cropping the overflowing axis.
  const scale = Math.max(AVATAR_EDGE / width, AVATAR_EDGE / height);
  const drawWidth = width * scale;
  const drawHeight = height * scale;
  ctx.drawImage(source, (AVATAR_EDGE - drawWidth) / 2, (AVATAR_EDGE - drawHeight) / 2, drawWidth, drawHeight);

  let quality = 0.86;
  let dataUrl = canvas.toDataURL("image/jpeg", quality);
  while (dataUrl.length > AVATAR_MAX_DATA_URL_CHARS && quality > 0.45) {
    quality -= 0.12;
    dataUrl = canvas.toDataURL("image/jpeg", quality);
  }
  return dataUrl;
}

/**
 * Validates a picked file and returns a square JPEG data URL ready to persist.
 * Throws an {@link AvatarPreparationError} code when the file cannot be used.
 */
export async function fileToAvatarDataUrl(file: File): Promise<string> {
  if (!AVATAR_ACCEPTED_TYPES.includes(file.type as (typeof AVATAR_ACCEPTED_TYPES)[number])) {
    fail("INVALID_TYPE");
  }
  if (file.size > AVATAR_MAX_SOURCE_BYTES) fail("FILE_TOO_LARGE");

  const source = await loadImageSource(file);
  try {
    return encode(source);
  } finally {
    if (typeof ImageBitmap !== "undefined" && source instanceof ImageBitmap) source.close();
  }
}
