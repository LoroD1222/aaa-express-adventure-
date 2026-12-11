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
      S.documentTypeListItem("aaaTrip").title("Itineraries"),
      S.documentTypeListItem("aaaAccommodation").title("Accommodations"),
      S.documentTypeListItem("aaaBlogPost").title("Blog articles"),
      S.documentTypeListItem("groupDeparture").title("Group Departures"),
    ]),
  })],
  document: {
    newDocumentOptions: (options) => options.filter(({ templateId }) => templateId !== "aaaTrip"),
  },
  schema: { types: schemaTypes },
});
