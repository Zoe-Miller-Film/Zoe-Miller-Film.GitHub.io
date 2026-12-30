import { defineArrayMember, defineField, defineType } from "sanity";

/** Singleton: the Films section, and which films it shows in what order. */
export const films = defineType({
  name: "films",
  title: "Films",
  type: "document",
  fields: [
    defineField({
      name: "heading",
      type: "string",
      initialValue: "Films",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "films",
      type: "array",
      description: "Drag to reorder. Pick an existing film, or use “Create new” to add one.",
      of: [defineArrayMember({ type: "reference", to: [{ type: "film" }] })],
      validation: (rule) => rule.unique(),
    }),
  ],
  preview: {
    prepare: () => ({ title: "Films" }),
  },
});
