import { readFileSync, readdirSync, existsSync, writeFileSync } from "node:fs";
import { resolve, relative, join } from "node:path";
import { createHash } from "node:crypto";
import { load } from "cheerio";

const root = resolve(import.meta.dirname, "..");
const dist = join(root, "dist");
const online = process.argv.includes("--online");
const output = process.argv[process.argv.indexOf("--output") + 1];
if (!process.argv.includes("--output") || !output) throw new Error("Use --output <JSON path> [--online]");
const base = "https://whuseislab.com";
const imageSizes = JSON.parse(readFileSync(join(root, "src/data/resource-image-sizes.json"), "utf8"));
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
  entry.isDirectory() ? walk(join(dir, entry.name)) : entry.name.endsWith(".html") ? [join(dir, entry.name)] : []);
const routeFor = (file) => "/" + relative(dist, file).replaceAll("\\", "/").replace(/index\.html$/, "");
const hash = (value) => createHash("sha256").update(value).digest("hex");
const docs = new Map(walk(dist).map((file) => [routeFor(file), { file, $: load(readFileSync(file, "utf8")) }]));
const resourceIndex = docs.get("/resources/").$;
const primary = new Set(resourceIndex("main a[href^='/resources/']").toArray()
  .map((node) => resourceIndex(node).attr("href")));
