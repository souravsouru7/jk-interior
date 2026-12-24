import { whatsapp } from "../home/world";
import type { Lead } from "./sendLead";

const LINES = [
  ["Name", "name"],
  ["Phone", "phone"],
  ["Email", "email"],
  ["Project", "projectType"],
  ["Budget", "budget"],
  ["Requirement", "message"],
] as const;

/** WhatsApp link to the studio with the filled-in form as the message. */
export function leadLink(lead: Lead) {
  const lines = LINES.flatMap(([label, key]) => {
    const value = lead[key]?.trim();
    return value ? [`${label}: ${value}`] : [];
  });
  return whatsapp(["Hello JK Interiors, I would like to talk about my project.", "", ...lines].join("\n"));
}

/**
 * Opens WhatsApp in a new tab. Call it straight from the submit event, before any
 * await, or browsers block it. Returns false when it was blocked anyway.
 */
export function openWhatsApp(url: string) {
  const tab = window.open(url, "_blank");
  if (!tab) return false;
  tab.opener = null;
  return true;
}
