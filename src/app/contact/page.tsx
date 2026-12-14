import { PageHero } from "@/components/PageHero";
import { Suspense } from "react";
import { QuoteForm } from "@/components/QuoteForm";
import { SITE_URL, brand, contact, facts, whatsappLink } from "@/content/site";
import { getProducts } from "@/lib/cms/content";
import { jsonLdScript } from "@/lib/json-ld";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({
  title: "Get a clothing manufacturing quote",
  description: `Send your product, quantity and deadline. We reply on WhatsApp or email with a quote. MOQ ${facts.moqLong}.`,
  path: "/contact/",
});

function FormFallback() {
  return (
    <p className="leading-relaxed text-mute">
      Loading the quote form… You can also message us on{" "}
      <a className="underline" href={whatsappLink()}>
        WhatsApp {contact.whatsappDisplay}
      </a>{" "}
      or email <a className="underline" href={`mailto:${contact.email}`}>{contact.email}</a>.
    </p>
  );
}

/*
 * Two colour zones: a footage hero (headline and the four ways to reach us, so the top of the page fits one screen)
 * and the paper band that holds the quote form (a form is inherently long, so it scrolls normally).
 */
export default async function ContactPage() {
  const products = await getProducts();
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript({ "@context": "https://schema.org", "@type": "ContactPage", url: `${SITE_URL}/contact/`, mainEntity: { "@type": "Organization", name: brand.name, url: `${SITE_URL}/` } }) }}
      />
      <PageHero id="contact-title" title="Start your drop" line="Send the idea. We send back the price." clip="acid-hoodie">
        <p className="mt-5">
          <a className="pill solid lg" href="#quote">
            Fill the 1-minute form
          </a>
        </p>
        <dl className="ct-facts">
          <div>
            <dt className="br">WhatsApp</dt>
            <dd>
              <a className="ct-big" href={whatsappLink()} target="_blank" rel="noopener noreferrer">
                {contact.whatsappDisplay}
              </a>
            </dd>
          </div>
          <div>
            <dt className="br">Email</dt>
            <dd>
              <a className="ct-big" href={`mailto:${contact.email}`}>
                {contact.email}
              </a>
            </dd>
          </div>
          <div>
            <dt className="br">Minimums</dt>
            <dd>MOQ {facts.moqNote}. Samples take {facts.sampling}.</dd>
          </div>
          <div>
            <dt className="br">Studio</dt>
            <dd>Karachi, Pakistan. Shipping worldwide.</dd>
          </div>
        </dl>
      </PageHero>

      <section id="quote" className="ct-form band-paper" data-nav="light" data-snap="edge" aria-label="Quote form">
        <div className="ct-form-in">
          <Suspense fallback={<FormFallback />}>
            <QuoteForm products={products} />
          </Suspense>
        </div>
      </section>
    </>
  );
}
