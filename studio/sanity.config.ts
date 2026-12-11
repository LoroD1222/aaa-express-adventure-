import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { schemaTypes } from "./schema";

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
      S.documentTypeListItem("groupDeparture").title("Group Departures"),
    ]),
  })],
  document: {
    actions: (actions, {schemaType}) => ["aaaJoinGroupPage", "aaaBlogPage"].includes(schemaType)
      ? actions.filter(({action}) => action !== "duplicate") : actions,
    newDocumentOptions: (options) => options.filter(({ templateId }) => !["aaaTrip", "aaaJoinGroupPage", "aaaBlogPage"].includes(templateId)),
  },
  schema: { types: schemaTypes },
});
