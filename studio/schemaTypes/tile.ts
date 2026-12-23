import { defineField, defineType } from "sanity";

/** One relief tile in the wall behind the site's header. */
export const tile = defineType({
  name: "tile",
  title: "Tile",
  type: "object",
  fields: [
    defineField({
      name: "image",
      type: "accessibleImage",
      description: "A square photo of the tile works best.",
    }),
    defineField({
      name: "zoom",
      type: "number",
      description:
        "Zooms in to crop scan borders or white margins off the photo. 1 shows the whole photo; 1.03–1.12 is typical.",
      initialValue: 1,
      validation: (rule) => rule.required().min(1).max(1.5),
    }),
  ],
  preview: {
    select: { title: "image.alt", media: "image" },
  },
});
