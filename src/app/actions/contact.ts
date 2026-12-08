"use server";

import { z } from "zod";
import { db } from "@/lib/db";

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email(),
  subject: z.string().trim().max(200).optional(),
  message: z.string().trim().min(10).max(5000),
});

export async function sendContact(_: unknown, form: FormData) {
  if (form.get("company")) return { ok: true, message: "Thanks, we'll be in touch." }; // honeypot
  const parsed = schema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { ok: false, message: "Please fill in your name, a valid email and a message (10+ characters)." };
  await db.contactMessage.create({ data: parsed.data });
  return { ok: true, message: "Thanks, we'll reply within one business day." };
}
