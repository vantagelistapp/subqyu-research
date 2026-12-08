"use server";

import crypto from "node:crypto";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { createSession, destroySession, getCurrentUser, hashPassword, verifyPassword } from "@/lib/auth";
import { sendPasswordReset, sendWelcome } from "@/lib/email";

type State = { error?: string; message?: string } | null;

function safeNext(next: FormDataEntryValue | null) {
  const n = String(next ?? "");
  return n.startsWith("/") && !n.startsWith("//") ? n : "/account";
}

export async function login(_: State, form: FormData): Promise<State> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const user = await db.user.findUnique({ where: { email } });
  if (!user || !(await verifyPassword(password, user.passwordHash))) return { error: "Invalid email or password." };
  await createSession(user.id);
  redirect(safeNext(form.get("next")));
}

const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email(),
  password: z.string().min(8, "Password must be at least 8 characters").max(200),
});

export async function register(_: State, form: FormData): Promise<State> {
  const parsed = registerSchema.safeParse({
    name: form.get("name"),
    email: String(form.get("email") ?? "").trim().toLowerCase(),
    password: form.get("password"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  if (form.get("age") !== "on" || form.get("ruo") !== "on") return { error: "You must confirm you are 18+ and agree to the research use policy." };
  const exists = await db.user.findUnique({ where: { email: parsed.data.email } });
  if (exists) return { error: "An account with that email already exists." };
  const user = await db.user.create({
    data: { email: parsed.data.email, name: parsed.data.name, passwordHash: await hashPassword(parsed.data.password) },
  });
  // Link earlier guest orders placed with the same email.
  await db.order.updateMany({ where: { email: user.email, userId: null }, data: { userId: user.id } });
  await sendWelcome(user.email);
  await createSession(user.id);
  redirect(safeNext(form.get("next")));
}

export async function logout() {
  await destroySession();
  redirect("/");
}

export async function requestReset(_: State, form: FormData): Promise<State> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const user = await db.user.findUnique({ where: { email } });
  if (user) {
    const token = crypto.randomBytes(32).toString("hex");
    await db.user.update({ where: { id: user.id }, data: { resetToken: token, resetExpires: new Date(Date.now() + 3600_000) } });
    await sendPasswordReset(email, token);
  }
  return { message: "If an account exists for that email, a reset link is on its way." };
}

export async function resetPassword(_: State, form: FormData): Promise<State> {
  const token = String(form.get("token") ?? "");
  const password = String(form.get("password") ?? "");
  if (password.length < 8) return { error: "Password must be at least 8 characters." };
  const user = await db.user.findUnique({ where: { resetToken: token } });
  if (!user || !user.resetExpires || user.resetExpires < new Date()) return { error: "This reset link is invalid or expired." };
  await db.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(password), resetToken: null, resetExpires: null } });
  await createSession(user.id);
  redirect("/account");
}

const addressSchema = z.object({
  name: z.string().trim().min(2).max(100),
  line1: z.string().trim().min(3).max(200),
  line2: z.string().trim().max(200).optional(),
  city: z.string().trim().min(2).max(100),
  state: z.string().trim().min(2).max(50),
  postalCode: z.string().trim().min(3).max(20),
  phone: z.string().trim().max(30).optional(),
});

export async function saveAddress(_: State, form: FormData): Promise<State> {
  const user = await getCurrentUser();
  if (!user) return { error: "Please sign in." };
  const parsed = addressSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: "Please complete all address fields." };
  const existing = await db.address.findFirst({ where: { userId: user.id, isDefault: true } });
  if (existing) await db.address.update({ where: { id: existing.id }, data: parsed.data });
  else await db.address.create({ data: { ...parsed.data, userId: user.id, isDefault: true } });
  return { message: "Address saved." };
}
