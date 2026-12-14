import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductDetails } from "@/components/product/ProductDetails";
import { ProductStage } from "@/components/product/ProductGallery";
import { BayContents, GarmentArt, Wardrobe, bayStyle } from "@/components/product/Wardrobe";
import { QuoteCta } from "@/components/QuoteCta";
import type { Category, Product } from "@/content/products";
import { services } from "@/content/services";
import { SITE_URL, brand, facts } from "@/content/site";
import { getProduct, getProducts } from "@/lib/cms/content";
import { absoluteUrl } from "@/lib/media";
import { clipDescription, pageMeta } from "@/lib/meta";
import { slotImage } from "@/server/media";
import { jsonLdScript } from "@/lib/json-ld";

/** The technique page a product links to when no page lists it on its shelf. */
const CATEGORY_SERVICE: Record<Category, string> = {
  Knitwear: "acid-wash-manufacturer",
  Fleece: "hoodie-manufacturer-pakistan",
  Outerwear: "reflective-jacket-manufacturer",
  Denim: "denim-manufacturer",
  Jerseys: "print-and-embroidery",
  "Embroidery & Print": "print-and-embroidery",
};

interface Params {
  params: Promise<{ slug: string }>;
}

/** "a, b and c" */
const listJoin = (items: string[]) => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`);
/** Lower-cases a leading capital for mid-sentence use, but leaves acronyms like "GSM" or "3D" alone. */
const midSentence = (s: string) => (/^[A-Z][a-z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s);
/** Spec rows that describe the garment itself (not QC or decoration), for the sentence on the page. */
const BASE_SPECS = ["Fabric", "Weight", "Fit", "Shell", "Lining", "Body", "Base", "Cut"];

/** Categories where we knit or choose the fabric weight, so GSM and fit can change. */
const CUSTOM_GSM: Category[] = ["Knitwear", "Fleece", "Jerseys"];

/** Questions buyers ask about any piece, answered from the product's own fields and the site facts (no new claims). */
function productFaq(product: Product): { q: string; a: string }[] {
  const name = product.name.toLowerCase();
  const items = [
    {
      q: `What is the minimum order for the ${name}?`,
      a: `${product.moq}. Sizes can be split inside that quantity. Tell us the colours and sizes and we confirm the split with the quote.`,
    },
    {
      q: `How much does a custom ${name} cost?`,
      a: `The price depends on fabric, weight, decoration and quantity, so we quote each order. Send your spec and quantity and we reply on WhatsApp or email with a price.`,
    },
    {
      q: "How long do the sample and bulk order take?",
      a: `A sample takes ${facts.sampling}. Typical bulk turnaround is ${facts.turnaround}; we confirm the timeline for your order with the quote.`,
    },
    {
      q: "Can I use my own brand label and artwork?",
      a: "Yes. We make it under your label, with your artwork, colours and packing instructions. Send a tech pack, a mockup or a reference photo.",
    },
    {
      q: "Do you ship outside Pakistan?",
      a: `Yes. We make everything in ${brand.city} and ship worldwide.`,
    },
  ];
  if (CUSTOM_GSM.includes(product.category)) {
    items.splice(2, 0, {
      q: `Can I change the fabric weight or fit of the ${name}?`,
      a: "Yes. Tell us the GSM and fit you want, or send a garment you like, and we match it in the sample.",
    });
  }
  return items;
}

// Products added in the content studio get their page on first visit (and are then cached), without a redeploy.
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await getProducts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return {};
  const img = await slotImage(product.image);
  return pageMeta({
    title: product.seoTitle ?? `${product.name} manufacturer`,
    description: product.seoDescription ?? clipDescription(product.description, `MOQ ${product.moq}.`),
    path: `/products/${product.slug}/`,
    image: { url: img.src, width: img.width, height: img.height, alt: img.alt },
  });
}

export default async function ProductPage({ params }: Params) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();
  const service = services.find((s) => s.products.includes(product.slug)) ?? services.find((s) => s.slug === CATEGORY_SERVICE[product.category]);
  const related = (await getProducts()).filter((p) => p.category === product.category && p.slug !== product.slug).slice(0, 4);
  // Prices are on request (B2B), so this is described as an item page with breadcrumbs rather than a schema.org Product:
  // Google requires a price, review or rating on Product, and would list every product page as an error otherwise.
  const url = `${SITE_URL}/products/${product.slug}/`;
  const faq = productFaq(product);
  const baseSpec = product.specs.filter((s) => BASE_SPECS.includes(s.label)).map((s) => midSentence(s.value));
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ItemPage",
        "@id": url,
        url,
        name: product.name,
        description: product.description,
        primaryImageOfPage: absoluteUrl((await slotImage(product.image)).src, SITE_URL),
        about: { "@type": "Thing", name: `${product.name}, ${product.category.toLowerCase()} made to order` },
        publisher: { "@type": "Organization", name: brand.name, url: `${SITE_URL}/` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Products", item: `${SITE_URL}/products/` },
          { "@type": "ListItem", position: 3, name: product.name, item: url },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }} />
      <article className="pdp-page fit-bands" data-snap="fit" aria-labelledby="product-title">
        <div className="band band-ink band-head is-first" data-nav="dark">
          <Link className="pill" href="/products/">
            ← All products
          </Link>
          <p className="br kicker">
            {product.category} &nbsp;/&nbsp; {product.sub}
          </p>
        </div>
        <div className="band band-paper band-main" data-nav="light">
          <div className="pdp">
            <ProductStage product={product} />
            <ProductDetails product={product} headingId="product-title" headingLevel="h1" inBands />
          </div>
        </div>
        <div className="band band-yellow band-foot pdp-buy" data-nav="yellow">
          <p className="pdp-price">Price on request</p>
          <Link className="pill inked lg" href={`/contact/?product=${product.slug}#quote`}>
            Request a quote
          </Link>
        </div>
      </article>

      <section className="post-body-wrap" data-nav="light" data-snap="edge" aria-labelledby="order-title">
        <div className="post-body prose-lg">
          <h2 className="post-h2">Made to order for your brand</h2>
          <p>
            We make the {product.name.toLowerCase()} for clothing brands, merch drops, teams and events, under your own label.
            {baseSpec.length > 0 && <> Our base spec is {baseSpec.join(", ")}, and we change it to yours.</>}{" "}
            {product.finishes.length > 0 && <>You can finish it with {listJoin(product.finishes.map(midSentence))}.</>}
          </p>
          <h2 id="order-title" className="post-h2">
            How to order the {product.name.toLowerCase()}
          </h2>
          <ul className="post-list">
            <li>
              <strong>Send your spec.</strong> Colours, artwork, sizes and labels, or build a{" "}
              <Link href="/tech-pack-builder/">free tech pack</Link>. Ask if you want a different finish.
            </li>
            <li>
              <strong>Approve a sample.</strong> Sampling takes {facts.sampling}. Check fit, weight, colour and decoration before bulk.
            </li>
            <li>
              <strong>Order bulk.</strong> Minimum {product.moq}. Made in our Karachi unit, packed to your instructions and shipped worldwide.
            </li>
          </ul>
          {service && (
            <p>
              <Link href={`/manufacturing/${service.slug}/`}>{service.label}: fabrics, methods and what to send</Link>
            </p>
          )}
          {/* Plain questions and answers, always in the page, so search engines and AI assistants can read every answer. */}
          <h2 className="post-h2">Questions about the {product.name.toLowerCase()}</h2>
          {faq.map((f) => (
            <div key={f.q}>
              <h3 className="post-h3">{f.q}</h3>
              <p>{f.a}</p>
            </div>
          ))}
        </div>
      </section>

      {related.length > 0 && (
        <section className="pdp-more fit band-ink" data-nav="dark" data-snap="fit" aria-labelledby="related-title">
          <Wardrobe
            cornice={
              <h2 id="related-title" className="wd-engrave">
                More {product.category}
              </h2>
            }
          >
            <div className="wd-bay" style={bayStyle(related.length)}>
              <BayContents count={related.length}>
                {related.map((p) => (
                  <li key={p.slug} className="wd-item">
                    <Link className="wd-garment" href={`/products/${p.slug}/`} aria-label={`${p.name}, ${p.sub}`}>
                      <GarmentArt product={p} />
                    </Link>
                  </li>
                ))}
              </BayContents>
            </div>
          </Wardrobe>
        </section>
      )}
      <QuoteCta title={`Make it\nyours`} />
    </>
  );
}
