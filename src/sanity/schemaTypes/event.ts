import { defineField, defineType } from "sanity";

export const eventType = defineType({
  name: "event",
  title: "Event",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (Rule) => Rule.required().min(1).max(100),
    }),
    defineField({
      name: "date",
      title: "Date",
      type: "date",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "startTime",
      title: "Start Time",
      type: "string",
      description: 'e.g. "09:00"',
    }),
    defineField({
      name: "endTime",
      title: "End Time",
      type: "string",
      description: 'e.g. "10:30"',
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "text",
      rows: 3,
    }),
    defineField({
      name: "color",
      title: "Color Tag",
      type: "string",
      options: {
        list: [
          { title: "Rose", value: "rose" },
          { title: "Sky", value: "sky" },
          { title: "Amber", value: "amber" },
          { title: "Violet", value: "violet" },
          { title: "Emerald", value: "emerald" },
          { title: "Slate", value: "slate" },
        ],
        layout: "radio",
      },
      initialValue: "sky",
    }),
  ],
  preview: {
    select: {
      title: "title",
      date: "date",
      startTime: "startTime",
    },
    prepare({ title, date, startTime }) {
      const dateStr = date
        ? new Date(date + "T00:00:00").toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          })
        : "No date";
      return {
        title,
        subtitle: startTime ? `${dateStr} at ${startTime}` : dateStr,
      };
    },
  },
  orderings: [
    {
      title: "Date",
      name: "dateAsc",
      by: [{ field: "date", direction: "asc" }],
    },
  ],
});
