import { blogPageDefaults } from "@/lib/editorial-model";
import { getEditorialPage } from "@/lib/editorial-pages";
import Image from "next/image";
import Link from "next/link";
import { TravelGuideLinks } from "@/components/travel-guide-links";
import { Arrow } from "@/components/ui";
import { getBlogPosts, publicationDate } from "@/lib/blog";
import { BreadcrumbSchema, seo } from "@/lib/seo";
import { travelGuides } from "@/lib/travel-guide-links";

export async function generateMetadata() {
  return seo("Tanzania Safari Travel Blog", "Read AAA Express Adventure’s travel guides to Tanzania safari itineraries, flying from Zanzibar and exploring Mikumi National Park.", "/blog", "/blog/game-drive.webp", "A safari vehicle on a grassland track", await getEditorialPage("aaaBlogPage"));
}

export default async function BlogPage() {
  const [posts, settings] = await Promise.all([getBlogPosts(), getEditorialPage("aaaBlogPage")]);
  const eyebrow = settings ? settings.eyebrow : blogPageDefaults.eyebrow;
  return <>
    <BreadcrumbSchema items={[["Travel blog", "/blog"]]} />
    <section className="wrap journal-index">
      <header>{eyebrow && <p className="journal-label">{eyebrow}</p>}<h1>{settings?.heading || blogPageDefaults.heading}</h1></header>
      <div className="journal-stories">
        {posts.map((post, i) => <article key={post._id}>
          <Link href={"/blog/"+post.slug.current} className="journal-card">
            <div className="journal-thumb"><Image src={post.cover.bundledPath} alt={post.cover.alt} width={1200} height={800} loading={i === 0 ? "eager" : "lazy"} sizes={i===0?"(max-width: 720px) 91vw, 58vw":"(max-width: 720px) 91vw, 43vw"} /></div>
            <div className="journal-card-copy">
              <time dateTime={post.publishedAt}>{publicationDate(post.publishedAt)}</time>
              <h2>{post.title}</h2><p>{post.description}</p>
              <span className="journal-read">Read article <Arrow diagonal /></span>
            </div>
          </Link>
        </article>)}
        {posts.length === 0 && <p>New travel guides will appear here as they’re published.</p>}
      </div>
      <TravelGuideLinks
        label="Related travel guides"
        links={[travelGuides.migration, travelGuides.craterDay, travelGuides.mikumiZanzibar]}
      />
    </section>
  </>;
}
