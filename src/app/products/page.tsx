import Link from "next/link";
import { Rack } from "@/components/product/Rack";
import { services } from "@/content/services";
import { QuoteCta } from "@/components/QuoteCta";
import { SITE_URL, facts } from "@/content/site";
import { getProducts } from "@/lib/cms/content";
import { jsonLdScript } from "@/lib/json-ld";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({
  title: "Private-label hoodies, tees and jackets",
  description: `Heavyweight tees, hoodies, outerwear, denim and jerseys, built to your spec under your label. MOQ ${facts.moq}.`,
  path: "/products/",
});

export default async function ProductsPage() {
  const products = await getProducts();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Private-label hoodies, tees and jackets",
    url: `${SITE_URL}/products/`,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: products.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name, url: `${SITE_URL}/products/${p.slug}/` })),
    },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }} />
      <Rack
        products={products}
        totalCount={products.length}
        basePath="/products/"
        showFilters
        titleAs="h1"
        title="The rack"
        intro={`${products.length} bases. Pick one, make it yours.`}
      />
      <nav className="make-links" aria-label="By technique" data-nav="light">
        {services.map((s) => (
          <Link key={s.slug} className="pill lg" href={`/manufacturing/${s.slug}/`}>
            {s.label}
          </Link>
        ))}
      </nav>
      <QuoteCta title={"Don't see it?\nWe'll build it"} />
    </>
  );
}
