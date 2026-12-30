import { defineArrayMember, defineField, defineType } from "sanity";

/** One film Zoe has worked on. Shown on the site once it's added to the Films section. */
export const film = defineType({
  name: "film",
  title: "Film",
  type: "document",
  fields: [
    defineField({
      name: "title",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "role",
      type: "string",
      description: "Zoe's role on the film, e.g. “Director” or “Writer & Editor”.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "description",
      title: "Short description",
      type: "text",
      rows: 3,
      description: "Optional. A sentence or two about the film, shown under the role, e.g. a logline.",
      validation: (rule) => rule.max(300),
    }),
    defineField({
      name: "url",
      title: "Link",
      type: "url",
      description: "Optional. Where to watch the film, e.g. on YouTube. Clicking the still opens it in a new tab.",
      validation: (rule) => rule.uri({ scheme: ["https", "http"] }),
    }),
    defineField({
      name: "still",
      type: "accessibleImage",
      description: "A frame from the film. Shown at 16:9: set the hotspot to keep the subject in view.",
    }),
    defineField({
      name: "awards",
      type: "array",
      description: "Awards the film has won. Leave empty if none.",
      of: [
        defineArrayMember({
          name: "award",
          title: "Award",
          type: "object",
          fields: [
            defineField({
              name: "name",
              type: "string",
              description: "e.g. “Best Short Film”.",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "festival",
              title: "Festival or organization",
              type: "string",
              description: "Optional, e.g. “Boston Underground Film Festival 2025”.",
            }),
          ],
          preview: {
            select: { title: "name", subtitle: "festival" },
          },
        }),
      ],
    }),
  ],
  preview: {
    select: { title: "title", subtitle: "role", media: "still" },
  },
});
