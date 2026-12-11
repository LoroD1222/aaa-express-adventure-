import { defineArrayMember, defineField, defineType } from "sanity";
import { blogPageDefaults, groupPageDefaults } from "../lib/editorial-model";

export const searchGroup = { name: "seo", title: "Search and sharing" };

export const searchEditorFields = [
  defineField({ name: "seoTitle", title: "Search title", type: "string", group: "seo",
    description: "Leave empty to use the default page title." }),
  defineField({ name: "seoDescription", title: "Search description", type: "text", rows: 3, group: "seo",
    description: "Used in search and social previews. Leave empty to use the page description." }),
  defineField({ name: "socialImage", title: "Social sharing photo", type: "tripImage", group: "seo",
    description: "Optional replacement for the default share photo. Include alt text." }),
];

const groups = [{ name: "content", title: "Page content", default: true }, searchGroup];

export const groupPage = defineType({
  name: "aaaJoinGroupPage", title: "Join Group page", type: "document", groups,
  initialValue: {
    heading: groupPageDefaults.heading, emphasis: groupPageDefaults.emphasis, intro: groupPageDefaults.intro,
    packageHeading: groupPageDefaults.packageHeading,
    packages: groupPageDefaults.packageSlugs.map(slug => ({ _type: "reference", _ref: "aaaTrip-" + slug, _key: slug })),
  },
  fields: [
    defineField({ name: "heading", type: "string", group: "content", validation: r => r.required() }),
    defineField({ name: "emphasis", title: "Second heading line (italic)", type: "string", group: "content" }),
    defineField({ name: "intro", title: "Introduction", type: "text", rows: 3, group: "content" }),
    defineField({ name: "cover", title: "Hero photo", type: "tripImage", group: "content" }),
    defineField({ name: "packageHeading", title: "Packages heading", type: "string", group: "content" }),
    defineField({ name: "packages", title: "Featured packages", type: "array", group: "content",
      description: "Choose itineraries in display order. Clear the list to hide the packages section.",
      of: [defineArrayMember({type: "reference", to: [{type: "aaaTrip"}]})], validation: r => r.unique() }),
    ...searchEditorFields,
  ],
  preview: {prepare: () => ({title: "Join Group page"})},
});

export const blogPage = defineType({
  name: "aaaBlogPage", title: "Blog page", type: "document", groups, initialValue: blogPageDefaults,
  fields: [
    defineField({ name: "heading", title: "Page heading", type: "string", group: "content", validation: r => r.required() }),
    defineField({ name: "eyebrow", title: "Text above heading", type: "string", group: "content" }),
    ...searchEditorFields,
  ],
  preview: {prepare: () => ({title: "Blog page"})},
});
