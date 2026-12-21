import { searchEditorFields, searchGroup } from "./editorialPages";
import { defineArrayMember, defineField, defineType } from "sanity";
import { blogSlug } from "../lib/blog-model";

export const editorialBodyField = defineField({ name: "body", type: "array", validation: r => r.required().min(1), of: [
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
    ]});

export const article = defineType({
  name: "aaaBlogPost",
  title: "Blog article",
  type: "document",
  groups: [{name: "content", title: "Article", default: true}, searchGroup],
  fields: [
    defineField({ name: "title", group: "content", type: "string", validation: r => r.required() }),
    defineField({ name: "slug", group: "content", title: "Article URL", type: "slug", options: { source: "title" },
      readOnly: ({document}) => (document?._id ?? "").replace(/^drafts\./, "").startsWith("aaaBlogPost-wp-"),
      validation: r => r.required().custom(v => !v?.current || blogSlug.test(v.current) || "Use lowercase letters, numbers and hyphens.") }),
    defineField({ name: "author", group: "content", type: "string", initialValue: "AAA Express Adventure", validation: r => r.required() }),
    defineField({ name: "publishedAt", group: "content", title: "Publication date", type: "datetime", initialValue: () => new Date().toISOString(), validation: r => r.required() }),
    defineField({ name: "modifiedAt", group: "content", title: "Last editorial revision", type: "datetime" }),
    defineField({ name: "description", group: "content", title: "Article summary", type: "text", rows: 3, validation: r => r.required() }),
    ...searchEditorFields,
    defineField({ name: "cover", group: "content", title: "Cover photo", type: "tripImage", validation: r => r.required() }),
    defineField({ ...editorialBodyField, group: "content" }),
  ],
  orderings: [{title:"Newest first", name:"newest", by:[{field:"publishedAt",direction:"desc"}]}],
  preview: {select:{title:"title",subtitle:"publishedAt",media:"cover.image"}},
});
