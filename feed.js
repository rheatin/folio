// Curated sources, feed fetching, RSS/Atom parsing, and feed discovery.
// Everything runs in the extension page; no server or build step.

import { t } from "./i18n.js";

const REQUEST_TIMEOUT = 15000;

const def = (id, title, url, site, category, extra = {}) => ({
  id,
  title,
  url,
  site,
  category,
  gallery: Boolean(extra.gallery),
  icon: extra.icon || "",
});

export const CATEGORIES = ["visual", "tech", "world", "reading", "chinese", "science"];

export const SOURCES = [
  def("colossal", "Colossal", "https://www.thisiscolossal.com/feed/", "https://www.thisiscolossal.com", "visual", { gallery: true }),
  def("creativeboom", "Creative Boom", "https://www.creativeboom.com/feed/", "https://www.creativeboom.com", "visual", { gallery: true }),
  def("designmilk", "Design Milk", "https://design-milk.com/feed/", "https://design-milk.com", "visual", { gallery: true }),

  def("verge", "The Verge", "https://www.theverge.com/rss/index.xml", "https://www.theverge.com", "tech"),
  def("hn", "Hacker News", "https://hnrss.org/frontpage", "https://news.ycombinator.com", "tech"),
  def("ars", "Ars Technica", "https://feeds.arstechnica.com/arstechnica/index", "https://arstechnica.com", "tech"),
  def("wired", "Wired", "https://www.wired.com/feed/rss", "https://www.wired.com", "tech"),
  def("techcrunch", "TechCrunch", "https://techcrunch.com/feed/", "https://techcrunch.com", "tech"),
  def("githubblog", "GitHub Blog", "https://github.blog/feed/", "https://github.blog", "tech"),
  def("producthunt", "Product Hunt", "https://www.producthunt.com/feed", "https://www.producthunt.com", "tech"),
  def("techreview", "MIT Technology Review", "https://www.technologyreview.com/feed/", "https://www.technologyreview.com", "tech"),

  def("bbc", "BBC World", "https://feeds.bbci.co.uk/news/rss.xml", "https://www.bbc.com", "world"),
  def("nyt", "The New York Times", "https://rss.nytimes.com/services/xml/rss/nyt/HomePage.xml", "https://www.nytimes.com", "world"),
  def("npr", "NPR", "https://feeds.npr.org/1001/rss.xml", "https://www.npr.org", "world"),
  def("guardian", "The Guardian", "https://www.theguardian.com/world/rss", "https://www.theguardian.com", "world"),
  def("aljazeera", "Al Jazeera", "https://www.aljazeera.com/xml/rss/all.xml", "https://www.aljazeera.com", "world"),
  def("cnn", "CNN", "http://rss.cnn.com/rss/edition.rss", "https://www.cnn.com", "world"),

  def("aeon", "Aeon", "https://aeon.co/feed.rss", "https://aeon.co", "reading"),
  def("kottke", "Kottke", "https://feeds.kottke.org/main", "https://kottke.org", "reading"),
  def("newyorker", "The New Yorker", "https://www.newyorker.com/feed/everything", "https://www.newyorker.com", "reading"),
  def("atlantic", "The Atlantic", "https://www.theatlantic.com/feed/all/", "https://www.theatlantic.com", "reading"),
  def("marginalian", "The Marginalian", "https://www.themarginalian.org/feed/", "https://www.themarginalian.org", "reading"),

  def("sspai", "SSPAI", "https://sspai.com/feed", "https://sspai.com", "chinese"),
  def("ruanyf", "Ruan Yifeng", "https://www.ruanyifeng.com/blog/atom.xml", "https://www.ruanyifeng.com", "chinese"),
  def("ifanr", "ifanr", "https://www.ifanr.com/feed/", "https://www.ifanr.com", "chinese"),
  def("chiphell", "Chiphell", "https://www.chiphell.com/forum.php?mod=rss&auth=0", "https://www.chiphell.com", "chinese"),

  def("quanta", "Quanta Magazine", "https://www.quantamagazine.org/feed/", "https://www.quantamagazine.org", "science"),
  def("nautilus", "Nautilus", "https://nautil.us/feed/", "https://nautil.us", "science"),
];

