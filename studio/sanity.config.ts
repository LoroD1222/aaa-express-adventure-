import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { schemaTypes } from "./schema";
import { guideContent } from "./destinationGuide";
import { destinations } from "../lib/site";

const fixedPages = ["aaaJoinGroupPage", "aaaBlogPage", "aaaDestinationGuide"];

export default defineConfig({
  name: "aaaExpressAdventure",
  title: "AAA Express Adventure",
  projectId: process.env.SANITY_STUDIO_PROJECT_ID!,
  dataset: process.env.SANITY_STUDIO_DATASET || "production",
  plugins: [structureTool({
    structure: (S) => S.list().title("AAA Express Adventure").items([
      ...[["aaaJoinGroupPage", "Join Group page"], ["aaaBlogPage", "Blog page"]].map(([id, title]) =>
        S.listItem().id(id).title(title).child(S.document().schemaType(id).documentId(id))),
      S.divider(),
      S.documentTypeListItem("aaaTrip").title("Itineraries"),
      S.documentTypeListItem("aaaAccommodation").title("Accommodations"),
      S.documentTypeListItem("aaaBlogPost").title("Blog articles"),
      S.listItem().id("destinationGuides").title("Destination guides").child(
        S.list().title("Destination guides").items(destinations.flatMap(destination => {
          const guides = guideContent.filter(guide => guide.destination === destination.slug);
          if (!guides.length) return [];
          return [S.listItem().id(destination.slug).title(destination.name).child(
            S.list().title(destination.name).items(guides.map(guide =>
              S.listItem().id(guide.id).title(guide.title).child(
                S.document().schemaType(guide.type).documentId(guide.id).initialValueTemplate(guide.id),
              ),
            )),
          )];
        })),
      ),
      S.documentTypeListItem("groupDeparture").title("Group Departures"),
    ]),
  })],
  document: {
    actions: (actions, {schemaType}) => fixedPages.includes(schemaType)
      ? actions.filter(({action}) => action !== "duplicate") : actions,
    newDocumentOptions: (options) => options.filter(({ templateId }) =>
      !fixedPages.includes(templateId) && !guideContent.some(guide => guide.id === templateId)),
  },
  schema: {
    types: schemaTypes,
    templates: existing => [
      ...existing,
      ...guideContent.map(guide => ({
        id: guide.id, title: guide.title, schemaType: guide.type, value: guide.value,
      })),
    ],
  },
});
