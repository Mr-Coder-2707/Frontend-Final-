import test from "node:test";
import assert from "node:assert/strict";
import {
  MAX_ATTACHMENT_BYTES,
  formatAttachmentSize,
  inspectAttachmentFile,
  normalizeAttachmentMimeType,
} from "../src/lib/ai/attachments.ts";

test("browser MIME aliases resolve to the canonical attachment types", () => {
  assert.equal(normalizeAttachmentMimeType("photo.JPG", "image/jpg"), "image/jpeg");
  assert.equal(normalizeAttachmentMimeType("shot.png", "image/pjpeg"), "image/jpeg");
  assert.equal(normalizeAttachmentMimeType("scan.pdf", "application/x-pdf"), "application/pdf");
  assert.equal(normalizeAttachmentMimeType("export.csv", "application/vnd.ms-excel"), "text/csv");
  assert.equal(normalizeAttachmentMimeType("export.csv", "application/csv"), "text/csv");
  assert.equal(normalizeAttachmentMimeType("data.json", "text/json"), "application/json");
  assert.equal(normalizeAttachmentMimeType("photo.png", "image/png; charset=binary"), "image/png");
});

test("generic or missing MIME types fall back to the file extension", () => {
  assert.equal(normalizeAttachmentMimeType("report.PDF", ""), "application/pdf");
  assert.equal(normalizeAttachmentMimeType("notes.txt", "application/octet-stream"), "text/plain");
  assert.equal(normalizeAttachmentMimeType("chart.webp", "binary/octet-stream"), "image/webp");
  assert.equal(normalizeAttachmentMimeType("data.json", null), "application/json");
});

test("files that cannot be opened by the assistant are rejected", () => {
  // `.xls` is an Office workbook, not a CSV, even though Windows reports the
  // same `application/vnd.ms-excel` type for both.
  assert.equal(normalizeAttachmentMimeType("sheet.xls", "application/vnd.ms-excel"), null);
  assert.equal(normalizeAttachmentMimeType("clip.mp4", "video/mp4"), null);
  assert.equal(normalizeAttachmentMimeType("archive.zip", "application/zip"), null);
  assert.equal(normalizeAttachmentMimeType("README", ""), null);
});

test("attachment inspection separates type, size and empty-file failures", () => {
  const supported = inspectAttachmentFile(new File(["hello"], "notes.txt", { type: "text/plain" }));
  assert.equal(supported.ok, true);
  assert.equal(supported.mimeType, "text/plain");
  assert.equal(supported.kind, "document");

  const image = inspectAttachmentFile(new File(["x"], "photo.jpg", { type: "image/jpg" }));
  assert.equal(image.ok, true);
  assert.equal(image.mimeType, "image/jpeg");
  assert.equal(image.kind, "image");

  const unsupported = inspectAttachmentFile(new File(["x"], "sheet.xlsx", { type: "application/vnd.ms-excel" }));
  assert.deepEqual(unsupported.ok, false);
  assert.equal(unsupported.reason, "type");

  const oversized = inspectAttachmentFile(new File([new Uint8Array(MAX_ATTACHMENT_BYTES + 1)], "big.pdf", { type: "application/pdf" }));
  assert.equal(oversized.ok, false);
  assert.equal(oversized.reason, "size");

  const empty = inspectAttachmentFile(new File([], "empty.csv", { type: "text/csv" }));
  assert.equal(empty.ok, false);
  assert.equal(empty.reason, "empty");
});

test("attachment sizes are shown in a readable unit", () => {
  assert.equal(formatAttachmentSize(512), "512 B");
  assert.equal(formatAttachmentSize(2048), "2 KB");
  assert.equal(formatAttachmentSize(1.5 * 1024 * 1024), "1.5 MB");
  assert.equal(formatAttachmentSize(2 * 1024 * 1024), "2 MB");
});
