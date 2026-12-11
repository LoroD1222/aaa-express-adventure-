import Link from "next/link";
import { Photo } from "@/components/ui";
import { getBlogPosts, publicationDate } from "@/lib/blog";
import { BreadcrumbSchema, seo } from "@/lib/seo";

export const metadata = seo("Tanzania Safari Travel Blog", "Read AAA Express Adventure’s travel guides to Tanzania safari itineraries, flying from Zanzibar and exploring Mikumi National Park.", "/blog", "/blog/game-drive.webp", "A safari vehicle on a grassland track");

export default async function BlogPage() {
  const posts = await getBlogPosts();
  return <>
    <BreadcrumbSchema items={[["Travel blog", "/blog"]]} />
    <section className="wrap journal-index">
      <header><p className="journal-label">AAA Express Adventure</p><h1>Tanzania travel blog</h1></header>
      <div className="journal-stories">
        {posts.map((post, i) => <article key={post._id}>
          <Link href={"/blog/"+post.slug.current} className="journal-card">
            <div className="journal-thumb"><Photo src={post.cover.bundledPath} alt={post.cover.alt} eager={i===0} sizes={i===0?"(max-width: 720px) 91vw, 58vw":"(max-width: 720px) 91vw, 43vw"} /></div>
            <div className="journal-card-copy">
              <time dateTime={post.publishedAt}>{publicationDate(post.publishedAt)}</time>
              <h2>{post.title}</h2><p>{post.description}</p>
              <span className="journal-read">Read article <span aria-hidden="true">↗</span></span>
            </div>
          </Link>
        </article>)}
        {posts.length === 0 && <p>New travel guides will appear here as they’re published.</p>}
      </div>
    </section>
  </>;
}
