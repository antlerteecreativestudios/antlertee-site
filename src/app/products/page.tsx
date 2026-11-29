import { Rack } from "@/components/product/Rack";
import { QuoteCta } from "@/components/QuoteCta";
import { facts } from "@/content/site";
import { getProducts } from "@/lib/cms/content";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({
  title: "Private-label hoodies, tees and jackets",
  description: `Heavyweight tees, hoodies, outerwear, denim and jerseys, built to your spec under your label. MOQ ${facts.moq}.`,
  path: "/products/",
});

export default async function ProductsPage() {
  const products = await getProducts();
  return (
    <>
      <Rack
        products={products}
        totalCount={products.length}
        basePath="/products/"
        showFilters
        titleAs="h1"
        title="The rack"
        intro={`${products.length} bases. Pick one, make it yours.`}
      />
      <QuoteCta title={"Don't see it?\nWe'll build it"} />
    </>
  );
}
