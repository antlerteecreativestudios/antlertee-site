"use client";

import { NewsletterForm } from "@/components/NewsletterForm";
import { TECH_PACK_PDF } from "@/content/site";
import { trackSignup } from "@/lib/track";

/**
 * The blank tech pack PDF for an email: the download starts as soon as the address is saved. The plain download link
 * stays beside it, so the template is still free with no sign-up (the page and FAQ promise that).
 */
export function TechPackPdfForm() {
  const download = () => {
    trackSignup("tech_pack_pdf");
    const a = document.createElement("a");
    a.href = TECH_PACK_PDF;
    a.download = "";
    document.body.appendChild(a);
    a.click();
    a.remove();
  };
  return (
    <div className="tp-pdf">
      <NewsletterForm
        onDone={download}
        copy={{
          label: "Get the free tech pack PDF",
          cta: "Send me the PDF",
          sending: "Saving…",
          note: "The PDF downloads straight away. We add you to our list for new templates and guides; leave any time.",
          doneTitle: "Your PDF is downloading.",
          doneNote: "Not started? Use the link below. New templates and guides will reach you by email.",
        }}
      />
      <p className="tp-pdf-alt">
        Or <a href={TECH_PACK_PDF} download>download it without an email</a>.
      </p>
    </div>
  );
}
