import { getCollection, type CollectionEntry } from "astro:content";

// Share section, order and downloads. Only the reader-facing text changes.
export async function resourceText(zh: boolean) {
  const translations = new Map((await getCollection("resourcesEn")).map((item) => [item.id, item]));
  return (original: CollectionEntry<"resources">) => {
    const en = translations.get(original.id);
    return {
      title: (zh ? en?.data.titleZh : en?.data.title) ?? original.data.title,
      description: zh || !en ? original.data.description : en.data.description,
      entry: zh || !en ? original : en,
      alternate: zh ? en : original,
      lang: zh || !en ? "zh-CN" : "en",
    };
  };
}
