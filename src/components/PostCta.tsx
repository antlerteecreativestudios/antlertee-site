import Link from "next/link";
import { whatsappLink } from "@/content/site";

/**
 * A short ask inside long pages (blog posts, client work): readers decide mid-page, not only at the footer.
 * WhatsApp clicks are counted as contact_click by TrackingTags.
 */
export function PostCta({
  title = "Making something like this?",
  text = "Tell us the piece and the quantity. We reply with a price and the next steps.",
  whatsappText = "Hi Antlertee, I'd like a price for a piece.",
}: {
  title?: string;
  text?: string;
  whatsappText?: string;
}) {
  return (
    <aside className="post-cta" aria-label="Get a price">
      <p className="post-cta-title">{title}</p>
      <p className="post-cta-text">{text}</p>
      <p className="post-cta-row">
        <Link className="pill inked lg" href="/contact/#quote">
          Get my price in 1 minute
        </Link>
        <a href={whatsappLink(whatsappText)} target="_blank" rel="noopener noreferrer">
          or ask on WhatsApp
        </a>
      </p>
    </aside>
  );
}
