export type Lead = {
  name: string;
  phone: string;
  email?: string;
  message?: string;
  projectType?: string;
  budget?: string;
  source?: string;
  /** Spam trap, always empty for people. */
  website?: string;
};

/** Saves a lead. Throws when it was not saved. */
export async function sendLead(lead: Lead) {
  const res = await fetch("/api/lead", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(lead),
    // finish saving even if the phone switches to WhatsApp meanwhile
    keepalive: true,
  });
  if (!res.ok) throw new Error(`Lead not saved (${res.status})`);
}
