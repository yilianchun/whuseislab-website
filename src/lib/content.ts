import { getCollection, type CollectionEntry } from "astro:content";

export type Person = CollectionEntry<"people">;
export type Publication = CollectionEntry<"publications">;

// Tag vocabulary (must match the `areas` enum in content.config.ts). A paper may
// carry several — a topic/population, a method/approach, and a publication type.
//
export type AreaSlug =
  | "structure-tectonics"
  | "temporal-changes"
  | "ambient-noise"
  | "earthquakes"
  | "polar-planetary"
  | "joint-inversion"
  | "gravity-magnetics"
  | "receiver-functions"
  | "machine-learning"
  | "review"
  | "letter";

export const AREA_LABELS: Record<AreaSlug, string> = {
  "structure-tectonics": "Crust, mantle & tectonics",
  "temporal-changes": "Subsurface changes & deformation",
  "ambient-noise": "Ambient noise interferometry",
  "gravity-magnetics": "Gravity & magnetic methods",
  earthquakes: "Earthquakes & fault systems",
  "polar-planetary": "Polar & planetary geophysics",
  "joint-inversion": "Tomography & inversion",
  "receiver-functions": "Receiver functions",
  "machine-learning": "Machine learning",
  review: "Review",
  letter: "Letter / commentary",
};

// Research-page sections, grouped (topics vs. approaches), with blurbs.
export const RESEARCH_GROUPS: { key: "topic" | "method"; title: string; areas: { slug: AreaSlug; blurb: string }[] }[] = [
  {
    key: "topic",
    title: "Research topics",
    areas: [
      { slug: "structure-tectonics", blurb: "We image the crust, upper mantle, and lithosphere to investigate continental deformation, magmatism, and plate interactions. Studies of Tibet and East Asia examine lithospheric tearing, crustal partial melting, anisotropy, and the growth of mountain belts." },
      { slug: "temporal-changes", blurb: "How do water storage and stress changes affect seismic velocities and ground deformation over months to years? We track seasonal velocity changes in the Sichuan Basin and the response to water level changes at the Xinfengjiang Reservoir, and use geodetic observations to study deformation associated with water storage and tectonic loading." },
      { slug: "earthquakes", blurb: "We combine seismic imaging and earthquake observations to study fault geometry, aftershock distributions, and the structures that influence earthquake occurrence. Recent work addresses the Gorkha earthquake and fault reactivation in southeastern Tibet." },
      { slug: "polar-planetary", blurb: "Collaborative studies extend geophysical observations to Antarctica and the Moon. Recent applications include imaging firn with cultural seismic noise, studying ice-shelf rift propagation, and inverting lunar gravity anomalies." },
    ],
  },
  {
    key: "method",
    title: "Approaches",
    areas: [
      { slug: "ambient-noise", blurb: "We cross-correlate continuous seismic records to extract waves travelling between stations. Their travel times and amplitudes reveal subsurface structure and attenuation. Repeated measurements let us track changes in wave speed." },
      { slug: "gravity-magnetics", blurb: "We use satellite gravity measurements to estimate changes in water storage and combine gravity and surface waves to image the crust. We also develop methods to locate source boundaries in gravity and magnetic data." },
      { slug: "joint-inversion", blurb: "We combine surface-wave dispersion, receiver functions, P-wave velocity constraints, and gravity observations to improve structural models. Joint inversion connects complementary measurements to the physical properties of Earth's interior." },
      { slug: "receiver-functions", blurb: "Receiver functions resolve major crustal interfaces and seismic properties. Our work includes the H–κ–c method, which corrects harmonic variations before estimating crustal thickness and Vp/Vs, and its applications to anisotropy and dense-array imaging." },
      { slug: "machine-learning", blurb: "We develop and apply learning-based methods for seismic inversion and earthquake analysis, including HkNet estimates of crustal thickness and Vp/Vs, joint inversion of receiver functions and surface waves, and aftershock studies." },
    ],
  },
];

/** Research-page groups → each area with its most-recent pubs (capped) + total count. */
export async function getResearchGroups(limit = 4) {
  const pubs = await getPublications();
  return RESEARCH_GROUPS.map((g) => ({
    key: g.key,
    title: g.title,
    areas: g.areas
      .map((a) => {
        const all = pubs.filter((p) => p.data.areas.includes(a.slug));
        return { slug: a.slug, label: AREA_LABELS[a.slug], blurb: a.blurb, pubs: all.slice(0, limit), total: all.length };
      })
      .filter((a) => a.total > 0),
  })).filter((g) => g.areas.length > 0);
}

