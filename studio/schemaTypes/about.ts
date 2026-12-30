import { defineArrayMember, defineField, defineType } from "sanity";

/** Singleton: the About section. */
export const about = defineType({
  name: "about",
  title: "About",
  type: "document",
  fields: [
    defineField({
      name: "heading",
      type: "string",
      initialValue: "About",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "portrait",
      type: "accessibleImage",
      description: "Floats to the right of the bio; full width above it on phones. Portrait orientation works best.",
    }),
    defineField({
      name: "bio",
      type: "array",
      description: "The first paragraph opens with a large drop cap.",
      // Paragraphs only: headings and lists would break the magazine-style layout.
      of: [
        defineArrayMember({
          type: "block",
          styles: [{ title: "Paragraph", value: "normal" }],
          lists: [],
          marks: {
            decorators: [
              { title: "Italic", value: "em" },
              { title: "Bold", value: "strong" },
            ],
            annotations: [
              defineArrayMember({
                name: "link",
                title: "Link",
                type: "object",
                fields: [
                  defineField({
                    name: "href",
                    title: "URL",
                    type: "url",
                    validation: (rule) => rule.required().uri({ scheme: ["http", "https", "mailto"] }),
                  }),
                ],
              }),
            ],
          },
        }),
      ],
      validation: (rule) => rule.required().min(1),
    }),
  ],
  preview: {
    prepare: () => ({ title: "About" }),
  },
});
