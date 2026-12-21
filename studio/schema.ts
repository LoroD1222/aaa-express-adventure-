import { blogPage, groupPage, searchEditorFields, searchGroup } from "./editorialPages";
import { article } from "./blogPost";
import { destinationGuide } from "./destinationGuide";
import { groupDeparture } from "./groupDeparture";
import { itineraryLink, relatedPagesField } from "./itineraryLink";
import { money } from "./money";
import { defineArrayMember, defineField, defineType, getPublishedId } from "sanity";
import { accommodationKinds, tripBudgets, tripCategories, tripCurrencies, tripDocumentId, tripSlugPattern } from "../lib/sanity-trip-model";

import { trips } from "../lib/site";

const bundledSlugs = new Set(trips.map(trip => trip.slug));

const image = defineType({
  name: "tripImage", title: "Trip image", type: "object",
  fields: [
    defineField({ name: "image", type: "image", options: { hotspot: true }, validation: (rule) => rule.custom((value, context) => {
      const original = context.parent as { bundledPath?: string } | undefined;
      return Boolean(value?.asset || original?.bundledPath) || "Choose an image.";
    }) }),
    defineField({ name: "bundledPath", title: "Imported image path", type: "string", readOnly: true, hidden: ({ value }) => !value }),
    defineField({ name: "alt", title: "Alt text", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "caption", type: "string" }),
    defineField({ name: "credit", title: "Photographer or source", type: "string" }),
    defineField({ name: "sourceUrl", type: "url" }),
    defineField({ name: "license", type: "string" }),
    defineField({ name: "licenseUrl", type: "url" }),
  ],
  preview: { select: { title: "alt", media: "image", subtitle: "bundledPath" } },
});

const stop = defineType({
  name: "tripStop", title: "Route stop", type: "object",
  fields: [
    defineField({ name: "name", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "coordinates", type: "geopoint", validation: (rule) => rule.required() }),
    defineField({ name: "destination", title: "Destination page slug", description: "For example, serengeti. Leave blank for a stop without a destination page.", type: "string", validation: (rule) => rule.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/) }),
    defineField({ name: "description", title: "Map description", type: "text", rows: 2 }),
  ],
});

const accommodation = defineType({
  name: "aaaAccommodation", title: "Accommodation", type: "document",
  fields: [
    defineField({ name: "name", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "kind", title: "Type", type: "string", options: { list: [...accommodationKinds] } }),
    defineField({ name: "description", type: "text", rows: 3 }),
    defineField({ name: "photos", type: "array", of: [defineArrayMember({ type: "tripImage" })] }),
  ],
  preview: { select: { title: "name", subtitle: "kind", media: "photos.0.image" } },
});

const day = defineType({
  name: "tripDay", title: "Itinerary day", type: "object",
  fields: [
    defineField({ name: "label", description: "For example, Arrival or Day 1. Entries appear in this list’s order.", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "title", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "description", type: "text", rows: 5, validation: (rule) => rule.required() }),
    defineField({ ...relatedPagesField, description: "Add links beside this day's description. Drag items to reorder them." }),
    defineField({ name: "meals", type: "string" }),
    defineField({ name: "stay", title: "Overnight stay note", type: "string" }),
    defineField({
      name: "accommodations", title: "Accommodation options", type: "array",
      description: "Choose stays from Accommodations. Guests can switch between options when you link more than one.",
      of: [defineArrayMember({ type: "reference", to: [{ type: "aaaAccommodation" }] })],
      validation: (rule) => rule.unique(),
    }),
    defineField({ name: "stayPhotos", title: "Day-specific stay photos", type: "array", of: [defineArrayMember({ type: "tripImage" })] }),
    defineField({ name: "image", type: "tripImage" }),
    defineField({ name: "stops", title: "Route stops", type: "array", of: [defineArrayMember({ type: "tripStop" })] }),
  ],
  preview: { select: { title: "title", subtitle: "label", media: "image.image" } },
});

