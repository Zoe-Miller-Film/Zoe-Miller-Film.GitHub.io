import { defineArrayMember, defineField, defineType } from "sanity";

/** Singleton: the site's name, tagline and the tile wall behind them. */
export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  groups: [
    { name: "header", title: "Header", default: true },
    { name: "tiles", title: "Tile wall" },
  ],
  fields: [
    defineField({
      name: "siteTitle",
      title: "Browser tab title",
      type: "string",
      group: "header",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "name",
      type: "string",
      description: "The large title in the middle of the first screen, which docks into the nav on scroll.",
      group: "header",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "tagline",
      type: "string",
      description: "The small line under the name, e.g. “Film”. Longer taglines wrap onto more lines.",
      group: "header",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "tiles",
      type: "array",
      group: "tiles",
      description:
        "Drag to reorder. The wall offsets each row by three, so with 7 tiles no two neighbours ever match. Other counts work, but repeats may sit side by side. Alternate warm and cool glazes.",
      of: [defineArrayMember({ type: "tile" })],
      validation: (rule) => rule.required().min(1),
    }),
  ],
  preview: {
    prepare: () => ({ title: "Site settings" }),
  },
});
