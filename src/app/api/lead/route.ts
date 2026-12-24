import { NextResponse } from "next/server";

/** The Google Apps Script that writes leads to the Sheet. Set LEADS_URL to point somewhere else. */
const LEADS_URL =
  process.env.LEADS_URL ||
  "https://script.google.com/macros/s/AKfycbxOJCo_lPq6CgduorqQQW2t66KdiI1_hbNJkst2rbOgggdrjmz62VEwnTl5yTYwyKsZ/exec";

export const maxDuration = 20;

const LIMITS = { name: 80, phone: 30, email: 160, message: 4000, projectType: 60, budget: 80, source: 60 };

const fail = (status: number, error: string) => NextResponse.json({ ok: false, error }, { status });

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return fail(400, "invalid");
  }
  if (!body || typeof body !== "object") return fail(400, "invalid");
  // a field people never see; only bots fill it in
  if (body.website) return NextResponse.json({ ok: true });

  const lead: Record<string, string> = {};
  for (const [key, max] of Object.entries(LIMITS)) {
    if (typeof body[key] === "string") lead[key] = (body[key] as string).trim().slice(0, max);
  }
  const digits = (lead.phone ?? "").replace(/\D/g, "").length;
  if (!lead.name || digits < 10 || digits > 15) return fail(400, "invalid");

  try {
    const res = await fetch(LEADS_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(lead),
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    });
    const text = await res.text();
    // Google answers with a web page when access is refused or the script crashes.
    // One such page is fine: the script ran to the end but returned nothing.
    const page = /^\s*</.test(text) && !text.includes("completed but did not return anything");
    if (!res.ok || page) {
      console.error(`Lead not saved: the Google script answered ${res.status}${page ? " with a web page" : ""}`);
      return fail(502, "not-saved");
    }
  } catch (e) {
    console.error("Lead not saved:", e instanceof Error ? e.name : e);
    return fail(502, "not-saved");
  }
  return NextResponse.json({ ok: true });
}
