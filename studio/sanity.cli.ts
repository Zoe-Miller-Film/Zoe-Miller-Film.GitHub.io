import { defineCliConfig } from "sanity/cli";

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID,
    dataset: process.env.SANITY_STUDIO_DATASET ?? "production",
  },
  // Deployed to https://<studioHost>.sanity.studio by `bun run deploy`.
  studioHost: process.env.SANITY_STUDIO_HOSTNAME,
  // Pins the deployed studio so `sanity deploy` doesn't prompt for it.
  deployment: { appId: "xhe7p3iiqznxj6r36nzhowuu" },
});
