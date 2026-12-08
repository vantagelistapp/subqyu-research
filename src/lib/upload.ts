import "server-only";
import { put } from "@vercel/blob";
import crypto from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const ALLOWED = new Set(["image/png", "image/jpeg", "image/webp", "application/pdf"]);
const MAX = 10 * 1024 * 1024;

// Stores uploads in Vercel Blob when BLOB_READ_WRITE_TOKEN is set, otherwise in public/uploads (local dev only).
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
  const dest = path.join(process.cwd(), "public", "uploads", name);
  await mkdir(path.dirname(dest), { recursive: true });
  await writeFile(dest, Buffer.from(await file.arrayBuffer()));
  return `/uploads/${name}`;
}