export const DEFAULT_COLUMNS = [
  { titleKey: "category.visual", view: "gallery", sourceIds: ["colossal", "creativeboom"] },
  { titleKey: "category.tech", view: "list", sourceIds: ["verge", "hn", "sspai", "chiphell"] },
  { titleKey: "category.today", view: "list", sourceIds: ["bbc", "nyt", "npr"] },
];

export function sourceById(id) {
  const found = SOURCES.find((s) => s.id === id);
  return found ? { ...found } : null;
}

function request(url, timeout = REQUEST_TIMEOUT) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  return fetch(url, {
    signal: controller.signal,
    cache: "no-store",
    credentials: "omit",
    redirect: "follow",
    headers: { accept: "application/rss+xml, application/atom+xml, application/xml, text/xml, */*" },
  }).finally(() => clearTimeout(timer));
}

function local(el) {
  return (el.localName || "").toLowerCase();
}

function tag(el) {
  return (el.tagName || "").toLowerCase();
}

function directChild(el, names) {
  if (!el) return null;
  for (const child of el.children) {
    if (names.includes(local(child))) return child;
  }
  return null;
}

function directText(el, names) {
  const child = directChild(el, names);
  return child ? child.textContent.trim() : "";
}

function findContent(item) {
  const all = item.getElementsByTagName("*");
  for (const name of ["encoded", "content", "summary", "description"]) {
    for (const el of all) {
      if (local(el) === name && !tag(el).startsWith("media:")) return el;
    }
  }
  return null;
}

