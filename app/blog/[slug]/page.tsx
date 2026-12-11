import Link from "next/link";
import { notFound } from "next/navigation";
import { PortableText, type PortableTextComponents } from "@portabletext/react";
import { Action, Arrow, Photo } from "@/components/ui";
import { getBlogPost, getBlogPosts, publicationDate } from "@/lib/blog";
import { blogImage, blogTable } from "@/lib/blog-model";
import { BreadcrumbSchema, JsonLd, seo } from "@/lib/seo";
import { company, origin } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

const components: PortableTextComponents = {
  marks: {
    link: ({value, children}) => {
      const href = value?.href;
      if (typeof href !== "string" || !/^(?:https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(href) || href.includes("\\")) return <>{children}</>;
      return <a href={href}>{children}</a>;
    },
  },
  types: {
    tripImage: ({value}) => {
      const photo = blogImage.parse(value);
      return <figure className="journal-inline-photo">
        <Photo src={photo.bundledPath} alt={photo.alt} sizes="(max-width: 800px) 92vw, 740px"/>
        {photo.caption && <figcaption>{photo.caption}</figcaption>}
      </figure>;
    },
    blogTable: ({value}) => {
      const [head, ...rows] = blogTable.parse(value).rows;
      return <div className="journal-table"><table>
        <thead><tr>{head.cells.map((cell, i)=><th key={i} scope="col">{cell}</th>)}</tr></thead>
        <tbody>{rows.map(row=><tr key={row._key}>{row.cells.map((cell,i)=><td key={i}>{cell}</td>)}</tr>)}</tbody>
      </table></div>;
    },
  },
};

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
        <div className="journal-body"><PortableText value={post.body} components={components}/></div>
        <aside className="journal-related">
          <h2>More from the blog</h2>
          {all.filter(other => other._id !== post._id).slice(0, 3).map(other => (
            <Link key={other._id} href={"/blog/" + other.slug.current} className="journal-related-link">
              <span>{other.title}</span>
              <Arrow diagonal />
            </Link>
          ))}
          <Action href="/inquiry">Plan my trip</Action>
        </aside>
      </div>
    </article>
  </>;
}
