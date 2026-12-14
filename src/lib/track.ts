/**
 * Lead events for the tags switched on in the admin: GA4 `generate_lead` (mark it as a key event), Meta `Lead` or
 * `Contact`. Does nothing when no tag is loaded. No separate dataLayer push: the container's Meta tag would repeat it.
 */
export type LeadSource = "quote_form" | "tech_pack_builder" | "tech_pack_upload" | "whatsapp_link" | "email_link";

interface LeadWindow {
  gtag?: (...args: unknown[]) => void;
  fbq?: (...args: unknown[]) => void;
}

export function trackLead(source: LeadSource): void {
  if (typeof window === "undefined") return;
  const w = window as unknown as LeadWindow;
  const isLink = source === "whatsapp_link" || source === "email_link";
  w.gtag?.("event", isLink ? "contact_click" : "generate_lead", { lead_source: source });
  w.fbq?.("track", isLink ? "Contact" : "Lead");
}

/** An email sign-up that is not yet a lead (the tech pack PDF): GA4 `sign_up` and Meta `CompleteRegistration`. */
export function trackSignup(method: "tech_pack_pdf"): void {
  if (typeof window === "undefined") return;
  const w = window as unknown as LeadWindow;
  w.gtag?.("event", "sign_up", { method });
  w.fbq?.("track", "CompleteRegistration");
}
