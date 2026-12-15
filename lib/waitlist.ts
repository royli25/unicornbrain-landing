import "server-only";
import { appendFile, mkdir } from "node:fs/promises";
import { join } from "node:path";

/** The longest address an email system accepts. */
const MAX_LENGTH = 254;
const EMAIL = /^[^\s@<>()[\]\\,;:"]+@[^\s@.]+(\.[^\s@.]+)+$/;

/** The address as it is stored, or null when it isn't one. */
export function cleanEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  return email.length <= MAX_LENGTH && EMAIL.test(email) ? email : null;
}

/**
 * Saves an address to the `waitlist` table (supabase/waitlist.sql). An address already there is left as it is. Throws
 * when it can't be saved, so nobody is told they are on the list when they aren't.
 *
 * On a developer's machine with no Supabase keys set, addresses go to .data/waitlist.jsonl instead.
 */
export async function saveToWaitlist(email: string): Promise<void> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;

  if (!url || !key) {
    if (process.env.NODE_ENV === "production") throw new Error("SUPABASE_URL and SUPABASE_SECRET_KEY are not set");
    const dir = join(process.cwd(), ".data");
    await mkdir(dir, { recursive: true });
    await appendFile(join(dir, "waitlist.jsonl"), `${JSON.stringify({ email, at: new Date().toISOString() })}\n`);
    return;
  }

  const res = await fetch(new URL("/rest/v1/waitlist?on_conflict=email", url), {
    method: "POST",
    headers: {
      apikey: key,
      "Content-Type": "application/json",
      Prefer: "resolution=ignore-duplicates,return=minimal",
      // Older projects have a JWT service key, which is also read from here. New secret keys are not JWTs.
      ...(key.startsWith("eyJ") ? { Authorization: `Bearer ${key}` } : {}),
    },
    body: JSON.stringify({ email }),
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Supabase answered ${res.status}: ${(await res.text()).slice(0, 300)}`);
}