const failures = [];
const observations = [];
const pages = [];
let internalReferences = 0;
const downloads = new Map();
const images = new Map();
const normalizedMain = ($) => {
  const main = $("main").clone();
  const decode = (hex) => {
    const key = parseInt(hex.slice(0, 2), 16);
    return Array.from({ length: (hex.length - 2) / 2 }, (_, index) => String.fromCharCode(parseInt(hex.slice(index * 2 + 2, index * 2 + 4), 16) ^ key)).join("");
  };
  main.find('a[href^="/cdn-cgi/l/email-protection#"]').each((_, element) => {
    const link = $(element);
    link.attr("href", "mailto:" + decode(link.attr("href").split("#")[1]));
  });
  main.find("span.__cf_email__[data-cfemail]").each((_, element) => $(element).replaceWith(decode($(element).attr("data-cfemail"))));
  main.find('script[src*="email-decode.min.js"]').remove();
  return main.html();
};
for (const [route, { file, $ }] of docs) {
  const issues = [];
  const zh = route.startsWith("/zh/");
  const prefix = zh ? "/zh" : "";
  const path = route.slice(prefix.length);
  const missing = path === "/404.html" || path === "/404/";
  const english = missing ? "/404.html" : path;
  const chinese = missing ? "/zh/404/" : "/zh" + path;
  const lang = zh ? "zh-CN" : "en";
  const check = (condition, issue) => { if (!condition) issues.push(issue); };
  check($("html").attr("lang") === lang, "wrong document language");
  for (const [code, href] of [["en", english], ["zh-CN", chinese]]) {
    check(docs.has(href), "missing translation " + href);
    check($(`a[data-language="${code}"]`).attr("href") === href, "wrong language switch " + code);
    if (!missing) check($(`link[hreflang="${code}"]`).attr("href") === base + href, "wrong alternate " + code);
  }
  if (!missing) check($('link[hreflang="x-default"]').attr("href") === base + english, "wrong default");
  check($("main").length === 1, "main landmark count");
  check($("h1").length === 1, "h1 count");
  check(Boolean($("title").text().trim()), "missing title");
  check($("header .brand-logo").text().trim() === "Li Lab", "incorrect lab wordmark");
  check($('meta[property="og:site_name"]').attr("content") === "Li Lab of Seismology", "incorrect site name");
  check($("footer p").first().text().trim() === "Li Lab of Seismology", "incorrect footer name");
  if (path === "/") {
    check($("h1").text().trim() === "Li Lab of Seismology", "incorrect homepage name");
    check($("title").text() === "Li Lab of Seismology", "incorrect homepage title");
  } else {
    check($("title").text().endsWith(" · Li Lab"), "incorrect page title suffix");
  }
  check(Boolean($('meta[name="description"]').attr("content")), "missing description");
  check(route === "/404.html" || $('link[rel="canonical"]').attr("href") === base + route, "canonical does not match route");
  const seen = new Set(), duplicates = new Set();
  $("[id]").each((_, element) => {
    const id = $(element).attr("id");
    if (seen.has(id)) duplicates.add(id);
    seen.add(id);
  });
  check(duplicates.size === 0, "duplicate IDs: " + [...duplicates].join(", "));
  const navExpected = prefix + (path === "/" ? "/" : "/" + path.split("/")[1] + "/");
  const active = $('header nav[aria-label] a[aria-current="page"]');
  check(missing ? active.length === 0 : active.length === 1 && active.attr("href") === navExpected, "incorrect active navigation");
  const back = $("main header a").first();
  if (/^\/resources\/[^/]+\//.test(path)) {
    const parent = back.attr("href");
    check($(`article[lang="${lang}"]`).length === 1, "wrong article language");
    const other = docs.get(zh ? english : chinese)?.$;
    if (other) {
      const anchors = JSON.parse($("article").attr("data-alternate-anchors") ?? "{}");
      const headings = $("article :is(h2,h3,h4,h5,h6)[id]").toArray();
      const targets = other("article :is(h2,h3,h4,h5,h6)[id]").toArray();
      check(headings.length === targets.length && headings.every((node, i) =>
        node.name === targets[i].name && anchors[$(node).attr("id")] === other(targets[i]).attr("id")
      ), "missing or mismatched translated section");
      const media = (doc) => doc("article img, .download-button").toArray()
        .map((node) => doc(node).attr("src") ?? doc(node).attr("href"));
      check(JSON.stringify(media($)) === JSON.stringify(media(other)), "different figures or downloads");
    }
    if (primary.has(path)) {
      check(parent === prefix + "/resources/", "incorrect resource return parent");
    } else {
      check(primary.has(parent?.slice(prefix.length)), "missing or invalid resource section");
      const index = docs.get(parent)?.$;
      check(index && index(`article a[href="${route}"]`).length > 0, "resource not linked from section");
    }
  }
  if (/^\/people\/[^/]+\//.test(path)) check(back.attr("href") === prefix + "/people/", "incorrect member return parent");
  $("a[href]").each((_, element) => {
    const a = $(element), href = a.attr("href");
    const url = new URL(href, base + route);
    if (url.origin === base) {
      const path = decodeURIComponent(url.pathname);
      if (docs.has(path) && !a.is("[data-language]")) {
        check(path.startsWith("/zh/") === zh, "link changed language: " + href);
      }
      if (!/\.[^/]+$/.test(path)) check(path.endsWith("/"), "page link needs trailing slash: " + href);
      const target = /\.[^/]+$/.test(path) ? join(dist, path) : join(dist, path, "index.html");
      check(existsSync(target), "missing internal target: " + href);
      if (url.hash) {
        const targetRoute = /\.[^/]+$/.test(path) ? path : path.replace(/\/$/, "") + "/";
        const page = docs.get(targetRoute);
        const id = decodeURIComponent(url.hash.slice(1));
        check(Boolean(page && (page.$("[id]").toArray().some((node) => page.$(node).attr("id") === id) || page.$("[data-area]").toArray().some((node) => page.$(node).attr("data-area") === id))), "missing internal anchor: " + href);
      }
      internalReferences++;
    }
    check(Boolean(a.text().trim() || a.attr("aria-label") || a.find("img[alt]").length), "link has no accessible text: " + href);
    if (a.hasClass("download-button")) downloads.set(href, { url: href, label: a.attr("aria-label"), pages: [...(downloads.get(href)?.pages ?? []), route] });
  });
  $("img").each((_, element) => {
    const img = $(element), src = img.attr("src");
    check(img.attr("alt") !== undefined, "image missing alt: " + src);
    if (src && new URL(src, base).origin === "https://files.whuseislab.com") {
      const size = imageSizes[src];
      if (size) check(Number(img.attr("width")) === size[0] && Number(img.attr("height")) === size[1], "incorrect image dimensions: " + src);
      check(img.attr("loading") === "lazy", "missing lazy loading: " + src);
      images.set(src, { url: src, pages: [...(images.get(src)?.pages ?? []), route] });
    }
  });
  $("input:not([type=hidden])").each((_, element) => {
    const input = $(element);
    check(Boolean(input.attr("aria-label") || input.attr("aria-labelledby") || $('label[for="' + input.attr("id") + '"]').length), "input missing persistent accessible label: " + input.attr("id"));
  });
  $("[data-pub]").each((_, element) => {
    const paper = $(element);
    const title = paper.find("p").first();
    const url = title.find("a").attr("href");
    const doi = paper.find('a[href^="https://doi.org/"]').last().attr("href");
    check(Boolean(url && /^https?:\/\//.test(url) && (!doi || url === doi)), "missing or mismatched publication link: " + title.text().trim());
    const section = paper.closest("[data-research-reveal]").attr("id");
    if (section) check(paper.attr("data-areas")?.split(" ").includes(section), "paper outside its area: " + section);
  });
  $("button[data-filter], button[data-area], button[data-sort]").each((_, element) => {
    check(["true", "false"].includes($(element).attr("aria-pressed")), "filter or sort control missing pressed state");
  });
  const headings = $("main h1, main h2, main h3, main h4, main h5, main h6").toArray().map((node) => ({ level: Number(node.tagName.slice(1)), text: $(node).text().trim() }));
  let previous = 0;
  for (const heading of headings) {
    if (heading.level > previous + 1 && previous) observations.push({ route, issue: "heading level jump", previous, heading });
    previous = heading.level;
  }
  failures.push(...issues.map((issue) => ({ route, issue })));
  pages.push({ route, title: $("title").text(), h1: $("h1").text(), description: $('meta[name="description"]').attr("content"), back: back.length ? { label: back.text().trim(), href: back.attr("href") } : null, articleHash: $("article").length ? hash($("article").html()) : null, headingCount: headings.length, htmlBytes: readFileSync(file).length, issues });
}
const pubPage = docs.get("/publications/").$;
const pubs = pubPage("[data-pub]").toArray().map((node) => ({ title: pubPage(node).find("p a").first().text(), doi: pubPage(node).find('a[href^="https://doi.org/"]').first().attr("href"), year: pubPage(node).attr("data-year") }));
const doiLinks = pubs.map((p) => p.doi?.toLowerCase()).filter(Boolean);
if (new Set(doiLinks).size !== doiLinks.length) failures.push({ route: "/publications/", issue: "duplicate DOI" });
const teacher = docs.get("/people/jiangtao-li/").$("[data-pub]").length;
const production = [];
if (online) {
  const routes = [...docs.keys()];
  for (let i = 0; i < routes.length; i += 5) {
    production.push(...await Promise.all(routes.slice(i, i + 5).map(async (route) => {
      try {
        const response = await fetch(base + route, { headers: { "user-agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(15000) });
        const remote = load(await response.text());
        const local = docs.get(route).$;
        const mainEqual = remote("main").html() === local("main").html();
        const mainEqualAfterEmailNormalization = normalizedMain(remote) === normalizedMain(local);
        const scripts = (page) => page("script").toArray().filter((node) => !page(node).attr("src") && page(node).attr("type") !== "application/ld+json").map((node) => page(node).html()).filter(Boolean);
        const scriptEqual = JSON.stringify(scripts(remote).filter((script) => scripts(local).includes(script))) === JSON.stringify(scripts(local));
        return { route, status: response.status, mainEqual, mainEqualAfterEmailNormalization, scriptEqual, inlineStylesEqual: JSON.stringify(remote("style").toArray().map((node) => remote(node).html())) === JSON.stringify(local("style").toArray().map((node) => local(node).html())), titleEqual: remote("title").text() === local("title").text(), canonicalEqual: remote('link[rel="canonical"]').attr("href") === local('link[rel="canonical"]').attr("href"), descriptionEqual: remote('meta[name="description"]').attr("content") === local('meta[name="description"]').attr("content"), url: response.url };
      } catch (error) { return { route, error: error.message }; }
    })));
    console.log(`Production checked ${production.length}/${routes.length}`);
  }
  for (const page of production) {
    if (page.error) failures.push({ route: page.route, issue: "production request failed: " + page.error });
    else {
      if (page.status !== 200) failures.push({ route: page.route, issue: "production page status: " + page.status });
      for (const field of ["mainEqualAfterEmailNormalization", "scriptEqual", "inlineStylesEqual", "titleEqual", "canonicalEqual", "descriptionEqual"]) {
        if (!page[field]) failures.push({ route: page.route, issue: "production mismatch: " + field });
      }
    }
  }
}
const result = { date: new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Shanghai" }), checkedAt: new Date().toISOString(), root, scope: "Generated pages; structure and source/production comparison, not a complete accessibility certification", summary: { pages: pages.length, people: pages.filter((page) => /^\/people\/[^/]+\//.test(page.route)).length, resources: pages.filter((page) => /^\/resources\/[^/]+\//.test(page.route)).length, publications: pubs.length, teacherSelected: teacher, internalReferences, uniqueDownloadUrls: downloads.size, uniqueR2ImageUrls: images.size, failureCount: failures.length }, failures, observations, pages, publications: pubs, downloads: [...downloads.values()], images: [...images.values()], production };
writeFileSync(resolve(root, output), JSON.stringify(result, null, 2) + "\n", "utf8");
console.log(JSON.stringify(result.summary));
console.log(JSON.stringify(failures));
if (failures.length) process.exitCode = 1;
