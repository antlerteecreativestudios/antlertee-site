import { PageHero } from "@/components/PageHero";
import Link from "next/link";
import { Picture } from "@/components/Picture";
import { QuoteCta } from "@/components/QuoteCta";
import { Reveal } from "@/components/Reveal";
import { formatPostDate, type Post } from "@/content/blog";
import { SITE_URL, brand } from "@/content/site";
import { getPosts } from "@/lib/cms/content";
import { pageMeta } from "@/lib/meta";
import { jsonLdScript } from "@/lib/json-ld";

export const metadata = pageMeta({
  title: "Clothing manufacturing guides for brands",
  description:
    "Plain-English guides from a Karachi garment studio: tech packs, GSM, washes and how a private-label order runs from sample to bulk.",
  path: "/blog/",
});

const blogJsonLd = (posts: Post[]) => ({
  "@context": "https://schema.org",
  "@type": "Blog",
  name: `${brand.name} blog`,
  url: `${SITE_URL}/blog/`,
  blogPost: posts.map((p) => ({
    "@type": "BlogPosting",
    headline: p.title,
    datePublished: p.date,
    url: `${SITE_URL}/blog/${p.slug}/`,
  })),
});

export default async function BlogPage() {
  const posts = await getPosts();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(blogJsonLd(posts)) }} />
      <PageHero
        id="blog-title"
        title={<>Made<br />clear</>}
        line="Learn it before your factory bills you for it."
        clip="night-set"
      />

      <section className="section" data-nav="light" data-snap="edge" aria-label="All posts">
        <ul className="blog-grid">
          {posts.map((p, i) => (
            <Reveal as="li" key={p.slug} delay={(i % 2) * 0.08} className="blog-item">
              <Link className="blog-card" href={`/blog/${p.slug}/`}>
                <span className="blog-media">
                  <Picture id={p.image} sizes="(max-width: 860px) 92vw, 44vw" />
                  <span className="blog-tag br">{p.tag}</span>
                </span>
                <span className="blog-meta br">
                  {formatPostDate(p.date)} &nbsp;·&nbsp; {p.readMinutes} min read
                </span>
                <h2 className="blog-title">{p.title}</h2>
                <p className="blog-sum">{p.summary}</p>
                <span className="blog-more">Read the guide →</span>
              </Link>
            </Reveal>
          ))}
        </ul>
      </section>

      <QuoteCta />
    </>
  );
}
