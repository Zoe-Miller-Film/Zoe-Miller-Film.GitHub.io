import { defineField, defineType } from "sanity";

/** An image that always carries alt text for screen readers. */
export const accessibleImage = defineType({
  name: "accessibleImage",
  title: "Image",
  type: "image",
  options: { hotspot: true },
  fields: [
    defineField({
      name: "alt",
      title: "Alt text",
      type: "string",
      description: "Describe the image for people who can't see it.",
      validation: (rule) => rule.required(),
    }),
  ],
  validation: (rule) => rule.required(),
});
