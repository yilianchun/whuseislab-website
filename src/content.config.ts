import { defineCollection, reference } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "zod";

// People — bio lives in the markdown body (use render()).
const people = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/people" }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      nameZh: z.string().optional(),
      status: z.enum(["current", "alumni"]),
      group: z.enum([
        "Faculty",
        "Researchers",
        "Staff",
        "PhD Students",
        "Master's Students",
        "Students",
        "Affiliates",
        "Alumni",
      ]),
      role: z.string(),
      title: z.string().optional(),
      headshot: image().optional(),
      headshotCrop: z.object({
        x: z.number().nonnegative(),
        y: z.number().nonnegative(),
        size: z.number().positive(),
      }).optional(),
      links: z
        .object({
          email: z.email().optional(),
          twitter: z.url().optional(),
          scholar: z.url().optional(),
          researchgate: z.url().optional(),
          orcid: z.url().optional(),
          linkedin: z.url().optional(),
          website: z.url().optional(),
        })
        .default({}),
      order: z.number().default(0),
      featured: z.boolean().default(false),
      selectedPublications: z.array(reference("publications")).optional(),
    }),
});

// Publications — frontmatter only (any markdown body is optional notes).
const publications = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/publications" }),
  schema: z.object({
    title: z.string(),
    authors: z.array(z.string()),
    coFirstSenior: z.array(z.string()).default([]),
    year: z.number(),
    // A verified first online day, or a fallback month when the day is unknown.
    sortDate: z.union([z.iso.date(), z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/)]),
    journal: z.string().optional(),
    doi: z.string().optional(),
    pmid: z.string().optional(),
    pmcid: z.string().optional(),
    url: z.url().optional(),
    scholarUrl: z.url().optional(),
    citations: z.number().optional(),
    isMenteePaper: z.boolean().default(false),
    menteeFirstAuthor: z.boolean().default(false),
    // The lab PI is the first or last listed author; no corresponding role is inferred.
    piFirstOrSenior: z.boolean().default(false),
    featured: z.boolean().default(false),
    openAccess: z.boolean().default(false),
    // Research tags — topic/population AREAS (drive the Research page) plus
    // cross-cutting facets. One field; a paper may carry several. The vocabulary
    // is mirrored in src/lib/content.ts — keep the two in sync when you edit it.
    areas: z
      .array(
        z.enum([
          "structure-tectonics",
          "temporal-changes",
          "ambient-noise",
          "earthquakes",
          "polar-planetary",
          "joint-inversion",
          "gravity-magnetics",
          "receiver-functions",
          "machine-learning",
          "review",
          "letter",
        ]),
      )
      .default([]),
  }),
});

// Gallery — lab-life photos.
const gallery = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/gallery" }),
  schema: ({ image }) =>
    z.object({
      image: image(),
      caption: z.string(),
      photos: z.array(z.object({ image: image(), caption: z.string(), rotation: z.number().default(0), cropRight: z.number().min(0).max(20).default(0), cropLeft: z.number().min(0).max(20).default(0) })).default([]),
      title: z.string().optional(),
      description: z.string().optional(),
      url: z.url().optional(),
      rotation: z.number().default(0),
      cropRight: z.number().min(0).max(20).default(0),
      thumbnailCropRight: z.number().min(0).max(20).optional(),
      thumbnailPosition: z.string().default("center"),
      thumbnailScale: z.number().min(1).max(2).default(1),
      lightboxUseCoverCrop: z.boolean().default(false),
      location: z.string().optional(),
      date: z.coerce.date(),
      people: z.array(z.string()).optional(),
      featured: z.boolean().default(false),
    }),
});

const resources = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/resources" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    section: z.enum(["guide", "reading", "websites", "software", "notes", "journals"]),
    order: z.number().default(0),
    downloads: z.array(z.object({
      name: z.string(),
      bytes: z.number().int().positive(),
      url: z.url(),
    })).default([]),
  }),
});

const resourcesEn = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/i18n/resources" }),
  schema: z.object({ title: z.string(), description: z.string(), titleZh: z.string() }),
});

export const collections = { people, publications, gallery, resources, resourcesEn };