const trip = defineType({
  name: "aaaTrip", title: "Itinerary", type: "document",
  groups: [
    { name: "overview", title: "Overview", default: true },
    { name: "media", title: "Photos" },
    { name: "itinerary", title: "Day by day" },
    { name: "details", title: "Inclusions, price & FAQs" },
    { name: "publishing", title: "Publishing" },
    searchGroup,
  ],
  fields: [
    defineField({ name: "title", type: "string", group: "overview", validation: (rule) => rule.required() }),
    defineField({ name: "description", title: "Trip summary", type: "text", rows: 3, group: "overview", validation: (rule) => rule.required() }),
    defineField({ name: "type", title: "Trip category", type: "string", options: { list: [...tripCategories] }, group: "overview", validation: (rule) => rule.required() }),
    defineField({ name: "budget", title: "Budget category", type: "string", options: { list: [...tripBudgets] }, group: "overview", validation: (rule) => rule.required() }),
    defineField({ name: "stay", title: "Accommodation label", type: "string", group: "overview", validation: (rule) => rule.required() }),
    defineField({ name: "activity", title: "Activity label", type: "string", group: "overview", validation: (rule) => rule.required() }),
    defineField({ name: "parks", title: "Destination page slugs", type: "array", group: "overview", of: [defineArrayMember({ type: "string", validation: (rule) => rule.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/) })], validation: (rule) => rule.unique() }),
    defineField({ name: "overviewTitle", type: "string", group: "overview" }),
    defineField({ name: "overview", title: "Additional overview paragraphs", type: "array", group: "overview", of: [defineArrayMember({ type: "text", rows: 3 })] }),
    defineField({ name: "highlights", type: "array", group: "overview", of: [defineArrayMember({ type: "string" })] }),
    defineField({ name: "cover", title: "Catalog cover", type: "tripImage", group: "media" }),
    defineField({ name: "hero", title: "Trip page hero", type: "tripImage", group: "media" }),
    defineField({ name: "gallery", type: "array", of: [defineArrayMember({ type: "tripImage" })], group: "media" }),
    defineField({ name: "durationDays", title: "Advertised duration in days", description: "Arrival and departure can have separate entries below.", type: "number", group: "itinerary", validation: (rule) => rule.required().integer().min(1).max(60) }),
    defineField({ ...relatedPagesField, group: "itinerary", description: "Add links that apply to the whole trip. They appear above the day-by-day itinerary." }),
    defineField({ name: "days", type: "array", of: [defineArrayMember({ type: "tripDay" })], group: "itinerary", validation: (rule) => rule.required().min(1).max(70) }),
    defineField({ name: "inclusions", type: "array", group: "details", of: [defineArrayMember({ name: "inclusionGroup", type: "object", fields: [
      defineField({ name: "title", type: "string", validation: (rule) => rule.required() }),
      defineField({ name: "items", type: "array", of: [defineArrayMember({ type: "string" })], validation: (rule) => rule.required().min(1) }),
    ] })] }),
    defineField({ name: "exclusions", type: "text", rows: 4, group: "details" }),
    defineField({ name: "price", title: "Starting price per person", description: "Leave empty for a quote-only trip.", type: "object", group: "details", fields: [
      defineField({ name: "amount", type: "number", validation: (rule) => rule.required().positive() }),
      defineField({ name: "currency", type: "string", options: { list: [...tripCurrencies] }, validation: (rule) => rule.required() }),
    ] }),
    defineField({ name: "faqs", title: "FAQs", type: "array", group: "details", of: [defineArrayMember({ name: "tripFaq", type: "object", fields: [
      defineField({ name: "question", type: "string", validation: (rule) => rule.required() }),
      defineField({ name: "answer", type: "text", rows: 3, validation: (rule) => rule.required() }),
    ] })] }),
    defineField({
      name: "slug", title: "Public URL slug", type: "slug", group: "publishing",
      description: "Generate this from the title for a new itinerary. The public address is /safaris/ followed by this slug.",
      options: { source: "title" },
      readOnly: ({document}) => getPublishedId(document?._id ?? "").startsWith("aaaTrip-"),
      validation: rule => rule.required().custom((value, {document}) => {
        const slug = value?.current;
        if (!slug) return true;
        if (!tripSlugPattern.test(slug)) return "Use lowercase letters, numbers and hyphens.";
        return !bundledSlugs.has(slug) || getPublishedId(document?._id ?? "") === tripDocumentId(slug)
          || "This address belongs to an existing itinerary. Choose another slug.";
      }),
    }),
    ...searchEditorFields,
    defineField({ name: "legacyPaths", title: "Existing redirects", type: "array", of: [defineArrayMember({ type: "string" })], readOnly: true, group: "publishing" }),
    defineField({ name: "featuredOrder", title: "Homepage order", description: "Leave empty to omit this trip from homepage highlights. Lower numbers appear first.", type: "number", group: "publishing", validation: (rule) => rule.integer().min(0) }),
    defineField({ name: "relatedTrips", type: "array", of: [defineArrayMember({ type: "reference", to: [{ type: "aaaTrip" }] })], group: "publishing", validation: (rule) => rule.unique() }),
  ],
  preview: { select: { title: "title", subtitle: "type", media: "cover.image" } },
});

export const schemaTypes = [image, stop, itineraryLink, day, trip, accommodation, money, groupDeparture, article, groupPage, blogPage, destinationGuide];
