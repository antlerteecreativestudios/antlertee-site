import { ClientWork, LogoStrip } from "@/components/home/ClientWork";
import { FloorStrip } from "@/components/home/FloorStrip";
import { HomeHero } from "@/components/home/HomeHero";
import { Orbit } from "@/components/home/Orbit";
import { ProcessProof } from "@/components/home/ProcessProof";
import { Statement } from "@/components/home/Statement";
import { WorkGallery } from "@/components/home/WorkGallery";
import { Rack } from "@/components/product/Rack";
import { QuoteCta } from "@/components/QuoteCta";
import { SITE_URL, brand, contact, facts } from "@/content/site";
import { getProducts } from "@/lib/cms/content";
import { pageMeta } from "@/lib/meta";
import { jsonLdScript } from "@/lib/json-ld";

export const metadata = pageMeta({
  title: "Custom clothing manufacturer in Pakistan | Antlertee",
  description: `Custom hoodies, tees, jackets, denim and jerseys for clothing brands, merch, teams and events, made in Karachi. Print, embroidery and washes in-house. MOQ ${facts.moq}, shipped worldwide.`,
  path: "/",
  absoluteTitle: true,
});

const organization = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: brand.name,
  url: `${SITE_URL}/`,
  logo: `${SITE_URL}/brand/logo-full-ink.png`,
  email: contact.email,
  telephone: contact.whatsappDisplay.replace(/\s/g, ""),
  sameAs: [contact.instagram, contact.facebook, contact.linkedin],
  address: { "@type": "PostalAddress", addressLocality: brand.city, addressCountry: "PK" },
  description: brand.description,
};

const website = { "@context": "https://schema.org", "@type": "WebSite", name: brand.name, alternateName: "Antlertee", url: `${SITE_URL}/` };

export default async function HomePage() {
  const products = await getProducts();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript([organization, website]) }} />
      <HomeHero />
      <LogoStrip />
      <Statement />
      <WorkGallery />
      <FloorStrip />
      <Orbit />
      <Rack
        products={products.filter((p) => p.featured)}
        totalCount={products.length}
        basePath="/"
        title="The rack"
        intro="Pick a base, we build it to your spec. Open a piece to see fabric, weight and finishes."
      />
      <ClientWork />
      <ProcessProof />
      <QuoteCta />
    </>
  );
}
