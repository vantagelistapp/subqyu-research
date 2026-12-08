"use server";

import { z } from "zod";
import { db } from "@/lib/db";

export async function subscribe(_: unknown, form: FormData) {
  const parsed = z.email().safeParse(String(form.get("email") ?? "").trim().toLowerCase());
  if (!parsed.success) return { ok: false, message: "Please enter a valid email." };
  await db.subscriber.upsert({ where: { email: parsed.data }, create: { email: parsed.data }, update: {} });
  return { ok: true, message: "You're subscribed. Thanks!" };
}
