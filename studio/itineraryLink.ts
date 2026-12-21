import { defineArrayMember, defineField, defineType } from "sanity";
import guideArchive from "../lib/destination-guide-archive.json";
import { destinationGuidePath } from "../lib/destination-editorial-model";
import { itineraryLinkPath } from "../lib/itinerary-links";
import { destinations } from "../lib/site";

const websitePages = [
  { title: "Home", value: "/" },
  { title: "Safaris", value: "/safaris" },
  { title: "Day Trips", value: "/day-trips" },
  { title: "Kilimanjaro Treks", value: "/kilimanjaro" },
  { title: "Join Group", value: "/join-group" },
  { title: "Destinations", value: "/destinations" },
  { title: "Travel Blog", value: "/blog" },
  { title: "Plan Your Trip", value: "/inquiry" },
  ...destinations.map(destination => ({
    title: destination.name,
    value: destinationGuidePath(destination.slug),
  })),
  ...guideArchive.filter(guide => guide.slug).map(guide => ({
    title: guide.title,
    value: destinationGuidePath(guide.destination, guide.slug),
  })),
];

export const itineraryLink = defineType({
  name: "itineraryLink",
  title: "Related page",
  type: "object",
  initialValue: { kind: "page" },
  fields: [
    defineField({
      name: "label",
      title: "Link text",
      description: "The clickable text guests will see. For example, Great Migration month by month.",
      type: "string",
      validation: rule => rule.required().max(100).custom(value => !value || value.trim().length >= 2 || "Enter at least two characters."),
    }),
    defineField({
      name: "kind",
      title: "Link to",
      type: "string",
      options: {
        list: [
          { title: "Website page or guide", value: "page" },
          { title: "Itinerary, blog article or guide from Studio", value: "document" },
          { title: "Paste a website address", value: "url" },
        ],
      },
      validation: rule => rule.required(),
    }),
    defineField({
      name: "page",
      title: "Website page",
      type: "string",
      options: { list: websitePages },
      hidden: ({ parent }) => parent?.kind !== "page",
      validation: rule => rule.custom((value, { parent }) =>
        (parent as { kind?: string } | undefined)?.kind !== "page" ||
        websitePages.some(page => page.value === value) || "Choose a website page."),
    }),
    defineField({
      name: "target",
      title: "Studio document",
      type: "reference",
      weak: true,
      to: [{ type: "aaaTrip" }, { type: "aaaBlogPost" }, { type: "aaaDestinationGuide" }],
      hidden: ({ parent }) => parent?.kind !== "document",
      validation: rule => rule.custom((value, { parent }) =>
        (parent as { kind?: string } | undefined)?.kind !== "document" || Boolean(value?._ref) || "Choose a Studio document."),
    }),
    defineField({
      name: "url",
      title: "Website address",
      type: "string",
      description: "Enter a site path like /safaris or paste a full AAA Express Adventure page URL. Sections and query parameters are supported.",
      hidden: ({ parent }) => parent?.kind !== "url",
      validation: rule => rule.custom((value, { parent }) =>
        (parent as { kind?: string } | undefined)?.kind !== "url" ||
        Boolean(value && itineraryLinkPath(value)) || "Enter a valid AAA Express Adventure page address."),
    }),
  ],
  preview: {
    select: { title: "label", kind: "kind", page: "page", target: "target.title", url: "url" },
    prepare: ({ title, kind, page, target, url }) => ({
      title: title || "Related page",
      subtitle: kind === "page" ? page : kind === "document" ? target : url,
    }),
  },
});

export const relatedPagesField = defineField({
  name: "relatedPages",
  title: "Related pages",
  type: "array",
  of: [defineArrayMember({ type: "itineraryLink" })],
});
