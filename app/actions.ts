"use server";

import { headers } from "next/headers";
import { cleanEmail, saveToWaitlist } from "@/lib/waitlist";

export interface WaitlistState {
  status: "idle" | "joined" | "error";
  /** What was typed, so a failed send doesn't clear the field. */
  email: string;
  message?: string;
}

const WINDOW = 10 * 60 * 1000;
const LIMIT = 8;
/** Recent sends by address, kept per server instance: enough to stop one machine from flooding the form. */
const recent = new Map<string, number[]>();

function tooMany(ip: string): boolean {
  const now = Date.now();
  if (recent.size > 5000) recent.clear();
  const times = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW);
  times.push(now);
  recent.set(ip, times);
  return times.length > LIMIT;
}

export async function joinWaitlist(_: WaitlistState, form: FormData): Promise<WaitlistState> {
  const typed = String(form.get("email") ?? "").slice(0, 254);
  const email = cleanEmail(typed);
  if (!email) return { status: "error", email: typed, message: "That email doesn’t look right. Check it and try again." };

  // A field people can't see. Only bots fill it in, and they are told it worked.
  if (form.get("company")) return { status: "joined", email };

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (tooMany(ip)) return { status: "error", email: typed, message: "Too many tries. Wait a few minutes and try again." };

  try {
    await saveToWaitlist(email);
    return { status: "joined", email };
  } catch (e) {
    console.error("Waitlist: could not save an address.", e);
    return { status: "error", email: typed, message: "We couldn’t save that. Try again in a minute." };
  }
}
