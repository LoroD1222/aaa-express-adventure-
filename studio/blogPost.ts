import { defineArrayMember, defineField, defineType } from "sanity";
import { blogSlug } from "../lib/blog-model";

export const article = defineType({
  name: "aaaBlogPost",
  title: "Blog article",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", validation: r => r.required() }),
    defineField({ name: "slug", title: "Article URL", type: "slug", options: { source: "title" },
      readOnly: ({document}) => (document?._id ?? "").replace(/^drafts\./, "").startsWith("aaaBlogPost-wp-"),
      validation: r => r.required().custom(v => !v?.current || blogSlug.test(v.current) || "Use lowercase letters, numbers and hyphens.") }),
    defineField({ name: "author", type: "string", initialValue: "AAA Express Adventure", validation: r => r.required() }),
    defineField({ name: "publishedAt", title: "Publication date", type: "datetime", initialValue: () => new Date().toISOString(), validation: r => r.required() }),
    defineField({ name: "modifiedAt", title: "Last editorial revision", type: "datetime" }),
    defineField({ name: "description", title: "Summary and search description", type: "text", rows: 3, validation: r => r.required() }),
    defineField({ name: "seoTitle", title: "Search title", type: "string" }),
    defineField({ name: "cover", title: "Cover photo", type: "tripImage", validation: r => r.required() }),
    defineField({ name: "body", type: "array", validation: r => r.required().min(1), of: [
      defineArrayMember({ type: "block", styles: [
        {title:"Paragraph", value:"normal"}, {title:"Heading", value:"h2"}, {title:"Subheading", value:"h3"},
        {title:"Small heading", value:"h4"}, {title:"Quote", value:"blockquote"},
      ], marks: { annotations: [{ name:"link", type:"object", title:"Link", fields:[defineField({
        name:"href", title:"Destination", type:"url", validation: r => r.required().uri({allowRelative:true, scheme:["https","http","mailto","tel"]}),
      })] }] } }),
      defineArrayMember({type:"tripImage"}),
      defineArrayMember({name:"blogTable", title:"Comparison table", type:"object", fields:[
        defineField({name:"rows", title:"Rows (first row contains column headings)", type:"array", validation:r=>r.required().min(1), of:[
          defineArrayMember({name:"blogTableRow", type:"object", fields:[
            defineField({name:"cells", type:"array", of:[{type:"string"}], validation:r=>r.required().min(1)}),
          ], preview:{ select:{cells:"cells"}, prepare:({cells})=>({title:cells?.join(" · ")}) } }),
        ]}),
      ],preview:{prepare:()=>({title:"Comparison table"})}}),
    ]}),
  ],
  orderings: [{title:"Newest first", name:"newest", by:[{field:"publishedAt",direction:"desc"}]}],
  preview: {select:{title:"title",subtitle:"publishedAt",media:"cover.image"}},
});
