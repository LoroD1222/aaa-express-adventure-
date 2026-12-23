import { defineArrayMember, defineField, defineType } from "sanity";
import { editorialBodyField } from "./blogPost";
import { searchEditorFields, searchGroup } from "./editorialPages";
import archive from "../lib/destination-guide-archive.json";
import { internalPath } from "../lib/destination-editorial-model";

export const guideContent = archive.map(({ _id, _type, sourcePath: _sourcePath, nearby, ...content }) => ({
  id: _id,
  type: _type,
  title: content.title,
  destination: content.destination,
  value: {
    ...content,
    nearby: nearby.map((link, index) => ({ ...link, _key: "place-" + index, _type: "guideLink" })),
  },
}));

export const destinationGuide = defineType({
  name: "aaaDestinationGuide",
  title: "Destination guide",
  type: "document",
  groups: [{ name: "content", title: "Guide", default: true }, searchGroup],
  fields: [
    defineField({ name: "title", type: "string", group: "content", validation: r => r.required() }),
    defineField({ name: "destination", type: "string", group: "content", readOnly: true, validation: r => r.required() }),
    defineField({ name: "slug", title: "Guide URL", type: "string", group: "content", readOnly: true,
      description: "The destination landing page has an empty guide URL." }),
    defineField({ name: "description", type: "text", rows: 3, group: "content", validation: r => r.required() }),
    defineField({ name: "cover", title: "Cover photo", type: "tripImage", group: "content" }),
    defineField({ ...editorialBodyField, group: "content" }),
    defineField({
      name: "sightDetails", title: "What to see", type: "array", group: "content",
      description: "Add up to three highlights about the wildlife, landscapes or experiences visitors may encounter. Leave empty to use the website’s descriptions.",
      hidden: ({ document }) => Boolean(document?.slug),
      of: [defineArrayMember({
        name: "destinationSight", type: "object",
        fields: [
          defineField({ name: "title", type: "string", validation: r => r.required().max(65) }),
          defineField({ name: "description", type: "text", rows: 3, validation: r => r.required().max(250) }),
        ],
        preview: { select: { title: "title", subtitle: "description" } },
      })],
      validation: r => r.max(3),
    }),
    defineField({
      name: "nearby", title: "Continue your route", type: "array", group: "content",
      of: [defineArrayMember({
        name: "guideLink", type: "object",
        fields: [
          defineField({ name: "label", type: "string", validation: r => r.required() }),
          defineField({ name: "href", title: "Site path", type: "string", validation: r => r.required().regex(internalPath) }),
        ],
        preview: { select: { title: "label", subtitle: "href" } },
      })],
    }),
    defineField({
      name: "packages", title: "Featured packages", type: "array", group: "content",
      description: "Choose up to three packages that visit this destination. The website fills remaining spaces with matching trips.",
      of: [defineArrayMember({ type: "reference", to: [{ type: "aaaTrip" }] })],
      validation: r => r.unique().max(3),
    }),
    ...searchEditorFields,
  ],
  preview: { select: { title: "title", subtitle: "destination", media: "cover.image" } },
});