function resolveUrl(value, base) {
  if (!value) return "";
  const clean = value
    .replace(/&amp;/g, "&")
    .replace(/&#38;/g, "&")
    .replace(/&quot;/g, '"')
    .trim();
  if (!clean || clean.startsWith("data:")) return "";
  try {
    const url = new URL(clean, base);
    return /^http(s)?:$/.test(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

function htmlToText(html) {
  if (!html) return "";
  const doc = new DOMParser().parseFromString(String(html), "text/html");
  doc.querySelectorAll("script,style,iframe,noscript").forEach((node) => node.remove());
  return (doc.body ? doc.body.textContent : "")
    .replace(/\u00a0/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function decodeText(value) {
  let text = String(value || "");
  for (let pass = 0; pass < 2 && /&#?\w+;/.test(text); pass += 1) text = htmlToText(text);
  return text;
}

function cleanTitle(value) {
  let text = String(value || "").replace(/\s+/g, " ").trim();
  if (/<[a-z][\s\S]*>/i.test(text)) text = htmlToText(text);
  text = decodeText(text);
  const half = text.length / 2;
  if (Number.isInteger(half) && text.slice(0, half).trim() === text.slice(half).trim()) {
    text = text.slice(0, half).trim();
  }
  return text;
}

function cleanSummary(text, title) {
  let value = decodeText(text)
    .replace(/Article URL:\s*\S+/gi, " ")
    .replace(/Comments URL:\s*\S+/gi, " ")
    .replace(/Points:\s*\d+/gi, " ")
    .replace(/#\s*Comments:\s*\d+/gi, " ")
    .replace(/The post[\s\S]{0,120}?appeared first on[\s\S]{0,120}?\./i, " ")
    .replace(/(查看全文|阅读全文|Read more|Continue reading)\s*[.…]*$/i, " ")
    .replace(/(?:https?:\/\/|www\.)[^\s]+/gi, " ")
    .replace(/\b(?:[\w-]+\.)+(?:com|cn|net|org|io|co|me|tv|app)\/[^\s]*/gi, " ")
    .replace(/\b(?:[\w-]+\.)+(?:com|cn|net|org|io|co|me|tv|app)\b/gi, " ")
    .replace(/\b[a-zA-Z_]{2,}[\w-]*=[^\s]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (value.startsWith(title)) value = value.slice(title.length).trim();
  if (!/\p{L}|\p{N}/u.test(value)) return "";
  value = value.replace(/^[\s.。,，;；:：·…\-]+/, "").trim();
  return value.slice(0, 220);
}

function srcsetUrl(srcset, target = 640) {
  const entries = [];
  for (const match of String(srcset).matchAll(/([^\s,]+)\s+(\d+)w/g)) {
    entries.push({ url: match[1], width: Number(match[2]) });
  }
  if (!entries.length) return "";
  entries.sort((a, b) => a.width - b.width);
  const chosen = entries.find((entry) => entry.width >= target) || entries[entries.length - 1];
  return chosen.url;
}

function imageFromHtml(html, base) {
  if (!html) return "";
  for (const match of String(html).matchAll(/<img\b[^>]*>/gi)) {
    const raw = match[0];
    const attr = (name) => {
      const found = raw.match(new RegExp(`${name}\\s*=\\s*("[^"]*"|'[^']*'|[^\\s>]+)`, "i"));
      return found ? found[1].replace(/^['"]|['"]$/g, "") : "";
    };
    const width = Number(attr("width"));
    if (width && width < 120) continue;

    const bad = /feedburner\.com\/~r|doubleclick\.net|\/pixel|\/spacer|1x1\./i;
    const srcset = attr("srcset") || attr("data-srcset");
    const candidates = [];
    if (srcset) candidates.push(srcsetUrl(srcset));
    candidates.push(attr("src"), attr("data-src"), attr("data-lazy-src"), attr("data-original"));
    for (const candidate of candidates) {
      if (!candidate || bad.test(candidate)) continue;
      const url = resolveUrl(candidate, base);
      if (url) return url;
    }
  }
  return "";
}

function imageFromItem(item, html, base) {
  const embedded = imageFromHtml(html, base);
  if (embedded) return embedded;

  const media = [];
  const enclosures = [];
  for (const el of item.getElementsByTagName("*")) {
    const name = local(el);
    const type = (el.getAttribute("type") || "").toLowerCase();
    const url = el.getAttribute("url") || el.getAttribute("href") || "";
    if (name === "thumbnail" && url) media.push(url);
    if (name === "content" && tag(el).startsWith("media:") && url) media.push(url);
    if (name === "enclosure" && url && (!type || type.startsWith("image") || /\.(jpe?g|png|webp|gif|avif)(\?|$)/i.test(url))) {
      enclosures.push(url);
    }
  }
  for (const candidate of [...media, ...enclosures]) {
    const url = resolveUrl(candidate, base);
    if (url) return url;
  }
  return "";
}

/**
 * Parse RSS 2.0, Atom, and RSS 1.0 without external dependencies.
 * Returns { title, site, icon, items } with safe, plain-text fields only.
 */
export function parseFeed(xml, baseUrl) {
  let doc;
  try {
    doc = new DOMParser().parseFromString(xml, "application/xml");
  } catch {
    throw new Error(t("feed.unparsable"));
  }
  if (!doc || !doc.documentElement) throw new Error(t("feed.unparsable"));
  if (local(doc.documentElement) === "parsererror" || doc.querySelector("parsererror")) {
    throw new Error(t("feed.notFeed"));
  }

  const root = doc.documentElement;
  const metaRoot = doc.getElementsByTagName("channel")[0] || root;
  const feedTitle = cleanTitle(directText(metaRoot, ["title"])) || t("feed.untitled");

  let site = "";
  const atomLink = [...metaRoot.children].find((child) => local(child) === "link" && (child.getAttribute("rel") || "alternate") === "alternate");
  if (atomLink && atomLink.getAttribute("href")) site = resolveUrl(atomLink.getAttribute("href"), baseUrl);
  if (!site) {
    const rssLink = [...metaRoot.children].find((child) => local(child) === "link" && !child.getAttribute("rel") && child.textContent.trim());
    if (rssLink) site = resolveUrl(rssLink.textContent.trim(), baseUrl);
  }

  let icon = "";
  const imageEl = directChild(metaRoot, ["image"]);
  if (imageEl) icon = resolveUrl(directText(imageEl, ["url"]), baseUrl);
  if (!icon) icon = resolveUrl(directText(metaRoot, ["icon", "logo"]), baseUrl);

  const nodes = [...doc.getElementsByTagName("item"), ...doc.getElementsByTagName("entry")];
  if (!nodes.length) throw new Error(t("error.noArticles"));

  const items = [];
  for (const item of nodes.slice(0, 50)) {
    const title = cleanTitle(directText(item, ["title"]));
    if (!title) continue;

    let link = "";
    const links = [...item.children].filter((child) => local(child) === "link");
    for (const linkEl of links) {
      const href = linkEl.getAttribute("href");
      const rel = linkEl.getAttribute("rel");
      if (href && (!rel || rel === "alternate")) {
        link = resolveUrl(href, baseUrl);
        if (link) break;
      }
    }
    if (!link) {
      for (const linkEl of links) {
        const text = linkEl.textContent.trim();
        if (text && !/\s/.test(text)) link = resolveUrl(text, baseUrl);
        if (link) break;
      }
    }
    if (!link) link = resolveUrl(directText(item, ["guid", "id"]), baseUrl);
    if (!link) continue;

    const dateText = directText(item, ["pubdate", "published", "updated", "issued", "date", "created"]);
    const date = dateText ? Date.parse(dateText) || 0 : 0;

    const contentEl = findContent(item);
    const contentHtml = contentEl ? contentEl.textContent : "";

    const summary = cleanSummary(htmlToText(contentHtml), title);
    const image = imageFromItem(item, contentHtml, baseUrl);

    items.push({ title, link, summary, image, date });
  }

  if (!items.length) throw new Error(t("error.noArticles"));
  items.sort((a, b) => (b.date || 0) - (a.date || 0));
  return { title: feedTitle, site, icon, items };
}

export async function fetchFeed(url, source = {}) {
  const response = await request(url);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const xml = await response.text();
  const parsed = parseFeed(xml, response.url || url);
  return {
    ...parsed,
    title: parsed.title || source.title || hostOf(url),
    icon: source.icon || parsed.icon || "",
  };
}

export async function searchFeeds(query) {
  const url = `https://cloud.feedly.com/v3/search/feeds?query=${encodeURIComponent(query)}&count=8`;
  const response = await request(url, 12000);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const data = await response.json();
  return (data.results || [])
    .slice(0, 8)
    .map((result) => {
      const feedUrl = String(result.feedId || "").replace(/^feed\//, "");
      return {
        title: htmlToText(result.title || "") || hostOf(feedUrl),
        url: feedUrl,
        site: result.website || "",
        icon: result.iconUrl || "",
        category: "search",
        gallery: false,
        description: htmlToText(result.description || "").slice(0, 80),
        subscribers: Number(result.subscribers) || 0,
      };
    })
    .filter((result) => /^https?:/.test(result.url));
}

export function normalizeFeedUrl(input) {
  let value = String(input || "").trim();
  if (!value) return "";
  if (value.startsWith("//")) value = `https:${value}`;
  if (!/^https?:\/\//i.test(value)) {
    if (!/^[^\s/]+\.[^\s/]+/.test(value)) return "";
    value = `https://${value}`;
  }
  try {
    const url = new URL(value);
    if (!/^http(s)?:$/.test(url.protocol)) return "";
    return url.href;
  } catch {
    return "";
  }
}

export function isProbablyUrl(input) {
  const value = String(input || "").trim();
  return /^https?:\/\//i.test(value) || /^(www\.)?[a-z0-9-]+\.[a-z0-9.-]+(\/|\s|$)/i.test(value);
}

export function hostOf(value) {
  try {
    return new URL(value).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

export function faviconFor(source, size = 64) {
  if (source && source.icon && /^https?:/.test(source.icon)) {
    return source.icon.replace(/^http:\/\//, "https://");
  }
  const host = hostOf(source?.site || source?.url);
  if (!host) return "";
  return `https://www.google.com/s2/favicons?sz=${size}&domain=${encodeURIComponent(host)}`;
}
