import { PortableText, type PortableTextComponents } from "@portabletext/react";
import { Photo } from "@/components/ui";
import { blogImage, blogTable, type BlogPost } from "@/lib/blog-model";

const components: PortableTextComponents = {
  block: {
    h2: ({ value, children }) => {
      const text = value.children.map(child => child.text).join("").trim();
      return <h2 id={/^frequently asked questions$/i.test(text) ? "faq" : undefined}>{children}</h2>;
    },
  },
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
      return <>
        {head.cells.length > 3 && <p className="journal-table-hint">Scroll the table to see all columns.</p>}
        <div className="journal-table" role="region" aria-label="Comparison table" tabIndex={0}>
          <table>
            <thead><tr>{head.cells.map((cell, i)=><th key={i} scope="col">{cell}</th>)}</tr></thead>
            <tbody>{rows.map(row=><tr key={row._key}>{row.cells.map((cell,i)=><td key={i}>{cell}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </>;
    },
  },
};

export function EditorialBody({ body }: { body: BlogPost["body"] }) {
  return <PortableText value={body} components={components} />;
}
