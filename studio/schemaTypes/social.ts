import { defineArrayMember, defineField, defineType } from "sanity";

/** Singleton: the Social section, showing Zoe's social media work as embedded posts. */
export const social = defineType({
  name: "social",
  title: "Social",
  type: "document",
  fields: [
    defineField({
      name: "heading",
      type: "string",
      initialValue: "Social",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "intro",
      type: "text",
      rows: 3,
      description: "Optional short paragraph under the heading.",
      validation: (rule) => rule.max(300),
    }),
    defineField({
      name: "posts",
      type: "array",
      description:
        "Drag to reorder. Portrait posts share one row; landscape YouTube videos go below it, two or three to a row. The section is hidden until it has a post.",
      of: [defineArrayMember({ type: "socialPost" })],
    }),
  ],
  preview: {
    prepare: () => ({ title: "Social" }),
  },
});
