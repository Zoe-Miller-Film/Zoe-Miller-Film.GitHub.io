import { defineField, defineType } from "sanity";

/** One project Zoe cast. */
export const castingCredit = defineType({
  name: "castingCredit",
  title: "Credit",
  type: "object",
  fields: [
    defineField({
      name: "title",
      type: "string",
      description: "The name of the project.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "format",
      title: "Type of project",
      type: "string",
      description: "Optional, e.g. “Feature”, “Thesis Short” or “Music Video”.",
    }),
    defineField({
      name: "note",
      type: "string",
      description: "Optional line under the title, e.g. “Directed by Jane Doe”.",
    }),
    defineField({
      name: "url",
      title: "Link",
      type: "url",
      description: "Optional. Where to watch or read about the project. Clicking the title opens it in a new tab.",
      validation: (rule) => rule.uri({ scheme: ["https", "http"] }),
    }),
  ],
  preview: {
    select: { title: "title", subtitle: "format" },
  },
});
