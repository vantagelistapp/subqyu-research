import "server-only";
import { put } from "@vercel/blob";
import crypto from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const ALLOWED = new Set(["image/png", "image/jpeg", "image/webp", "application/pdf"]);
const MAX = 10 * 1024 * 1024;

// Where uploaded files live on disk. On Railway, attach a Volume at /data and set UPLOAD_DIR=/data/uploads
// so photos and COA PDFs survive redeploys. Files are served by src/app/uploads/[...path]/route.ts.
export const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(process.cwd(), "uploads");

// Stores uploads in Vercel Blob when BLOB_READ_WRITE_TOKEN is set, otherwise on disk in UPLOAD_DIR.
export async function uploadFile(file: File | null, folder: "products" | "coa") {
  if (!file || file.size === 0) return null;
  if (!ALLOWED.has(file.type)) throw new Error("Only PNG, JPG, WEBP images or PDF files are allowed.");
  if (file.size > MAX) throw new Error("File is larger than 10 MB.");
  const ext = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "application/pdf": "pdf" }[file.type];
  const name = `${folder}/${Date.now()}-${crypto.randomBytes(4).toString("hex")}.${ext}`;
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(name, file, { access: "public", contentType: file.type });
    return blob.url;
  }
  const dest = path.join(UPLOAD_DIR, name);
  await mkdir(path.dirname(dest), { recursive: true });
  await writeFile(dest, Buffer.from(await file.arrayBuffer()));
  return `/uploads/${name}`;
}