/** Count of publications per area slug (for filter-chip labels). */
export async function getAreaCounts() {
  const pubs = await getPublications();
  const counts: Partial<Record<AreaSlug, number>> = {};
  for (const p of pubs) for (const a of p.data.areas as AreaSlug[]) counts[a] = (counts[a] || 0) + 1;
  return counts;
}

// Display order of groups within the People page.
export const GROUP_ORDER = [
  "Faculty",
  "Researchers",
  "Staff",
  "PhD Students",
  "Master's Students",
  "Students",
  "Affiliates",
  "Alumni",
] as const;

const byOrder = (a: Person, b: Person) => a.data.order - b.data.order;

/** People grouped and ordered: current groups first, then Alumni. */
export async function getGroupedPeople() {
  const people = await getCollection("people");
  return GROUP_ORDER.map((group) => ({
    group,
    people: people.filter((p) => p.data.group === group).sort(byOrder),
  })).filter((g) => g.people.length > 0);
}

/** ISO dates sort chronologically. Month-only estimates follow dated papers in that month. */
export async function getPublications() {
  const pubs = await getCollection("publications");
  return pubs.sort(
    (a, b) => b.data.sortDate.localeCompare(a.data.sortDate) || a.id.localeCompare(b.id),
  );
}

// --- author <-> person matching (best-effort, for profile pages) -----------

const normAlpha = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[^a-z]/g, "");

export interface PersonKey {
  initial: string;
  last: string;
  full: string;
}

export function personKey(name: string): PersonKey {
  const base = name.split(",")[0].trim(); // drop trailing credentials
  const toks = base.split(/\s+/);
  return {
    initial: (normAlpha(toks[0])[0] || ""),
    last: normAlpha(toks[toks.length - 1] || ""),
    full: normAlpha(base),
  };
}

/** Does a CV-style author string ("Miller GN", "Ortega-Marquez J") name this person? */
export function authorIsPerson(author: string, pk: PersonKey): boolean {
  if (!pk.last) return false;
  if (normAlpha(author) === pk.full) return true;
  const m = author.trim().match(/^(.*?)\s+([A-Za-z]{1,4})$/);
  const wholeLast = normAlpha(m ? m[1] : author);
  const initials = m ? m[2].toLowerCase() : "";
  const lastOk = wholeLast === pk.last;
  const initialOk = !pk.initial || !initials || initials[0] === pk.initial;
  return lastOk && initialOk;
}

/** Publications authored by a person, newest-first (best-effort name match). */
export function publicationsForPerson(person: Person, pubs: Publication[]) {
  const pk = personKey(person.data.name);
  return pubs.filter((p) => p.data.authors.some((a) => authorIsPerson(a, pk)));
}

// Everyone profiled is treated as a "mentee" for the publication badges EXCEPT
// the people listed here (typically the PI and senior faculty/collaborators).
// Use each person's slug = their markdown filename without ".md".
// ⚙️  CUSTOMIZE: list your PI (and any senior faculty) here.
export const NON_MENTEE_SLUGS = new Set(["jiangtao-li"]);

/** Build an `isMentee(authorString)` predicate from the people collection. */
export function menteeMatcher(people: Person[]) {
  const dir = people.map((p) => ({ slug: p.id, key: personKey(p.data.name) }));
  return (author: string) => {
    const d = dir.find((x) => authorIsPerson(author, x.key));
    return !!d && !NON_MENTEE_SLUGS.has(d.slug);
  };
}

const menteeLed = (p: Publication, isMentee: (a: string) => boolean) =>
  isMentee(p.data.authors[0] ?? "");

/**
 * Featured predicate: a mentee-led paper, or a PI first/senior paper from
 * 2019 on. Mentee status is membership-derived (see menteeMatcher).
 */
export function featuredMatcher(people: Person[]) {
  const isMentee = menteeMatcher(people);
  return (p: Publication) => {
    // Letters and reviews aren't "featured" primary research on the homepage.
    if (p.data.areas.includes("letter") || p.data.areas.includes("review")) return false;
    return menteeLed(p, isMentee) || (p.data.piFirstOrSenior && p.data.year >= 2019);
  };
}

/** Sort featured papers: mentee-led first, then most recent. */
export function featuredSorter(people: Person[]) {
  const isMentee = menteeMatcher(people);
  return (a: Publication, b: Publication) => {
    const diff = Number(menteeLed(b, isMentee)) - Number(menteeLed(a, isMentee));
    return diff || b.data.year - a.data.year;
  };
}
