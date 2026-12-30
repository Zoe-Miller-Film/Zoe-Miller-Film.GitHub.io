import { defineArrayMember, defineField, defineType } from "sanity";

/** Singleton: the Casting section, listing the projects Zoe has cast. */
export const casting = defineType({
  name: "casting",
  title: "Casting",
  type: "document",
  fields: [
    defineField({
      name: "heading",
      type: "string",
      description: "The large section title, also used for its link in the nav. Keep it to one short word.",
      initialValue: "Casting",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "role",
      type: "string",
      description: "Zoe's job title, e.g. “Casting Director”.",
      initialValue: "Casting Director",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "description",
      type: "text",
      rows: 3,
      description: "Optional. A sentence or two about what the job involved, shown under the role.",
      validation: (rule) => rule.max(400),
    }),
    defineField({
      name: "credits",
      type: "array",
      description: "Drag to reorder. The section is hidden until it has a credit.",
      of: [defineArrayMember({ type: "castingCredit" })],
    }),
  ],
  preview: {
    prepare: () => ({ title: "Casting" }),
  },
});
