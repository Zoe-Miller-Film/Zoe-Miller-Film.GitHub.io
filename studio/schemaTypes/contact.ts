import { defineField, defineType } from "sanity";

/** Singleton: the Contact section in the page's footer. */
export const contact = defineType({
  name: "contact",
  title: "Contact",
  type: "document",
  description: "The footer at the bottom of the page. It's hidden until this is published.",
  fields: [
    defineField({
      name: "heading",
      type: "string",
      description: "The large section title, also used for its link in the nav. Keep it to one short word.",
      initialValue: "Contact",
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
      name: "email",
      type: "string",
      description: "Anyone can see this address on the site. Clicking the envelope icon starts an email to it.",
      validation: (rule) => rule.required().email(),
    }),
    defineField({
      name: "linkedin",
      title: "LinkedIn",
      type: "url",
      description: "Optional. The full address of Zoe's LinkedIn page, e.g. https://www.linkedin.com/in/name. Its icon is hidden while this is empty.",
      validation: (rule) => rule.uri({ scheme: ["https", "http"] }),
    }),
    defineField({
      name: "imdb",
      title: "IMDb",
      type: "url",
      description: "Optional. The full address of Zoe's IMDb page, e.g. https://www.imdb.com/name/nm1234567. Its icon is hidden while this is empty.",
      validation: (rule) => rule.uri({ scheme: ["https", "http"] }),
    }),
    defineField({
      name: "instagram",
      title: "Instagram",
      type: "url",
      description: "Optional. The full address of Zoe's Instagram page, e.g. https://www.instagram.com/name. Its icon is hidden while this is empty.",
      validation: (rule) => rule.uri({ scheme: ["https", "http"] }),
    }),
  ],
  preview: {
    prepare: () => ({ title: "Contact" }),
  },
});
