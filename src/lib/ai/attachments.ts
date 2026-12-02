/**
 * Shared rules for files attached to AI chat messages.
 *
 * Browsers are inconsistent about the MIME type they report for a file:
 * Windows frequently reports `.csv` as `application/vnd.ms-excel`, `.json`
 * as `application/octet-stream` and (in some pickers) images as `image/jpg`.
 * The same allow-list therefore has to be applied on the client, on the
 * server, and when files arrive through drag and drop — so it lives here.
 */

export const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024;
export const MAX_ATTACHMENT_COUNT = 4;

export type AttachmentKind = "image" | "document";

export type AttachmentMimeType =
  | "image/jpeg"
  | "image/png"
  | "image/webp"
  | "image/gif"
  | "application/pdf"
  | "text/plain"
  | "text/csv"
  | "application/json";

export const ATTACHMENT_MIME_TYPES: readonly AttachmentMimeType[] = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "application/pdf",
  "text/plain",
  "text/csv",
  "application/json",
];

const MIME_ALIASES: Record<string, AttachmentMimeType> = {
  "image/jpg": "image/jpeg",
  "image/pjpeg": "image/jpeg",
  "image/x-png": "image/png",
  "image/x-webp": "image/webp",
  "application/x-pdf": "application/pdf",
  "application/acrobat": "application/pdf",
  "application/vnd.pdf": "application/pdf",
  "text/x-pdf": "application/pdf",
  "text/x-csv": "text/csv",
  "application/csv": "text/csv",
  "application/x-csv": "text/csv",
  "text/comma-separated-values": "text/csv",
  "application/vnd.ms-excel": "text/csv",
  "application/excel": "text/csv",
  "text/json": "application/json",
  "text/x-json": "application/json",
  "application/x-json": "application/json",
  "text/x-markdown": "text/plain",
};

const EXTENSION_MIME: Record<string, AttachmentMimeType> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  jpe: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  pdf: "application/pdf",
  txt: "text/plain",
  text: "text/plain",
  csv: "text/csv",
  json: "application/json",
};

/** Generic MIME types that say nothing about the real file format. */
const GENERIC_MIME_TYPES = new Set(["", "application/octet-stream", "binary/octet-stream", "application/unknown"]);

export function attachmentExtension(name: string): string {
  const clean = name.split(/[?#]/)[0] ?? "";
  const dot = clean.lastIndexOf(".");
  if (dot < 0 || dot === clean.length - 1) return "";
  return clean.slice(dot + 1).toLowerCase();
}

/**
 * Resolves the canonical MIME type a file must be sent with, or `null` when
 * the format is not supported. The reported type wins; the extension is only
 * a fallback for generic/unknown types plus the well-known Office/Windows
 * aliases for CSV and JSON.
 */
export function normalizeAttachmentMimeType(
  name: string,
  mimeType?: string | null,
): AttachmentMimeType | null {
  const reported = (mimeType ?? "").split(";")[0]?.trim().toLowerCase() ?? "";
  const extension = attachmentExtension(name);

  // `application/vnd.ms-excel` is also used for genuine `.xls` files, which
  // are not supported: only trust it when the extension confirms a CSV.
  if (reported === "application/vnd.ms-excel" || reported === "application/excel") {
    return extension === "csv" ? "text/csv" : null;
  }

  if ((ATTACHMENT_MIME_TYPES as readonly string[]).includes(reported)) {
    return reported as AttachmentMimeType;
  }

  const alias = reported ? MIME_ALIASES[reported] : undefined;
  if (alias) return alias;

  const fromExtension = extension ? EXTENSION_MIME[extension] : undefined;
  if (!fromExtension) return null;

  // Unknown/generic types can only be resolved from the extension. A known
  // but unsupported type (e.g. `video/mp4` named `clip.mp4`) is rejected.
  return GENERIC_MIME_TYPES.has(reported) ? fromExtension : null;
}

export function attachmentKindForMimeType(mimeType: AttachmentMimeType): AttachmentKind {
  return mimeType.startsWith("image/") ? "image" : "document";
}

export const ATTACHMENT_ACCEPT = {
  all:
    "image/jpeg,image/png,image/webp,image/gif,application/pdf,text/plain,text/csv,application/json," +
    ".jpg,.jpeg,.png,.webp,.gif,.pdf,.txt,.csv,.json",
  image: "image/jpeg,image/png,image/webp,image/gif,.jpg,.jpeg,.png,.webp,.gif",
  document: "application/pdf,text/plain,text/csv,application/json,.pdf,.txt,.csv,.json",
} as const;

export type AttachmentRejection = "type" | "size" | "empty";

export type AttachmentInspection =
  | { ok: true; file: File; mimeType: AttachmentMimeType; kind: AttachmentKind }
  | { ok: false; file: File; reason: AttachmentRejection };

export function inspectAttachmentFile(file: File): AttachmentInspection {
  const mimeType = normalizeAttachmentMimeType(file.name, file.type);
  if (!mimeType) return { ok: false, file, reason: "type" };
  if (file.size === 0) return { ok: false, file, reason: "empty" };
  if (file.size > MAX_ATTACHMENT_BYTES) return { ok: false, file, reason: "size" };
  return { ok: true, file, mimeType, kind: attachmentKindForMimeType(mimeType) };
}

export function attachmentKey(file: File): string {
  return `${file.name}\u0000${file.size}\u0000${file.lastModified}`;
}

export function formatAttachmentSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(/\.0$/, "")} MB`;
}
