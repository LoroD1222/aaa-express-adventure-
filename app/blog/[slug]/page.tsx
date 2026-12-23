import Link from "next/link";
import { notFound } from "next/navigation";
import { EditorialBody } from "@/components/editorial-body";
import { TravelGuideLinks, TravelGuidePill } from "@/components/travel-guide-links";
import { Action, Arrow, Photo } from "@/components/ui";
import { getBlogPost, getBlogPosts, publicationDate } from "@/lib/blog";
import { itineraryCollectionsPath } from "@/lib/itinerary-collections";
import { BreadcrumbSchema, JsonLd, seo } from "@/lib/seo";
import { company, origin } from "@/lib/site";
import { travelGuides, type TravelGuideLink } from "@/lib/travel-guide-links";

const articleGuides: Record<string, TravelGuideLink[]> = {
  "how-to-get-from-zanzibar-to-mikumi": [travelGuides.mikumiZanzibar, travelGuides.mikumiDar],
  "mikumi-safari-from-zanzibar": [travelGuides.mikumiZanzibar, travelGuides.mikumiSeasons, travelGuides.zanzibarSafari],
  "how-many-days-tanzania-safari": [travelGuides.tarangire, travelGuides.craterDay, travelGuides.migration],
};

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({params}: Props) {
  const {slug} = await params;
  const post = await getBlogPost(slug);
  if (!post) notFound();
  const base = seo(post.title, post.description, "/blog/"+slug, post.cover.bundledPath, post.cover.alt, post);
  return {...base, openGraph:{...base.openGraph, type:"article" as const, publishedTime:post.publishedAt, modifiedTime:post.modifiedAt ?? undefined, authors:[post.author]}};
}

export default async function BlogArticle({params}: Props) {
  const {slug} = await params;
  const [post, all] = await Promise.all([getBlogPost(slug), getBlogPosts()]);
  if (!post) notFound();
  const path = "/blog/"+slug;
  return <>
    <BreadcrumbSchema items={[["Travel blog", "/blog"], [post.title, path]]} />
    <JsonLd value={{"@context":"https://schema.org", "@type":"BlogPosting", headline:post.title,
      description:post.description, datePublished:post.publishedAt, dateModified:post.modifiedAt || post.publishedAt,
      image:new URL(post.cover.bundledPath,origin).href, mainEntityOfPage:origin+path,
      author:{"@type":["aaaexpressadventure", company.toLowerCase(), "aaa express adventure"].includes(post.author.toLowerCase())?"Organization":"Person",name:post.author},
      publisher:{"@type":"Organization",name:company,url:origin}}} />
    <article className="wrap journal-article">
      <header>
        <Link href="/blog" className="journal-back">
          <Arrow back />
          Travel blog
        </Link>
        <h1>{post.title}</h1>
        <p className="journal-byline"><time dateTime={post.publishedAt}>{publicationDate(post.publishedAt)}</time><span aria-hidden="true">·</span>{post.author==="aaaexpressadventure" ? "AAA Express Adventure" : post.author}</p>
      </header>
      <div className="journal-cover"><Photo src={post.cover.bundledPath} alt={post.cover.alt} sizes="(max-width: 1200px) 94vw, 1200px" eager quality={85}/></div>
      {post.cover.caption && <p className="journal-cover-caption">{post.cover.caption}</p>}
      <div className="journal-columns">
        <div className="journal-body">
          <EditorialBody body={post.body} />
          {slug === "how-many-days-tanzania-safari" && (
            <p>When you know how much time you have,{" "}
              <Link href={itineraryCollectionsPath} prefetch={false}>compare Tanzania itineraries by length</Link>.
            </p>
          )}
          <TravelGuideLinks links={articleGuides[slug] ?? []} label="Related travel guides" />
        </div>
        <aside className="journal-related">
          <h2>More from the blog</h2>
          <ul className="journal-related-posts">
            {all.filter(other => other._id !== post._id).slice(0, 3).map(other => (
              <li key={other._id}><TravelGuidePill href={"/blog/" + other.slug.current} label={other.title} /></li>
            ))}
          </ul>
          <Action href="/inquiry">Plan my trip</Action>
        </aside>
      </div>
    </article>
  </>;
}
