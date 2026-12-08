/** Where a visitor came from, for the lead page: campaign tags, else an ad click id, else the referring site. */
export function cameFrom(landingUrl: string, referrer: string): string {
  const url = new URL(landingUrl);
  const q = url.searchParams;
  const tags = ["utm_source", "utm_medium", "utm_campaign"].map((k) => q.get(k)).filter(Boolean).join(" / ");
  if (tags) return tags.slice(0, 200);
  if (q.has("fbclid")) return "Facebook or Instagram link";
  if (q.has("gclid")) return "Google ad";
  const from = URL.canParse(referrer) ? new URL(referrer).hostname : "";
  return from && from !== url.hostname ? from : "Direct or unknown";
}
