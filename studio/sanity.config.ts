import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { visionTool } from "@sanity/vision";
import { schemaTypes, singletonTypes } from "./schemaTypes";

const projectId = process.env.SANITY_STUDIO_PROJECT_ID;
if (!projectId) {
  throw new Error("SANITY_STUDIO_PROJECT_ID is not set: copy studio/.env.example to studio/.env and fill it in.");
}
const dataset = process.env.SANITY_STUDIO_DATASET ?? "production";

export default defineConfig({
  name: "default",
  title: "Zoe Miller Film",
  projectId,
  dataset,

  plugins: [
    structureTool({
      // Each singleton opens straight into its one document, whose ID matches its type.
      structure: (S) =>
        S.list()
          .title("Content")
          .items([
            ...[...singletonTypes].map((type) =>
              S.documentTypeListItem(type).child(S.document().schemaType(type).documentId(type)),
            ),
            S.divider(),
            S.documentTypeListItem("film").title("All films"),
          ]),
    }),
    visionTool(),
  ],

  schema: {
    types: schemaTypes,
    // Hide singletons from "Create new document" so a second copy can't be made.
    templates: (templates) => templates.filter(({ schemaType }) => !singletonTypes.has(schemaType)),
  },

  document: {
    // Singletons can be edited and published, but not duplicated or deleted.
    actions: (actions, { schemaType }) =>
      singletonTypes.has(schemaType)
        ? actions.filter(({ action }) => action && ["publish", "discardChanges", "restore"].includes(action))
        : actions,
  },
});
