import {
  SOURCES,
  CATEGORIES,
  DEFAULT_COLUMNS,
  sourceById,
  fetchFeed,
  searchFeeds,
  normalizeFeedUrl,
  isProbablyUrl,
  hostOf,
  faviconFor,
} from "./feed.js";
import { t, LOCALE, categoryName } from "./i18n.js";

const CONFIG_KEY = "folio:config";
const CACHE_PREFIX = "folio:cache:";
const MAX_LIST = 34;
const MAX_GALLERY = 24;
const READ_KEY = "folio:read";
const READ_LIMIT = 3000;
const ACCENTS = ["ember", "sage", "indigo", "rose", "slate"];
const FONTS = ["editorial", "classic", "modern"];
const CARD_WIDTHS = ["narrow", "standard", "wide"];
const ITEM_COUNTS = [10, 20, 34];
const DENSITIES = ["comfortable", "compact"];
const CHECK_MINUTES = [5, 15, 30, 60];
const HOUR_OPTIONS = [0, 6, 24, 72];
const WEATHER_KEY = "folio:weather";
const LICENSE_STORE_KEY = "folio:license";
const FREE_COLUMNS = 3;

const PRO = {
  apiBase: "https://live.dodopayments.com",
  price: "$0.99",
  productUrl: "https://arvel.bond/#pricing",
};
const LICENSE_PUBLIC_KEY =
  "MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEYS+V2EBR6uE+KL4UGjebtkDQwOMXSUEafTU96QYfwfowj3OBkz0yarIeqqwKvsSAnSvjrFbMNMykJKEfpKhh5Q==";
const LICENSE_PREFIX = "FOLIO1";
const LICENSE_CONTACT = "charone.in@gmail.com";
const TERMS_URL = "https://arvel.bond/terms.html";

const localStore = globalThis.chrome?.storage?.local;
const syncStore = globalThis.chrome?.storage?.sync;
const permissionsApi = globalThis.chrome?.permissions;

const ICONS = {
  refresh:
    '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.34 5.66" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M20 5v6h-6" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  sun:
    '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.4" fill="none"/><path d="M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6l1.4 1.4m10 10l1.4 1.4m0-12.8l-1.4 1.4m-10 10L5.6 18.4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
  moon:
    '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M20 14.6A8.5 8.5 0 0 1 9.4 4a8.6 8.6 0 1 0 10.6 10.6Z" stroke="currentColor" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>',
  palette:
    '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18h1.6a2.4 2.4 0 0 0 0-4.8H12a2 2 0 0 1 0-4h3.2A5.8 5.8 0 0 0 21 6.4 9 9 0 0 0 12 3Z" stroke="currentColor" stroke-width="1.4" fill="none" stroke-linejoin="round"/><circle cx="7.6" cy="11.4" r="1.1" fill="currentColor"/><circle cx="9.6" cy="7.6" r="1.1" fill="currentColor"/><circle cx="14" cy="6.8" r="1.1" fill="currentColor"/></svg>',
  more:
    '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="5.5" cy="12" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="18.5" cy="12" r="1.4" fill="currentColor"/></svg>',
  close:
    '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
  check:
    '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 6.5" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>',
  plus:
    '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
  pro:
    '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><circle cx="8" cy="12" r="3.2" stroke="currentColor" stroke-width="1.4" fill="none"/><path d="M11.2 12H20m-3 0v3m2-3v2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
  search:
    '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6" stroke="currentColor" stroke-width="1.4" fill="none"/><path d="M15 15l5 5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
  edit:
    '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M4 20h4l11-11-4-4L4 16v4Z" stroke="currentColor" stroke-width="1.4" fill="none" stroke-linejoin="round"/><path d="M14 5l4 4" stroke="currentColor" stroke-width="1.4"/></svg>',
  trash:
    '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M5 7h14M9 7V4h6v3m-7 0v11m4-11v11M6 7l1 14h10l1-14" stroke="currentColor" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>',
  alert:
    '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 4l8 15H4l8-15Z" stroke="currentColor" stroke-width="1.3" fill="none" stroke-linejoin="round"/><path d="M12 9v4m0 3v.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
  download:
    '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M12 4v11m0 0 4-4m-4 4-4-4M5 20h14" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  upload:
    '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M12 20V9m0 0 4 4m-4-4-4 4M5 4h14" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  link:
    '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7 0l2-2a5 5 0 0 0-7-7l-1 1" stroke="currentColor" stroke-width="1.4" fill="none" stroke-linecap="round"/><path d="M14 11a5 5 0 0 0-7 0l-2 2a5 5 0 0 0 7 7l1-1" stroke="currentColor" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>',
  chevronLeft:
    '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M14.5 5.5 8 12l6.5 6.5" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  chevronRight:
    '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M9.5 5.5 16 12l-6.5 6.5" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  chevronUp:
    '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M5.5 14.5 12 8l6.5 6.5" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  chevronDown:
    '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M5.5 9.5 12 16l6.5-6.5" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  undo:
    '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M9 7H5v-4" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 7a8 8 0 1 1-1.2 6" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>',
  cloud:
    '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M6.5 17.5h10a3.6 3.6 0 0 0 .4-7.2 5.4 5.4 0 0 0-10.2-1.2A4 4 0 0 0 6.5 17.5Z" stroke="currentColor" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>',
  partly:
    '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><circle cx="9" cy="8" r="3" stroke="currentColor" stroke-width="1.4" fill="none"/><path d="M8.5 17.5h9a3.3 3.3 0 0 0 .3-6.6 5 5 0 0 0-9.2-1.1" stroke="currentColor" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>',
  rain:
    '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M6.5 15.5h10a3.4 3.4 0 0 0 .4-6.8 5.2 5.2 0 0 0-9.8-1.2A3.8 3.8 0 0 0 6.5 15.5Z" stroke="currentColor" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M8 18.5v2m4-2v2m4-2v2" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>',
  drizzle:
    '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M6.5 15.5h10a3.4 3.4 0 0 0 .4-6.8 5.2 5.2 0 0 0-9.8-1.2A3.8 3.8 0 0 0 6.5 15.5Z" stroke="currentColor" stroke-width="1.3" fill="none" stroke-linecap="round"/><circle cx="8.5" cy="19" r="0.8" fill="currentColor"/><circle cx="12.5" cy="20" r="0.8" fill="currentColor"/><circle cx="16.5" cy="19" r="0.8" fill="currentColor"/></svg>',
  snow:
    '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M6.5 15.5h10a3.4 3.4 0 0 0 .4-6.8 5.2 5.2 0 0 0-9.8-1.2A3.8 3.8 0 0 0 6.5 15.5Z" stroke="currentColor" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M8.5 18.5l1.5 1.5m0-1.5L8.5 20M15.5 18.5l1.5 1.5m0-1.5L15.5 20" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/><circle cx="12" cy="19.5" r="0.8" fill="currentColor"/></svg>',
  thunder:
    '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M6.5 15.5h10a3.4 3.4 0 0 0 .4-6.8 5.2 5.2 0 0 0-9.8-1.2A3.8 3.8 0 0 0 6.5 15.5Z" stroke="currentColor" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M12.5 16l-2 4h2.6l-1.2 3" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  fog:
    '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M5 14h14M4 17h16M6 20h12" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
  pin:
    '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 21s7-6.4 7-11a7 7 0 1 0-14 0c0 4.6 7 11 7 11Z" stroke="currentColor" stroke-width="1.4" fill="none" stroke-linejoin="round"/><circle cx="12" cy="10" r="2.4" stroke="currentColor" stroke-width="1.3" fill="none"/></svg>',
};

const board = document.querySelector("#board");
const refreshBtn = document.querySelector("#refresh");
const undoBtn = document.querySelector("#undo");
const appearanceBtn = document.querySelector("#appearance");
const themeBtn = document.querySelector("#theme");
const proBtn = document.querySelector("#pro");
const addTopBtn = document.querySelector("#add-top");
const dateEl = document.querySelector("#date");
const weekdayEl = document.querySelector("#weekday");
const clockEl = document.querySelector("#clock");
const weatherBtn = document.querySelector("#weather");
const weatherSep = document.querySelector("#weather-sep");
const updatedEl = document.querySelector("#updated");
const updatedSep = document.querySelector("#updated-sep");
const accessBar = document.querySelector("#access-bar");
const accessBarText = document.querySelector("#access-bar-text");
const accessGrantBtn = document.querySelector("#access-grant");
const accessGrantAllBtn = document.querySelector("#access-grant-all");

let config = { version: 1, theme: "auto", columns: [] };
const cache = {};
let previousSnapshot = null;
let readState = {};
let readSaveTimer = 0;
const errors = new Map();
const loading = new Set();
let missingAccess = new Set();
const inflight = new Map();
const paintTimers = new Map();
let activeMenu = null;
let activeDialog = null;
let checkToken = 0;
let checkingAll = false;
let weatherCache = null;
let weatherLoading = false;
let weatherError = false;
let weatherLocating = false;
let license = { key: "", instanceId: "", name: "", status: "free", checkedAt: 0 };

const el = (tag, className = "", text = "") => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
};

const iconEl = (name, extra = "") => {
  const span = el("span", `icon${extra ? ` ${extra}` : ""}`);
  span.innerHTML = ICONS[name] || "";
  return span;
};

const uid = () =>
  crypto.randomUUID ? crypto.randomUUID() : `folio-${Math.random().toString(36).slice(2)}-${Date.now()}`;

function makeImage(src, { lazy = true } = {}) {
  const image = document.createElement("img");
  image.alt = "";
  image.decoding = "async";
  image.referrerPolicy = "no-referrer";
  if (lazy) image.loading = "lazy";
  image.addEventListener("load", () => image.classList.add("is-loaded"), { once: true });
  image.src = src;
  return image;
}

const pad = (value) => String(value).padStart(2, "0");

async function readLocalAll() {
  if (localStore) return localStore.get(null);
  try {
    return JSON.parse(localStorage.getItem("folio:store") || "{}");
  } catch {
    return {};
  }
}

async function writeLocal(entries) {
  if (localStore) return localStore.set(entries);
  let all = {};
  try {
    all = JSON.parse(localStorage.getItem("folio:store") || "{}");
  } catch {
    all = {};
  }
  Object.assign(all, entries);
  localStorage.setItem("folio:store", JSON.stringify(all));
}

async function readSyncConfig() {
  if (!syncStore) return null;
  try {
    const data = await syncStore.get(CONFIG_KEY);
    return data[CONFIG_KEY] || null;
  } catch (error) {
    console.warn("Folio: could not read sync config", error);
    return null;
  }
}

async function persistConfig() {
  const entries = { [CONFIG_KEY]: config };
  try {
    await writeLocal(entries);
  } catch (error) {
    console.warn("Folio: could not save local config", error);
  }
  if (syncStore) {
    try {
      await syncStore.set(entries);
    } catch (error) {
      console.warn("Folio: could not save sync config", error);
    }
  }
}

async function saveConfig() {
  config.updatedAt = Date.now();
  return persistConfig();
}

function saveCache(url, entry) {
  return writeLocal({ [CACHE_PREFIX + url]: entry }).catch((error) => {
    console.warn("Folio: could not save cache", error);
  });
}

function pruneRead() {
  const urls = Object.keys(readState);
  if (urls.length <= READ_LIMIT) return;
  urls.sort((a, b) => readState[a] - readState[b]);
  for (const url of urls.slice(0, urls.length - READ_LIMIT)) delete readState[url];
}

function readStateFromLocal() {
  try {
    const raw = JSON.parse(localStorage.getItem(READ_KEY) || "{}");
    return raw && typeof raw === "object" ? raw : {};
  } catch {
    return {};
  }
}

function persistRead() {
  try {
    localStorage.setItem(READ_KEY, JSON.stringify(readState));
  } catch {
    // localStorage can be full; the chrome.storage mirror below still runs.
  }
  if (readSaveTimer) return;
  readSaveTimer = setTimeout(() => {
    readSaveTimer = 0;
    writeLocal({ [READ_KEY]: readState }).catch((error) => {
      console.warn("Folio: could not save read state", error);
    });
  }, 1000);
}

function markRead(url) {
  if (!url) return;
  readState[url] = Date.now();
  pruneRead();
  persistRead();
}

function clearReadHistory() {
  readState = {};
  clearTimeout(readSaveTimer);
  readSaveTimer = 0;
  try {
    localStorage.removeItem(READ_KEY);
  } catch {}
  return writeLocal({ [READ_KEY]: {} }).catch((error) => {
    console.warn("Folio: could not clear read state", error);
  });
}

function normalizeSource(source) {
  if (!source || typeof source !== "object") return null;
  const url = normalizeFeedUrl(source.url);
  if (!url) return null;
  return {
    id: String(source.id || uid()),
    title: String(source.title || hostOf(url) || t("source.fallback")).trim(),
    url,
    site: String(source.site || ""),
    icon: String(source.icon || ""),
    category: String(source.category || "custom"),
    gallery: Boolean(source.gallery),
  };
}

function normalizeWeather(raw) {
  if (!raw || typeof raw !== "object") return null;
  const latitude = Number(raw.latitude);
  const longitude = Number(raw.longitude);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  return {
    name: String(raw.name || t("location.current")).trim(),
    admin1: String(raw.admin1 || "").trim(),
    country: String(raw.country || "").trim(),
    latitude,
    longitude,
  };
}

function normalizeConfig(raw) {
  if (!raw || typeof raw !== "object") return null;
  const theme = ["auto", "light", "dark"].includes(raw.theme) ? raw.theme : "auto";
  const accent = ACCENTS.includes(raw.accent) ? raw.accent : "ember";
  const font = FONTS.includes(raw.font) ? raw.font : "editorial";
  const itemCount = ITEM_COUNTS.includes(Number(raw.itemCount)) ? Number(raw.itemCount) : MAX_LIST;
  const density = DENSITIES.includes(raw.density) ? raw.density : "comfortable";
  const checkMinutes = CHECK_MINUTES.includes(Number(raw.checkMinutes)) ? Number(raw.checkMinutes) : 5;
  const hideRead = raw.hideRead === true;
  const prevWeather = normalizeWeather(raw.weather);
  const columns = Array.isArray(raw.columns)
    ? raw.columns.map((column, index) => {
        const sources = [];
        const seen = new Set();
        for (const source of Array.isArray(column.sources) ? column.sources : []) {
          const normalized = normalizeSource(source);
          if (normalized && !seen.has(normalized.url)) {
            seen.add(normalized.url);
            sources.push(normalized);
          }
        }
        return {
          id: String(column.id || uid()),
          title: String(column.title || "").trim() || t("column.default", { n: index + 1 }),
          view: column.view === "gallery" ? "gallery" : "list",
          width: CARD_WIDTHS.includes(column.width) ? column.width : "standard",
          hours: HOUR_OPTIONS.includes(Number(column.hours)) ? Number(column.hours) : 0,
          filter: String(column.filter || "").trim().slice(0, 120),
          sources,
        };
      })
    : [];
  return {
    version: 1,
    theme,
    accent,
    font,
    itemCount,
    density,
    checkMinutes,
    hideRead,
    weather: prevWeather,
    weatherAuto: raw.weatherAuto !== false,
    updatedAt: Number(raw.updatedAt) || 0,
    columns,
  };
}

function seedConfig() {
  return {
    version: 1,
    theme: "auto",
    accent: "ember",
    font: "editorial",
    itemCount: MAX_LIST,
    density: "comfortable",
    checkMinutes: 5,
    hideRead: false,
    weather: null,
    weatherAuto: true,
    updatedAt: Date.now(),
    columns: DEFAULT_COLUMNS.map((spec) => ({
      id: uid(),
      title: t(spec.titleKey),
      view: spec.view,
      width: "standard",
      hours: 0,
      filter: "",
      sources: spec.sourceIds
        .map((id) => sourceById(id))
        .filter(Boolean)
        .map((source) => ({ ...source })),
    })),
  };
}

async function boot() {
  let all = {};
  try {
    all = await readLocalAll();
  } catch (error) {
    console.warn("Folio: could not read local storage", error);
  }

  const localRaw = all[CONFIG_KEY] || null;
  let syncRaw = null;
  try {
    syncRaw = await readSyncConfig();
  } catch (error) {
    console.warn("Folio: could not read sync config", error);
  }

  const localTime = Number(localRaw?.updatedAt) || 0;
  const syncTime = Number(syncRaw?.updatedAt) || 0;
  let stored = null;
  if (syncRaw && syncTime >= localTime) stored = syncRaw;
  else if (localRaw) stored = localRaw;

  config = normalizeConfig(stored) || seedConfig();
  let needsPersist = !stored;
  if (!config.updatedAt) {
    config.updatedAt = Date.now();
    needsPersist = true;
  }
  if (stored) {
    if (stored === syncRaw && (!localRaw || localTime < syncTime)) needsPersist = true;
    if (stored === localRaw && (!syncRaw || syncTime < localTime)) needsPersist = true;
  }
  if (needsPersist) await persistConfig();

  for (const [key, entry] of Object.entries(all)) {
    if (key.startsWith(CACHE_PREFIX) && entry && Array.isArray(entry.items)) {
      cache[key.slice(CACHE_PREFIX.length)] = entry;
    }
  }
  const cachedWeather = all[WEATHER_KEY];
  if (cachedWeather && Number.isFinite(cachedWeather.temperature)) weatherCache = cachedWeather;

  for (const source of [all[READ_KEY], readStateFromLocal()]) {
    if (!source || typeof source !== "object") continue;
    for (const [url, at] of Object.entries(source)) {
      const stamp = Number(at);
      if (typeof url === "string" && Number.isFinite(stamp)) readState[url] = stamp;
    }
  }
  pruneRead();

  await loadLicense();
  bindChrome();
  applyLicenseUI();
  applyTheme();
  applyAppearance();
  renderClock();
  setInterval(renderClock, 30_000);
  renderBoard({ animate: true });
  renderWeather();
  if (!config.weather && config.weatherAuto !== false) {
    locateWeather();
  } else if (config.weather && !sameWeatherLocation(weatherCache, config.weather)) {
    refreshWeather();
  }
  auditFeedAccess();
  checkForUpdates();
  if (license.key) validateLicense();
}

function bindChrome() {
  document.documentElement.lang = LOCALE === "zh" ? "zh-CN" : "en";
  const brandSub = document.querySelector("#brand-sub");
  if (brandSub) brandSub.textContent = t("brand.sub");
  document.title = t("brand.title");
  board.setAttribute("aria-label", t("board.label"));
  refreshBtn.title = t("refresh.all");
  refreshBtn.setAttribute("aria-label", t("refresh.all"));
  themeBtn.setAttribute("aria-label", t("theme.toggle"));
  addTopBtn.title = t("editor.new");
  addTopBtn.setAttribute("aria-label", t("editor.new"));
  proBtn.title = t("pro.unlock");
  proBtn.setAttribute("aria-label", t("pro.unlock"));
  refreshBtn.replaceChildren(iconEl("refresh"));
  refreshBtn.addEventListener("click", refreshAll);
  undoBtn.replaceChildren(iconEl("undo"));
  undoBtn.title = t("refresh.undo");
  undoBtn.setAttribute("aria-label", t("refresh.undo"));
  undoBtn.addEventListener("click", restoreSnapshot);
  themeBtn.addEventListener("click", toggleTheme);
  proBtn.replaceChildren(iconEl("pro"));
  proBtn.addEventListener("click", () => openLicenseDialog());
  appearanceBtn.replaceChildren(iconEl("palette"));
  appearanceBtn.title = t("appearance.open");
  appearanceBtn.setAttribute("aria-label", t("appearance.open"));
  appearanceBtn.addEventListener("click", openAppearanceDialog);
  addTopBtn.replaceChildren(iconEl("plus"));
  addTopBtn.addEventListener("click", () => openEditor());
  weatherBtn.addEventListener("click", openWeatherDialog);
  if (accessBar) {
    accessGrantBtn.textContent = t("card.grant");
    accessGrantAllBtn.textContent = t("card.grantAll");
    accessGrantAllBtn.title = t("card.grantAllHint");
    accessGrantBtn.addEventListener("click", grantMissingAccess);
    accessGrantAllBtn.addEventListener("click", () => grantAllFeeds({ refresh: true }));
  }
  // Windows reports Shift+wheel on deltaX; use either axis and capture before card bodies see it.
  window.addEventListener(
    "wheel",
    (event) => {
      if (!event.shiftKey || activeDialog) return;
      if (board.scrollWidth <= board.clientWidth) return;
      const delta = event.deltaX || event.deltaY;
      if (!delta) return;
      event.preventDefault();
      board.scrollLeft += delta;
    },
    { passive: false, capture: true }
  );

  window
    .matchMedia("(prefers-color-scheme: dark)")
    .addEventListener("change", () => {
      if (config.theme === "auto") applyTheme();
    });

  document.addEventListener("pointerdown", (event) => {
    if (activeMenu && !activeMenu.contains(event.target)) closeMenu();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && activeMenu) {
      closeMenu();
      return;
    }
    if (activeDialog || activeMenu) return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const target = event.target;
    if (target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
    if (event.key === "r" || event.key === "R") {
      event.preventDefault();
      refreshAll();
      return;
    }
    const index = Number(event.key);
    if (!Number.isInteger(index) || index < 1 || index > 9) return;
    const card = board.querySelectorAll(".card")[index - 1];
    if (!card) return;
    event.preventDefault();
    const left = card.getBoundingClientRect().left - board.getBoundingClientRect().left + board.scrollLeft;
    board.scrollTo({ left: Math.max(0, left - 8), behavior: "smooth" });
  });
  const readLink = (event) =>
    event.target instanceof Element ? event.target.closest("a[data-read-url]") : null;
  const hideReadItem = (link) => {
    if (!config.hideRead) return;
    const item = link.closest(".story, .hero, .gallery-hero, .gallery-tile");
    if (!item) return;
    item.classList.add("is-read");
    setTimeout(() => item.remove(), 260);
  };
  board.addEventListener("pointerdown", (event) => {
    const link = readLink(event);
    if (!link) return;
    markRead(link.dataset.readUrl);
    if (event.button <= 1) hideReadItem(link);
  });
  board.addEventListener("contextmenu", (event) => {
    const link = readLink(event);
    if (link) markRead(link.dataset.readUrl);
  });
  board.addEventListener("click", (event) => {
    const link = readLink(event);
    if (!link) return;
    markRead(link.dataset.readUrl);
    hideReadItem(link);
  });
  permissionsApi?.onAdded?.addListener(() => {
    auditFeedAccess();
  });
  permissionsApi?.onRemoved?.addListener(() => {
    auditFeedAccess();
  });
}

function renderClock() {
  const now = new Date();
  const locale = LOCALE === "zh" ? "zh-CN" : "en-US";
  dateEl.textContent = new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: LOCALE === "zh" ? "numeric" : "short",
    day: "numeric",
  }).format(now);
  weekdayEl.textContent = new Intl.DateTimeFormat(locale, { weekday: "short" }).format(now);
  clockEl.textContent = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
  clockEl.dateTime = now.toISOString();
}

function resolvedTheme() {
  if (config.theme !== "auto") return config.theme;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyTheme() {
  const theme = resolvedTheme();
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
  themeBtn.replaceChildren(iconEl(theme === "dark" ? "sun" : "moon"));
  themeBtn.title = t(theme === "dark" ? "theme.toLight" : "theme.toDark");
  themeBtn.setAttribute("aria-label", themeBtn.title);
}

function toggleTheme() {
  config.theme = resolvedTheme() === "dark" ? "light" : "dark";
  applyTheme();
  saveConfig();
}

function applyAppearance() {
  document.documentElement.dataset.accent = ACCENTS.includes(config.accent) ? config.accent : "ember";
  document.documentElement.dataset.font = FONTS.includes(config.font) ? config.font : "editorial";
  document.documentElement.dataset.density = config.density === "compact" ? "compact" : "comfortable";
}

function renderBoard({ animate = false } = {}) {
  for (const timer of paintTimers.values()) clearTimeout(timer);
  paintTimers.clear();
  closeMenu();
  const columns = visibleColumns();
  board.replaceChildren();
  document.body.classList.toggle("is-empty", columns.length === 0);
  refreshBtn.disabled = columns.length === 0;

  if (!columns.length) {
    board.append(emptyBoard());
    renderUpdated();
    return;
  }

  columns.forEach((column, index) => board.append(cardEl(column, index, animate)));
  renderUpdated();
}

function formatUpdatedTime(timestamp) {
  const date = new Date(timestamp);
  const time = `${pad(date.getHours())}:${pad(date.getMinutes())}`;
  if (date.toDateString() === new Date().toDateString()) return time;
  const locale = LOCALE === "zh" ? "zh-CN" : "en-US";
  const day = new Intl.DateTimeFormat(locale, { month: "short", day: "numeric" }).format(date);
  return `${day} ${time}`;
}

function latestCacheTime() {
  const urls = new Set(visibleColumns().flatMap((column) => column.sources.map((source) => source.url)));
  let latest = 0;
  for (const url of urls) {
    const at = cache[url]?.at;
    if (Number.isFinite(at) && at > latest) latest = at;
  }
  return latest;
}

function renderUpdated() {
  const latest = latestCacheTime();
  if (!latest || !visibleColumns().length) {
    updatedEl.hidden = true;
    updatedSep.hidden = true;
    return;
  }
  updatedSep.hidden = false;
  updatedEl.hidden = false;
  updatedEl.textContent = t("date.updated", { time: formatUpdatedTime(latest) });
  updatedEl.title = t("date.updatedTitle", { time: new Date(latest).toLocaleString(LOCALE === "zh" ? "zh-CN" : "en-US") });
  updatedEl.classList.toggle("is-stale", Date.now() - latest > 6 * 60 * 60 * 1000);
}

function weatherInfo(code, isDay) {
  const c = Number(code);
  if (c === 0) return { icon: isDay ? "sun" : "moon", label: t("weather.clear") };
  if (c === 1) return { icon: isDay ? "partly" : "cloud", label: t("weather.mostlyClear") };
  if (c === 2) return { icon: isDay ? "partly" : "cloud", label: t("weather.partlyCloudy") };
  if (c === 3) return { icon: "cloud", label: t("weather.overcast") };
  if (c === 45 || c === 48) return { icon: "fog", label: t(c === 48 ? "weather.rimeFog" : "weather.fog") };
  if ([51, 53, 55, 56, 57].includes(c)) return { icon: "drizzle", label: t("weather.drizzle") };
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(c)) return { icon: "rain", label: t("weather.rain") };
  if ([71, 73, 75, 77, 85, 86].includes(c)) return { icon: "snow", label: t("weather.snow") };
  if ([95, 96, 99].includes(c)) return { icon: "thunder", label: t("weather.thunderstorm") };
  return { icon: "cloud", label: t("location.weather") };
}

function shortCity(name) {
  const value = String(name || "").trim();
  return value.replace(/(特别行政区|自治州|地区|市)$/, "").trim() || value;
}

function sameWeatherLocation(entry, location) {
  return Boolean(
    entry &&
      location &&
      Math.abs(Number(entry.latitude) - location.latitude) < 0.0001 &&
      Math.abs(Number(entry.longitude) - location.longitude) < 0.0001
  );
}

function renderWeather() {
  const location = config.weather;
  weatherBtn.hidden = false;
  weatherSep.hidden = false;
  weatherBtn.replaceChildren();

  if (!location) {
    weatherBtn.classList.add("is-unset");
    if (weatherLocating) {
      weatherBtn.append(iconEl("pin"));
      weatherBtn.append(el("span", "weather-city", t("location.locating")));
      weatherBtn.title = t("location.locatingTitle");
      weatherBtn.setAttribute("aria-label", t("location.locatingTitle"));
      return;
    }
    weatherBtn.append(iconEl("cloud"));
    weatherBtn.append(el("span", "weather-city", t("location.addWeather")));
    weatherBtn.title = t("location.setCity");
    weatherBtn.setAttribute("aria-label", t("location.addWeatherHint"));
    return;
  }

  weatherBtn.classList.remove("is-unset");
  const cached = sameWeatherLocation(weatherCache, location) ? weatherCache : null;
  const info = weatherInfo(cached?.code, cached?.isDay);
  weatherBtn.append(iconEl(weatherLoading && !cached ? "cloud" : info.icon));
  weatherBtn.append(el("span", "weather-city", shortCity(location.name)));
  const statusLabel = cached ? info.label : weatherLoading ? t("location.updating") : t("location.weather");
  weatherBtn.append(el("span", "weather-state", statusLabel));
  const temperature =
    cached && Number.isFinite(cached.temperature)
      ? `${Math.round(cached.temperature)}°`
      : weatherLoading
        ? "…"
        : "—°";
  weatherBtn.append(el("span", "weather-temp", temperature));

  const details = [];
  if (cached) {
    details.push(info.label);
    if (Number.isFinite(cached.high) && Number.isFinite(cached.low)) {
      details.push(t("location.highLow", { high: Math.round(cached.high), low: Math.round(cached.low) }));
    }
  }
  const suffix = weatherError
    ? ` · ${t("location.updateFailed")}`
    : weatherLoading
      ? ` · ${t("location.updatingLabel")}`
      : "";
  weatherBtn.title = `${location.name}${details.length ? ` · ${details.join(" · ")}` : ""}${suffix}`;
  weatherBtn.setAttribute("aria-label", `${weatherBtn.title} · ${t("location.changeCity")}`);
}

async function fetchJson(url, timeout = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      cache: "no-store",
      credentials: "omit",
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

async function fetchWeatherFor(location) {
  const params = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    current: "temperature_2m,weather_code,is_day",
    daily: "temperature_2m_max,temperature_2m_min",
    timezone: "auto",
    forecast_days: "1",
  });
  const data = await fetchJson(`https://api.open-meteo.com/v1/forecast?${params.toString()}`);
  const current = data.current || {};
  const daily = data.daily || {};
  const temperature = Number(current.temperature_2m);
  if (!Number.isFinite(temperature)) throw new Error(t("location.unavailable"));
  return {
    at: Date.now(),
    latitude: location.latitude,
    longitude: location.longitude,
    temperature,
    code: Number(current.weather_code),
    isDay: Number(current.is_day) === 1,
    high: Number(daily.temperature_2m_max?.[0]),
    low: Number(daily.temperature_2m_min?.[0]),
  };
}

function getBrowserPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error(t("location.unsupported")));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => resolve({ latitude: position.coords.latitude, longitude: position.coords.longitude }),
      (error) => reject(error),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 5 * 60 * 1000 }
    );
  });
}

async function reverseGeocode(latitude, longitude) {
  try {
    const data = await fetchJson(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=zh`,
      10000
    );
    return {
      name: data.city || data.locality || data.principalSubdivision || t("location.current"),
      admin1: data.principalSubdivision || "",
      country: data.countryName || "",
    };
  } catch {
    return { name: t("location.current"), admin1: "", country: "" };
  }
}

async function locateWeather({ dialog = null } = {}) {
  if (weatherLocating) return false;
  weatherLocating = true;
  renderWeather();
  try {
    const position = await getBrowserPosition();
    const latitude = Number(position.latitude.toFixed(2));
    const longitude = Number(position.longitude.toFixed(2));
    const place = await reverseGeocode(latitude, longitude);
    config.weather = {
      name: place.name || t("location.current"),
      admin1: place.admin1 || "",
      country: place.country || "",
      latitude,
      longitude,
    };
    config.weatherAuto = false;
    weatherCache = null;
    weatherError = false;
    await saveConfig();
    if (dialog && dialog.isConnected) dialog.close();
    weatherLocating = false;
    renderWeather();
    await refreshWeather();
    return true;
  } catch (error) {
    config.weatherAuto = false;
    await saveConfig().catch(() => {});
    weatherLocating = false;
    weatherError = false;
    renderWeather();
    console.warn("Folio: could not locate weather", error);
    return false;
  }
}

async function refreshWeather() {
  const location = config.weather;
  if (!location) {
    weatherLoading = false;
    weatherError = false;
    renderWeather();
    return;
  }

  weatherLoading = true;
  weatherError = false;
  renderWeather();
  try {
    const entry = await fetchWeatherFor(location);
    weatherCache = entry;
    await writeLocal({ [WEATHER_KEY]: entry }).catch((error) => {
      console.warn("Folio: could not save weather", error);
    });
  } catch (error) {
    weatherError = true;
    console.warn("Folio: could not load weather", error);
  } finally {
    weatherLoading = false;
    renderWeather();
  }
}

function isPro() {
  return license.status === "active";
}

function visibleColumns() {
  return isPro() ? config.columns : config.columns.slice(0, FREE_COLUMNS);
}

function configLimitMessage(next) {
  if (isPro()) return "";
  if (next.columns.filter((column) => column.view === "gallery").length > 1) {
    return t("pro.importGalleryLimit");
  }
  return "";
}

async function loadLicense() {
  if (!localStore) return;
  try {
    const data = await localStore.get(LICENSE_STORE_KEY);
    const saved = data?.[LICENSE_STORE_KEY];
    if (saved && typeof saved === "object" && typeof saved.key === "string") {
      license = {
        key: saved.key.trim(),
        instanceId: String(saved.instanceId || ""),
        name: String(saved.name || ""),
        status: saved.status === "active" ? "active" : "free",
        checkedAt: Number(saved.checkedAt) || 0,
      };
    }
  } catch (error) {
    console.warn("Folio: could not read license", error);
  }
}

async function persistLicense() {
  try {
    await writeLocal({ [LICENSE_STORE_KEY]: license });
  } catch (error) {
    console.warn("Folio: could not save license", error);
  }
}

function applyLicenseUI() {
  if (!proBtn) return;
  const active = isPro();
  proBtn.classList.toggle("is-pro", active);
  proBtn.title = active
    ? t("pro.activatedWith", { name: license.name })
    : t("pro.unlock");
  proBtn.setAttribute("aria-label", proBtn.title);
}

function decodeBase64Url(text) {
  const normalized = text.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

let licenseKeyPromise = null;

function importLicenseKey() {
  if (!licenseKeyPromise) {
    licenseKeyPromise = crypto.subtle
      .importKey(
        "spki",
        decodeBase64Url(LICENSE_PUBLIC_KEY),
        { name: "ECDSA", namedCurve: "P-256" },
        false,
        ["verify"],
      )
      .catch((error) => {
        licenseKeyPromise = null;
        throw error;
      });
  }
  return licenseKeyPromise;
}

async function verifyOfflineLicense(rawKey) {
  const parts = String(rawKey || "").trim().split(".");
  if (parts.length !== 3 || parts[0] !== LICENSE_PREFIX) throw new Error(t("pro.failed"));
  let payload;
  let signature;
  try {
    payload = decodeBase64Url(parts[1]);
    signature = decodeBase64Url(parts[2]);
  } catch {
    throw new Error(t("pro.failed"));
  }
  const publicKey = await importLicenseKey();
  const valid = await crypto.subtle.verify(
    { name: "ECDSA", hash: "SHA-256" },
    publicKey,
    signature,
    payload,
  );
  if (!valid) throw new Error(t("pro.failed"));
  let data;
  try {
    data = JSON.parse(new TextDecoder().decode(payload));
  } catch {
    throw new Error(t("pro.failed"));
  }
  if (data?.v !== 1) throw new Error(t("pro.failed"));
  return { name: String(data.name || "") };
}

const isOfflineKey = (key) => String(key || "").trim().startsWith(`${LICENSE_PREFIX}.`);

async function licenseRequest(path, body) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(`${PRO.apiBase}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message =
        data?.error?.message ||
        data?.message ||
        (typeof data?.error === "string" ? data.error : `HTTP ${response.status}`);
      const error = new Error(message);
      error.status = response.status;
      throw error;
    }
    return data;
  } catch (error) {
    if (error?.name === "AbortError") {
      const timeout = new Error(t("pro.timeout"));
      timeout.status = 0;
      throw timeout;
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

async function validateLicense() {
  if (!license.key) return false;
  const wasPro = isPro();
  if (isOfflineKey(license.key)) {
    try {
      const { name } = await verifyOfflineLicense(license.key);
      license.status = "active";
      license.name = name;
      license.checkedAt = Date.now();
    } catch (error) {
      license.status = "free";
      license.name = "";
      console.warn("Folio: offline license check failed", error);
    }
  } else {
    try {
      const data = await licenseRequest("/licenses/validate", {
        license_key: license.key,
      });
      license.status = data?.valid ? "active" : "free";
      license.checkedAt = Date.now();
    } catch (error) {
      if (error.status >= 400 && error.status < 500) {
        license.status = "free";
      }
      console.warn("Folio: license check failed", error);
    }
  }
  await persistLicense();
  applyLicenseUI();
  if (wasPro !== isPro()) renderBoard({ animate: true });
  return isPro();
}

async function activateLicense(rawKey) {
  const key = String(rawKey || "").trim();
  if (!key) throw new Error(t("pro.enterKey"));
  if (license.key === key && license.status === "active" && (await validateLicense())) {
    return license;
  }
  const wasPro = isPro();
  if (isOfflineKey(key)) {
    const { name } = await verifyOfflineLicense(key);
    license = { key, instanceId: "", name, status: "active", checkedAt: Date.now() };
  } else {
    const data = await licenseRequest("/licenses/activate", {
      license_key: key,
      name: "Folio on Chrome",
    }).catch((error) => {
      if (error.status === 0) throw error;
      if (error.status >= 400 && error.status < 500) throw new Error(t("pro.failed"));
      throw new Error(t("pro.server"));
    });
    license = {
      key,
      instanceId: String(data?.id || ""),
      name: String(data?.name || data?.customer?.name || ""),
      status: "active",
      checkedAt: Date.now(),
    };
  }
  await persistLicense();
  applyLicenseUI();
  if (!wasPro) {
    renderBoard({ animate: true });
    checkForUpdates();
  }
  return license;
}

function openLicenseDialog(reason = "") {
  if (activeDialog) return;
  const active = isPro();
  const reasonText =
    reason === "columns"
      ? t("pro.reasonColumns", { n: FREE_COLUMNS })
      : reason === "gallery"
        ? t("pro.reasonGallery")
        : "";

  const dialog = document.createElement("dialog");
  dialog.className = "license-dialog";
  dialog.setAttribute("aria-label", "Folio Pro");
  dialog.innerHTML = `
    <div class="license-shell">
      <header class="license-head">
        <div>
          <p class="eyebrow">Folio Pro</p>
          <h2>${active ? t("pro.activeHeadline") : t("pro.headline")}</h2>
        </div>
        <button class="icon-btn license-close" type="button" aria-label="${t("common.close")}"></button>
      </header>
      <div class="license-body">
        <div class="license-offer">
        <div class="license-price">
          <strong>${PRO.price}</strong>
          <span>${t("pro.priceNote")}</span>
        </div>
        ${reasonText ? `<p class="license-reason">${reasonText}</p>` : ""}
        <ul class="license-features">
          <li>${t("pro.feature1")}</li>
          <li>${t("pro.feature2")}</li>
          <li>${t("pro.feature3")}</li>
        </ul>
        <div class="license-buy">
          <a class="btn primary license-checkout" href="${PRO.productUrl}" target="_blank" rel="noopener noreferrer">${t("pro.buy")}</a>
          <p class="license-note">${t("pro.buyNote")}</p>
        </div>
        <p class="license-note license-request">${t("pro.requestBefore")} <a class="license-contact" href="mailto:${LICENSE_CONTACT}?subject=Folio%20Pro%20License%20key">${LICENSE_CONTACT}</a> ${t("pro.requestAfter")}</p>
        </div>
        <div class="license-redeem" ${active ? "hidden" : ""}>
          <div class="license-divider"><span>${t("pro.redeem")}</span></div>
          <label class="field license-field">
            <span class="field-label">${t("pro.keyLabel")}</span>
            <input class="license-key" type="text" autocomplete="off" spellcheck="false" placeholder="${t("pro.keyPlaceholder")}">
          </label>
          <button class="btn primary license-activate" type="button">${t("pro.activate")}</button>
        </div>
        <button class="btn quiet license-switch" type="button" hidden>${t("pro.changeKey")}</button>
        <p class="license-status" role="status"></p>
        <p class="license-note">${t("pro.note")} <a class="license-terms" href="${TERMS_URL}" target="_blank" rel="noopener noreferrer">${t("pro.noteHere")}</a>${t("pro.noteEnd")}</p>
      </div>
    </div>`;

  document.body.append(dialog);
  activeDialog = dialog;
  dialog.showModal();

  const closeBtn = dialog.querySelector(".license-close");
  const redeem = dialog.querySelector(".license-redeem");
  const input = dialog.querySelector(".license-key");
  const activateBtn = dialog.querySelector(".license-activate");
  const status = dialog.querySelector(".license-status");
  const reasonEl = dialog.querySelector(".license-reason");
  const offer = dialog.querySelector(".license-offer");
  const switchBtn = dialog.querySelector(".license-switch");
  const headline = dialog.querySelector(".license-head h2");

  closeBtn.append(iconEl("close"));
  const close = () => dialog.close();
  closeBtn.addEventListener("click", close);
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) close();
  });
  dialog.addEventListener("close", () => {
    if (activeDialog === dialog) activeDialog = null;
    dialog.remove();
  });

  const setStatus = (message, tone = "") => {
    status.textContent = message;
    if (tone) status.dataset.tone = tone;
    else delete status.dataset.tone;
  };

  if (active) {
    setStatus(t("pro.activated"));
    if (reasonEl) reasonEl.hidden = true;
    offer.hidden = true;
    switchBtn.hidden = false;
    input.disabled = true;
  }

  switchBtn.addEventListener("click", () => {
    switchBtn.hidden = true;
    redeem.hidden = false;
    input.disabled = false;
    input.value = "";
    setStatus("");
    input.focus();
  });

  activateBtn.addEventListener("click", async () => {
    if (!input.value.trim()) {
      setStatus(t("pro.enterKey"), "error");
      input.focus();
      return;
    }
    activateBtn.disabled = true;
    activateBtn.textContent = t("pro.activating");
    setStatus(t("pro.verifying"));
    try {
      await activateLicense(input.value);
      setStatus(t("pro.activated"), "ok");
      if (reasonEl) reasonEl.hidden = true;
      offer.hidden = true;
      redeem.hidden = true;
      switchBtn.hidden = false;
      if (headline) headline.textContent = t("pro.activeHeadline");
      applyLicenseUI();
    } catch (error) {
      setStatus(error?.message || t("pro.failed"), "error");
    } finally {
      activateBtn.disabled = false;
      activateBtn.textContent = t("pro.activate");
    }
  });

  requestAnimationFrame(() => {
    if (!active) input.focus();
  });
}

function openAppearanceDialog() {
  if (activeDialog) return;
  const dialog = document.createElement("dialog");
  dialog.className = "appearance";
  dialog.setAttribute("aria-label", t("appearance.title"));
  dialog.innerHTML = `
    <div class="appearance-shell">
      <header class="appearance-head">
        <div>
          <p class="eyebrow">${t("appearance.eyebrow")}</p>
          <h2>${t("appearance.title")}</h2>
        </div>
        <button class="icon-btn appearance-close" type="button" aria-label="${t("common.close")}"></button>
      </header>
      <div class="appearance-body">
        <section class="appearance-group">
          <span class="field-label">${t("appearance.accent")}</span>
          <div class="accent-options" role="radiogroup" aria-label="${t("appearance.accent")}">
            ${ACCENTS.map(
              (name) =>
                `<button class="accent-swatch accent-${name}" type="button" role="radio" aria-checked="false" data-accent="${name}" title="${t(`accent.${name}`)}"></button>`
            ).join("")}
          </div>
        </section>
        <section class="appearance-group">
          <span class="field-label">${t("appearance.font")}</span>
          <div class="font-options" role="radiogroup" aria-label="${t("appearance.font")}">
            ${FONTS.map(
              (name) =>
                `<button class="font-option" type="button" role="radio" aria-checked="false" data-font="${name}">${t(`appearance.font.${name}`)}</button>`
            ).join("")}
          </div>
        </section>
        <section class="appearance-group">
          <span class="field-label">${t("appearance.items")}</span>
          <div class="count-options" role="radiogroup" aria-label="${t("appearance.items")}">
            ${ITEM_COUNTS.map(
              (count) =>
                `<button class="count-option" type="button" role="radio" aria-checked="false" data-count="${count}">${count}</button>`
            ).join("")}
          </div>
        </section>
        <section class="appearance-group">
          <span class="field-label">${t("appearance.density")}</span>
          <div class="font-options" role="radiogroup" aria-label="${t("appearance.density")}">
            ${DENSITIES.map(
              (name) =>
                `<button class="font-option" type="button" role="radio" aria-checked="false" data-density="${name}">${t(`density.${name}`)}</button>`
            ).join("")}
          </div>
        </section>
        <section class="appearance-group">
          <span class="field-label">${t("appearance.interval")}</span>
          <div class="count-options" role="radiogroup" aria-label="${t("appearance.interval")}">
            ${CHECK_MINUTES.map(
              (minutes) =>
                `<button class="count-option" type="button" role="radio" aria-checked="false" data-minutes="${minutes}">${minutes} ${t("interval.unit")}</button>`
            ).join("")}
          </div>
        </section>
        <section class="appearance-group">
          <span class="field-label">${t("access.section")}</span>
          <p class="access-hint" role="status"></p>
          <div class="data-actions">
            <button class="btn quiet data-btn allow-all-sites" type="button"><span class="icon">${ICONS.link}</span>${t("card.grantAll")}</button>
          </div>
        </section>
        <section class="appearance-group">
          <label class="read-toggle">
            <input type="checkbox" class="hide-read">
            <span>${t("appearance.hideRead")}</span>
          </label>
          <button class="data-link clear-read" type="button">${t("appearance.clearRead")}</button>
          <p class="appearance-hint" role="status"></p>
        </section>
      </div>
    </div>`;

  document.body.append(dialog);
  activeDialog = dialog;
  dialog.showModal();

  const closeBtn = dialog.querySelector(".appearance-close");
  const hideRead = dialog.querySelector(".hide-read");
  const hint = dialog.querySelector(".appearance-hint");
  const clearBtn = dialog.querySelector(".clear-read");
  const accessBtn = dialog.querySelector(".allow-all-sites");
  const accessHint = dialog.querySelector(".access-hint");

  const sync = () => {
    for (const btn of dialog.querySelectorAll(".accent-swatch")) {
      btn.setAttribute("aria-checked", String(btn.dataset.accent === config.accent));
    }
    for (const btn of dialog.querySelectorAll(".font-option[data-font]")) {
      btn.setAttribute("aria-checked", String(btn.dataset.font === config.font));
    }
    for (const btn of dialog.querySelectorAll(".count-option[data-count]")) {
      btn.setAttribute("aria-checked", String(Number(btn.dataset.count) === Number(config.itemCount)));
    }
    for (const btn of dialog.querySelectorAll(".font-option[data-density]")) {
      btn.setAttribute("aria-checked", String(btn.dataset.density === config.density));
    }
    for (const btn of dialog.querySelectorAll(".count-option[data-minutes]")) {
      btn.setAttribute("aria-checked", String(Number(btn.dataset.minutes) === Number(config.checkMinutes)));
    }
    hideRead.checked = config.hideRead === true;
  };

  const syncAccess = () => {
    const count = missingAccess.size;
    accessHint.textContent = count ? t("access.missing", { n: count }) : t("access.granted");
  };
  accessBtn.addEventListener("click", async () => {
    accessHint.textContent = t("access.requesting");
    const granted = await grantAllFeeds({ refresh: true });
    if (!granted) accessHint.textContent = t("access.denied");
    else syncAccess();
  });
  syncAccess();

  closeBtn.append(iconEl("close"));
  const close = () => dialog.close();
  closeBtn.addEventListener("click", close);
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) close();
  });
  dialog.addEventListener("close", () => {
    if (activeDialog === dialog) activeDialog = null;
    dialog.remove();
  });

  for (const btn of dialog.querySelectorAll(".accent-swatch")) {
    btn.addEventListener("click", () => {
      config.accent = btn.dataset.accent;
      applyAppearance();
      saveConfig();
      sync();
    });
  }

  for (const btn of dialog.querySelectorAll(".font-option[data-font]")) {
    btn.addEventListener("click", () => {
      config.font = btn.dataset.font;
      applyAppearance();
      saveConfig();
      sync();
    });
  }

  for (const btn of dialog.querySelectorAll(".count-option[data-count]")) {
    btn.addEventListener("click", () => {
      config.itemCount = Number(btn.dataset.count);
      saveConfig();
      renderBoard();
      sync();
    });
  }

  for (const btn of dialog.querySelectorAll(".font-option[data-density]")) {
    btn.addEventListener("click", () => {
      config.density = btn.dataset.density;
      applyAppearance();
      saveConfig();
      sync();
    });
  }

  for (const btn of dialog.querySelectorAll(".count-option[data-minutes]")) {
    btn.addEventListener("click", () => {
      config.checkMinutes = Number(btn.dataset.minutes);
      saveConfig();
      sync();
    });
  }

  hideRead.addEventListener("change", () => {
    config.hideRead = hideRead.checked;
    saveConfig();
    renderBoard();
  });

  clearBtn.addEventListener("click", async () => {
    clearBtn.disabled = true;
    await clearReadHistory();
    hint.textContent = t("appearance.cleared");
    renderBoard();
    clearBtn.disabled = false;
  });

  sync();
}

function openWeatherDialog() {
  if (activeDialog) return;
  const dialog = document.createElement("dialog");
  dialog.className = "weather-dialog";
  dialog.setAttribute("aria-label", t("location.weatherDialogLabel"));
  dialog.innerHTML = `
    <div class="weather-shell">
      <header class="weather-head">
        <div>
          <p class="eyebrow">${t("location.weatherTitle")}</p>
          <h2>${t("location.whereAreYou")}</h2>
        </div>
        <button class="icon-btn weather-close" type="button" aria-label="${t("common.close")}"></button>
      </header>
      <div class="weather-body">
        <div class="weather-current" hidden></div>
        <div class="weather-search">
          <span class="search-icon"></span>
          <input type="search" placeholder="${t("location.searchPlaceholder")}" autocomplete="off" spellcheck="false">
        </div>
        <div class="weather-results"></div>
      </div>
      <footer class="weather-foot">
        <span class="weather-credit">${t("location.weatherCredit")}</span>
        <div class="weather-actions">
          <button class="btn quiet weather-locate" type="button">${t("location.useCurrent")}</button>
          <button class="btn quiet weather-remove" type="button" hidden>${t("location.remove")}</button>
        </div>
      </footer>
    </div>`;

  document.body.append(dialog);
  activeDialog = dialog;
  dialog.showModal();

  const closeBtn = dialog.querySelector(".weather-close");
  const currentEl = dialog.querySelector(".weather-current");
  const input = dialog.querySelector(".weather-search input");
  const resultsEl = dialog.querySelector(".weather-results");
  const locateBtn = dialog.querySelector(".weather-locate");
  const removeBtn = dialog.querySelector(".weather-remove");
  let searchSeq = 0;
  let debounce = 0;

  closeBtn.append(iconEl("close"));
  dialog.querySelector(".search-icon").append(iconEl("search"));
  const close = () => dialog.close();
  closeBtn.addEventListener("click", close);
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) close();
  });
  dialog.addEventListener("close", () => {
    clearTimeout(debounce);
    searchSeq += 1;
    if (activeDialog === dialog) activeDialog = null;
    dialog.remove();
  });

  if (config.weather) {
    currentEl.hidden = false;
    const cached = sameWeatherLocation(weatherCache, config.weather) ? weatherCache : null;
    const info = weatherInfo(cached?.code, cached?.isDay);
    currentEl.append(iconEl(info.icon));
    const text = el("div", "weather-current-text");
    text.append(document.createTextNode(config.weather.name));
    const metaParts = [info.label];
    if (cached && Number.isFinite(cached.temperature)) metaParts.push(`${Math.round(cached.temperature)}°`);
    if (config.weather.admin1 && !config.weather.admin1.includes(config.weather.name)) {
      metaParts.push(config.weather.admin1);
    }
    text.append(el("span", "", metaParts.filter(Boolean).join(" · ")));
    currentEl.append(text);
    removeBtn.hidden = false;
    removeBtn.addEventListener("click", async () => {
      config.weather = null;
      config.weatherAuto = false;
      weatherCache = null;
      weatherLoading = false;
      weatherError = false;
      await saveConfig();
      await writeLocal({ [WEATHER_KEY]: null }).catch(() => {});
      dialog.close();
      renderWeather();
    });
  }

  locateBtn.addEventListener("click", async () => {
    if (weatherLocating) return;
    const located = await locateWeather({ dialog });
    if (!located && dialog.isConnected) {
      renderStatus(t("location.denied"));
    }
  });

  function renderStatus(message) {
    resultsEl.replaceChildren();
    resultsEl.append(el("div", "weather-status", message));
  }

  async function searchCities(query) {
    const seq = ++searchSeq;
    renderStatus(t("location.searching"));
    try {
      const data = await fetchJson(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=6&language=zh&format=json`
      );
      if (seq !== searchSeq || !dialog.isConnected) return;
      const results = Array.isArray(data.results) ? data.results : [];
      if (!results.length) {
        renderStatus(t("location.notFound"));
        return;
      }
      resultsEl.replaceChildren();
      for (const result of results) {
        const button = el("button", "city-result");
        button.type = "button";
        button.append(iconEl("pin"));
        const text = el("div", "city-result-text");
        text.append(el("span", "city-name", result.name || ""));
        const meta = [result.admin1, result.country].filter((value, index, array) => value && array.indexOf(value) === index).join(" · ");
        if (meta) text.append(el("span", "city-meta", meta));
        button.append(text);
        button.addEventListener("click", async () => {
          config.weather = {
            name: result.name || "",
            admin1: result.admin1 || "",
            country: result.country || "",
            latitude: Number(result.latitude),
            longitude: Number(result.longitude),
          };
          if (!Number.isFinite(config.weather.latitude) || !Number.isFinite(config.weather.longitude)) return;
          config.weatherAuto = false;
          weatherCache = null;
          weatherError = false;
          await saveConfig();
          dialog.close();
          refreshWeather();
        });
        resultsEl.append(button);
      }
    } catch {
      if (seq === searchSeq && dialog.isConnected) renderStatus(t("location.searchUnavailable"));
    }
  }

  input.addEventListener("input", () => {
    clearTimeout(debounce);
    const query = input.value.trim();
    searchSeq += 1;
    if (!query) {
      renderStatus(t("location.searchHint"));
      return;
    }
    debounce = setTimeout(() => searchCities(query), 320);
  });

  renderStatus(t("location.searchHint"));
  requestAnimationFrame(() => input.focus());
}

function emptyBoard() {
  const wrap = el("div", "empty-board");
  wrap.append(el("p", "eyebrow", t("empty.eyebrow")));
  wrap.append(el("h2", "empty-title", t("empty.title")));
  wrap.append(
    el("p", "empty-copy", t("empty.copy"))
  );
  wrap.append(el("p", "empty-hint", t("empty.hint")));
  const button = el("button", "btn primary", t("empty.action"));
  button.type = "button";
  button.addEventListener("click", () => openEditor());
  wrap.append(button);
  return wrap;
}

function cardEl(column, index, animate = false) {
  const card = el("article", "card");
  card.dataset.col = column.id;
  if (CARD_WIDTHS.includes(column.width) && column.width !== "standard") {
    card.classList.add(`w-${column.width}`);
  }
  card.style.setProperty("--i", String(index));
  if (animate) card.classList.add("is-entering");

  const head = el("header", "card-head");
  const heading = el("div", "card-heading");
  const kicker = el("div", "card-kicker");
  kicker.append(el("span", "card-index", pad(index + 1)));
  kicker.append(el("span", "card-kicker-text", t(column.view === "gallery" ? "card.gallery" : "card.reading")));
  heading.append(kicker);
  heading.append(el("h2", "card-title", column.title));

  const sourceText = column.sources.map((source) => source.title).join(" · ");
  if (sourceText && sourceText !== column.title) heading.append(el("p", "card-sources", sourceText));
  head.append(heading);

  const actions = el("div", "card-actions");
  const pending = column.sources.some((source) =>
    cache[source.url] ? loading.has(source.url) : !errors.has(source.url)
  );
  if (pending) {
    const dot = el("span", "sync-dot");
    dot.title = t("card.syncing");
    actions.append(dot);
  }

  const menuButton = el("button", "icon-btn card-menu", "");
  menuButton.type = "button";
  menuButton.title = t("card.options");
  menuButton.setAttribute("aria-label", t("card.options"));
  menuButton.setAttribute("aria-haspopup", "menu");
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.append(iconEl("more"));
  menuButton.addEventListener("click", (event) => {
    event.stopPropagation();
    openCardMenu(menuButton, column);
  });
  actions.append(menuButton);
  head.append(actions);
  card.append(head);

  const body = el("div", "card-body");
  const failed = column.sources.filter((source) => errors.has(source.url));
  const blocked = column.sources.filter((source) => missingAccess.has(originPattern(source.url)));
  const limit = Math.min(
    ITEM_COUNTS.includes(Number(config.itemCount)) ? Number(config.itemCount) : MAX_LIST,
    column.view === "gallery" ? MAX_GALLERY : MAX_LIST
  );
  const items = mergedItems(column).slice(0, limit);

  if (items.length) {
    if (blocked.length) body.append(accessNote(column, blocked));
    const pictures = items.filter((item) => item.image);
    if (column.view === "gallery" && pictures.length >= 2) {
      renderGallery(body, items);
    } else {
      renderList(body, items);
    }
    if (failed.length) body.append(errorNote(column, failed));
  } else if (blocked.length) {
    body.append(
      blankState(
        t("card.needAccessTitle"),
        t("card.needAccessCopy", {
          hosts: [...new Set(blocked.map((source) => hostOf(source.url)))].filter(Boolean).join(", "),
        }),
        () => grantFeedAccess(column, blocked),
        t("card.grant"),
        {
          label: t("card.grantAll"),
          title: t("card.grantAllHint"),
          action: () => grantAllFeeds({ refresh: true }),
        }
      )
    );
  } else if (pending) {
    renderSkeleton(body);
  } else if (failed.length) {
    body.append(blankState(t("card.noResponse"), t("card.checkNetwork"), () => refreshColumn(column, { force: true })));
  } else if (!column.sources.length) {
    body.append(blankState(t("card.empty"), t("card.pickSources"), () => openEditor(column), t("card.addSource")));
  } else {
    body.append(blankState(t("card.nothing"), t("card.nothingCopy"), () => refreshColumn(column, { force: true })));
  }

  card.append(body);
  return card;
}

function mergedItems(column) {
  const items = [];
  const seen = new Set();
  for (const source of column.sources) {
    const entry = cache[source.url];
    if (!entry || !Array.isArray(entry.items)) continue;
    for (const item of entry.items) {
      if (!item || !item.link || seen.has(item.link)) continue;
      seen.add(item.link);
      items.push({ ...item, source });
    }
  }
  items.sort((a, b) => (b.date || 0) - (a.date || 0));
  const cutoff = column.hours ? Date.now() - column.hours * 3_600_000 : 0;
  const needles = String(column.filter || "")
    .toLowerCase()
    .split(/[,，\n]/)
    .map((word) => word.trim())
    .filter(Boolean);
  return items.filter((item) => {
    if (cutoff && (item.date || 0) < cutoff) return false;
    if (config.hideRead && readState[item.link]) return false;
    if (!needles.length) return true;
    const haystack = `${item.title || ""} ${item.summary || ""}`.toLowerCase();
    return !needles.some((word) => haystack.includes(word));
  });
}

function renderList(body, items) {
  const list = items.slice(0, MAX_LIST);
  const hero = list[0]?.image ? list[0] : null;
  if (hero) {
    body.append(renderHero(hero));
    body.append(el("div", "rule"));
  }
  const rest = hero ? list.slice(1) : list;
  for (const item of rest) body.append(renderStory(item));
}

function renderHero(item) {
  const link = el("a", "hero");
  link.href = item.link;
  link.rel = "noreferrer";
  link.dataset.readUrl = item.link;

  const media = el("figure", "hero-media");
  const image = makeImage(item.image, { lazy: false });
  image.addEventListener("error", () => link.classList.add("no-image"), { once: true });
  media.append(image);
  link.append(media);

  link.append(storyMeta(item));
  link.append(el("h3", "hero-title", item.title));
  if (item.summary) link.append(el("p", "hero-summary", item.summary));
  return link;
}

function renderStory(item) {
  const link = el("a", "story");
  link.href = item.link;
  link.rel = "noreferrer";
  link.dataset.readUrl = item.link;

  const text = el("div", "story-text");
  text.append(storyMeta(item));
  text.append(el("h3", "story-title", item.title));
  if (item.summary) text.append(el("p", "story-summary", item.summary));
  link.append(text);

  if (item.image) {
    const thumb = el("figure", "thumb");
    const image = makeImage(item.image);
    image.addEventListener("error", () => thumb.remove(), { once: true });
    thumb.append(image);
    link.append(thumb);
  }

  return link;
}

function storyMeta(item) {
  const meta = el("div", "story-meta");
  meta.append(sourceIcon(item.source, "small"));
  meta.append(el("span", "story-source", item.source.title));
  const time = relativeTime(item.date);
  if (time) {
    meta.append(el("span", "meta-sep", "·"));
    meta.append(el("time", "story-time", time));
  }
  return meta;
}

function renderGallery(body, items) {
  const pictures = items.filter((item) => item.image).slice(0, MAX_GALLERY);
  const hero = pictures[0];
  const heroLink = el("a", "gallery-hero");
  heroLink.href = hero.link;
  heroLink.rel = "noreferrer";
  heroLink.dataset.readUrl = hero.link;
  heroLink.setAttribute("aria-label", `${hero.source.title}：${hero.title}`);

  const image = makeImage(hero.image, { lazy: false });
  image.addEventListener("error", () => heroLink.classList.add("no-image"), { once: true });
  heroLink.append(image);

  const caption = el("div", "gallery-caption");
  caption.append(storyMeta(hero));
  caption.append(el("h3", "gallery-caption-title", hero.title));
  heroLink.append(caption);
  body.append(heroLink);

  const grid = el("div", "gallery-grid");
  for (const item of pictures.slice(1)) {
    const tile = el("a", "gallery-tile");
    tile.href = item.link;
    tile.rel = "noreferrer";
    tile.dataset.readUrl = item.link;
    tile.title = item.title;
    tile.setAttribute("aria-label", `${item.source.title}：${item.title}`);

    const thumb = makeImage(item.image);
    thumb.addEventListener("error", () => tile.remove(), { once: true });
    tile.append(thumb);
    tile.append(el("span", "gallery-tile-title", item.title));
    grid.append(tile);
  }
  body.append(grid);
}

function sourceIcon(source, size = "small") {
  const wrap = el("span", `src-icon ${size}`);
  let hash = 0;
  for (const char of source.title || "?") hash = (hash * 31 + char.charCodeAt(0)) % 360;
  wrap.style.setProperty("--h", String(hash));
  wrap.append(el("span", "src-letter", (source.title || "?").trim().slice(0, 1).toUpperCase()));

  const iconUrl = faviconFor(source, 64);
  if (iconUrl) {
    const image = document.createElement("img");
    image.alt = "";
    image.loading = "lazy";
    image.decoding = "async";
    image.referrerPolicy = "no-referrer";
    image.addEventListener(
      "load",
      () => {
        if (image.naturalWidth > 1) wrap.classList.add("has-img");
        else image.remove();
      },
      { once: true }
    );
    image.addEventListener("error", () => image.remove(), { once: true });
    image.src = iconUrl;
    wrap.append(image);
  }
  return wrap;
}

function renderSkeleton(body) {
  const wrap = el("div", "skeleton");
  wrap.append(el("div", "sk-hero"));
  for (let index = 0; index < 3; index += 1) {
    const row = el("div", "sk-row");
    const lines = el("div", "sk-lines");
    lines.append(el("div", "sk-line w40"));
    lines.append(el("div", "sk-line w90"));
    lines.append(el("div", "sk-line w70"));
    row.append(lines);
    row.append(el("div", "sk-thumb"));
    wrap.append(row);
  }
  body.append(wrap);
}

function blankState(title, copy, action, actionLabel = t("common.reload"), secondary = null) {
  const wrap = el("div", "blank");
  wrap.append(el("span", "blank-mark", "◌"));
  wrap.append(el("h3", "blank-title", title));
  wrap.append(el("p", "blank-copy", copy));
  if (action) {
    const button = el("button", "quiet-btn", actionLabel);
    button.type = "button";
    button.addEventListener("click", action);
    wrap.append(button);
  }
  if (secondary) {
    const link = el("button", "blank-link", secondary.label);
    link.type = "button";
    if (secondary.title) link.title = secondary.title;
    link.addEventListener("click", secondary.action);
    wrap.append(link);
  }
  return wrap;
}

function errorNote(column, failed) {
  const note = el("div", "card-note");
  note.append(iconEl("alert"));
  note.append(
    el("span", "card-note-text", failed.length === 1 ? t("card.unreachableOne", { title: failed[0].title }) : t("card.unreachableMany", { n: failed.length }))
  );
  const retry = el("button", "note-btn", t("common.retry"));
  retry.type = "button";
  retry.addEventListener("click", () => {
    for (const source of failed) errors.delete(source.url);
    refreshColumn(column, { force: true });
  });
  note.append(retry);
  return note;
}

function relativeTime(timestamp) {
  if (!timestamp) return "";
  const diff = Date.now() - timestamp;
  if (diff < 60_000) return t("date.justNow");
  if (diff < 60 * 60_000) return t("date.minutesAgo", { n: Math.floor(diff / 60_000) });
  if (diff < 24 * 60 * 60_000) return t("date.hoursAgo", { n: Math.floor(diff / 3_600_000) });
  if (diff < 7 * 24 * 60 * 60_000) return t("date.daysAgo", { n: Math.floor(diff / 86_400_000) });
  const date = new Date(timestamp);
  const locale = LOCALE === "zh" ? "zh-CN" : "en-US";
  return new Intl.DateTimeFormat(locale, {
    year: date.getFullYear() === new Date().getFullYear() ? undefined : "numeric",
    month: LOCALE === "zh" ? "numeric" : "short",
    day: "numeric",
  }).format(date);
}

function friendlyError(error) {
  if (error?.name === "AbortError") return t("error.timeout");
  const message = String(error?.message || error || t("error.loadFailed"));
  const code = message.match(/HTTP\s+(\d+)/i);
  if (code) return t("error.sourceReturned", { code: code[1] });
  if (/Failed to fetch|NetworkError|Load failed|fetch failed/i.test(message)) return t("error.network");
  return message;
}

function originPattern(url) {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return "";
    return `${parsed.protocol}//${parsed.host}/*`;
  } catch {
    return "";
  }
}

async function hasOriginAccess(url) {
  const pattern = originPattern(url);
  if (!pattern || !permissionsApi?.contains) return true;
  try {
    if (await permissionsApi.contains({ origins: [pattern] })) return true;
  } catch {
    return true;
  }
  if (!missingAccess.has(pattern)) {
    missingAccess.add(pattern);
    scheduleAccessRender();
  }
  return false;
}

let accessRenderQueued = false;
function scheduleAccessRender() {
  if (accessRenderQueued) return;
  accessRenderQueued = true;
  requestAnimationFrame(() => {
    accessRenderQueued = false;
    renderAccessBar();
    renderBoard();
  });
}

function renderAccessBar() {
  if (!accessBar) return;
  const count = missingAccess.size;
  accessBar.hidden = count === 0;
  if (count) {
    accessBarText.textContent = t(count === 1 ? "access.bar.one" : "access.bar", { n: count });
  }
}

async function requestFeedAccess(urls) {
  if (!permissionsApi) return true;
  const origins = [...new Set(urls.map(originPattern).filter(Boolean))];
  if (!origins.length) return true;
  try {
    // Call request() first: it must run inside the click's user gesture, and it
    // resolves true immediately when the origins are already granted.
    const granted = await permissionsApi.request({ origins });
    if (granted) {
      for (const origin of origins) missingAccess.delete(origin);
    } else {
      for (const origin of origins) missingAccess.add(origin);
    }
    return granted;
  } catch {
    return false;
  }
}

async function auditFeedAccess() {
  if (!permissionsApi?.contains) return;
  const origins = [
    ...new Set(
      config.columns
        .flatMap((column) => column.sources.map((source) => originPattern(source.url)))
        .filter(Boolean)
    ),
  ];
  const missing = new Set();
  for (const origin of origins) {
    try {
      if (!(await permissionsApi.contains({ origins: [origin] }))) missing.add(origin);
    } catch {
      /* treat an unreadable grant as missing */
    }
  }
  const changed =
    missing.size !== missingAccess.size || [...missing].some((origin) => !missingAccess.has(origin));
  if (!changed) return;
  missingAccess = missing;
  renderAccessBar();
  renderBoard();
}

async function grantFeedAccess(column, sources) {
  const origins = [...new Set(sources.map((source) => originPattern(source.url)).filter(Boolean))];
  if (!origins.length) return;
  let granted = false;
  try {
    granted = await permissionsApi.request({ origins });
  } catch {
    granted = false;
  }
  for (const origin of origins) {
    if (granted) missingAccess.delete(origin);
    else missingAccess.add(origin);
  }
  renderAccessBar();
  renderBoard();
  if (granted) refreshColumn(column, { force: true });
}

async function grantAllFeeds({ refresh = false } = {}) {
  if (!permissionsApi) return false;
  let granted = false;
  try {
    granted = await permissionsApi.request({ origins: ["https://*/*", "http://*/*"] });
  } catch {
    granted = false;
  }
  if (!granted) return false;
  missingAccess = new Set();
  renderAccessBar();
  renderBoard();
  if (refresh) await refreshAll();
  return true;
}

async function grantMissingAccess() {
  if (!permissionsApi || !missingAccess.size) return;
  let granted = false;
  try {
    granted = await permissionsApi.request({ origins: [...missingAccess] });
  } catch {
    granted = false;
  }
  if (!granted) return;
  missingAccess = new Set();
  renderAccessBar();
  renderBoard();
  await refreshAll();
}

function accessNote(column, blocked) {
  const note = el("div", "card-note access-note");
  note.append(iconEl("alert"));
  const hosts = [...new Set(blocked.map((source) => hostOf(source.url)))].filter(Boolean);
  note.append(el("span", "card-note-text", t("card.needAccess", { hosts: hosts.join(", ") })));
  const button = el("button", "note-btn", t("card.grant"));
  button.type = "button";
  button.addEventListener("click", () => grantFeedAccess(column, blocked));
  note.append(button);
  const all = el("button", "note-btn", t("card.grantAll"));
  all.type = "button";
  all.title = t("card.grantAllHint");
  all.addEventListener("click", () => grantAllFeeds({ refresh: true }));
  note.append(all);
  return note;
}

function ensureSource(source, force = false) {
  const cached = cache[source.url];
  if (!force && cached) return Promise.resolve(cached);
  if (inflight.has(source.url)) return inflight.get(source.url);

  loading.add(source.url);
  errors.delete(source.url);
  const task = (async () => {
    try {
      if (!(await hasOriginAccess(source.url))) return cached ?? null;
      const data = await fetchFeed(source.url, source);
      if (!Array.isArray(data.items) || !data.items.length) throw new Error(t("error.noArticles"));
      const entry = { ...data, at: Date.now() };
      if (cache[source.url]) {
        takeSnapshot();
        revealUndo();
      }
      cache[source.url] = entry;
      errors.delete(source.url);
      await saveCache(source.url, entry);
      return entry;
    } catch (error) {
      errors.set(source.url, friendlyError(error));
      throw error;
    } finally {
      loading.delete(source.url);
      inflight.delete(source.url);
    }
  })();

  inflight.set(source.url, task);
  return task;
}

function hasNewItems(cached, fresh) {
  if (!cached || !Array.isArray(cached.items)) return true;
  const links = new Set(cached.items.map((item) => item.link).filter(Boolean));
  return fresh.items.some((item) => (item.link ? !links.has(item.link) : true));
}

async function checkSource(source, token) {
  const startedAt = Date.now();
  try {
    if (!(await hasOriginAccess(source.url))) return null;
    const data = await fetchFeed(source.url, source);
    if (!Array.isArray(data.items) || !data.items.length || token !== checkToken) return null;
    const current = cache[source.url];
    if (!current || (Number(current.at) || 0) > startedAt) return null;
    const entry = { ...data, at: Date.now() };
    return hasNewItems(current, entry) ? { url: source.url, entry } : null;
  } catch {
    return null;
  }
}

function takeSnapshot() {
  if (previousSnapshot) return;
  previousSnapshot = { ...cache };
}

function revealUndo() {
  if (previousSnapshot) undoBtn.hidden = false;
}

async function applyUpdates(entries) {
  if (!entries.size) return;
  takeSnapshot();
  for (const [url, entry] of entries) {
    cache[url] = entry;
    errors.delete(url);
  }
  revealUndo();
  await Promise.allSettled([...entries.keys()].map((url) => saveCache(url, cache[url])));
  const columns = visibleColumns();
  for (const column of columns) {
    if (column.sources.some((source) => entries.has(source.url))) queuePaint(column);
  }
  renderUpdated();
}

function restoreSnapshot() {
  if (!previousSnapshot) return;
  for (const key of Object.keys(cache)) delete cache[key];
  Object.assign(cache, previousSnapshot);
  previousSnapshot = null;
  undoBtn.hidden = true;
  errors.clear();
  renderBoard();
  renderUpdated();
}

async function checkForUpdates() {
  const columns = visibleColumns();
  if (!columns.length || checkingAll) return;
  const token = ++checkToken;
  checkingAll = true;
  const checked = new Set();
  const jobs = [];

  for (const column of columns) {
    for (const source of column.sources) {
      if (!cache[source.url]) {
        jobs.push(
          ensureSource(source, true)
            .catch(() => {})
            .finally(() => {
              if (token === checkToken) queuePaint(column);
            })
        );
        continue;
      }
      const age = Date.now() - (Number(cache[source.url].at) || 0);
      if (age < config.checkMinutes * 60_000 || checked.has(source.url)) continue;
      checked.add(source.url);
      jobs.push(checkSource(source, token));
    }
  }

  const results = await Promise.allSettled(jobs);
  if (token !== checkToken) return;
  checkingAll = false;
  const entries = new Map();
  for (const result of results) {
    if (result.status !== "fulfilled" || !result.value) continue;
    entries.set(result.value.url, result.value.entry);
  }
  await applyUpdates(entries);
}

async function refreshColumn(column, { force = false } = {}) {
  await requestFeedAccess(column.sources.map((source) => source.url));
  const jobs = column.sources.map((source) =>
    ensureSource(source, force)
      .catch(() => {})
      .finally(() => queuePaint(column))
  );
  queuePaint(column);
  await Promise.all(jobs);
  renderUpdated();
}

async function refreshAll() {
  const columns = visibleColumns();
  if (!columns.length) return;
  await requestFeedAccess(columns.flatMap((column) => column.sources.map((source) => source.url)));
  checkToken += 1;
  checkingAll = false;
  refreshBtn.disabled = true;
  refreshBtn.classList.add("is-busy");
  const jobs = columns.map((column) => refreshColumn(column, { force: true }));
  if (config.weather) jobs.push(refreshWeather());
  await Promise.allSettled(jobs);
  renderUpdated();
  refreshBtn.classList.remove("is-busy");
  refreshBtn.disabled = false;
}

function queuePaint(column) {
  if (!visibleColumns().some((item) => item.id === column.id)) return;
  clearTimeout(paintTimers.get(column.id));
  paintTimers.set(
    column.id,
    setTimeout(() => {
      paintTimers.delete(column.id);
      const index = visibleColumns().findIndex((item) => item.id === column.id);
      if (index < 0) return;
      const old = board.querySelector(`[data-col="${CSS.escape(column.id)}"]`);
      if (!old) return;
      const scroll = old.querySelector(".card-body")?.scrollTop || 0;
      const fresh = cardEl(column, index);
      old.replaceWith(fresh);
      const body = fresh.querySelector(".card-body");
      if (body) body.scrollTop = scroll;
    }, 60)
  );
}

function openCardMenu(anchor, column) {
  closeMenu();
  const menu = el("div", "popover");
  menu.setAttribute("role", "menu");

  const item = (label, icon, onClick, modifier = "", disabled = false) => {
    const button = el("button", `menu-item ${modifier}`);
    button.type = "button";
    button.setAttribute("role", "menuitem");
    button.append(iconEl(icon));
    button.append(el("span", "", label));
    button.addEventListener("click", onClick);
    if (disabled) button.disabled = true;
    menu.append(button);
    return button;
  };

  const index = config.columns.findIndex((entry) => entry.id === column.id);
  const stacked = window.matchMedia("(max-width: 1140px)").matches;

  function moveColumn(delta) {
    const from = config.columns.findIndex((entry) => entry.id === column.id);
    const to = from + delta;
    if (from < 0 || to < 0 || to >= config.columns.length) return;
    const scrollLeft = board.scrollLeft;
    const [moved] = config.columns.splice(from, 1);
    config.columns.splice(to, 0, moved);
    closeMenu();
    saveConfig();
    renderBoard();
    board.scrollLeft = scrollLeft;
  }

  item(t("refresh.column"), "refresh", () => {
    closeMenu();
    refreshColumn(column, { force: true });
  });

  item(
    t(stacked ? "menu.moveUp" : "menu.moveLeft"),
    stacked ? "chevronUp" : "chevronLeft",
    () => moveColumn(-1),
    "",
    index === 0
  );
  item(
    t(stacked ? "menu.moveDown" : "menu.moveRight"),
    stacked ? "chevronDown" : "chevronRight",
    () => moveColumn(1),
    "",
    index === config.columns.length - 1
  );

  item(t("menu.editColumn"), "edit", () => {
    closeMenu();
    openEditor(column);
  });

  let confirming = false;
  const remove = item(
    t("menu.deleteColumn"),
    "trash",
    () => {
      if (!confirming) {
        confirming = true;
        remove.classList.add("is-confirming");
        remove.lastElementChild.textContent = t("menu.confirmDelete");
        return;
      }
      config.columns = config.columns.filter((item) => item.id !== column.id);
      closeMenu();
      saveConfig();
      renderBoard();
    },
    "danger"
  );

  const rect = anchor.getBoundingClientRect();
  menu.style.top = `${Math.round(rect.bottom + 6)}px`;
  menu.style.right = `${Math.round(Math.max(12, window.innerWidth - rect.right))}px`;
  document.body.append(menu);
  activeMenu = menu;
  anchor.setAttribute("aria-expanded", "true");

  menu.addEventListener("click", (event) => event.stopPropagation());
}

function closeMenu() {
  if (!activeMenu) return;
  const anchor = document.querySelector('.card-menu[aria-expanded="true"]');
  if (anchor) anchor.setAttribute("aria-expanded", "false");
  activeMenu.remove();
  activeMenu = null;
}

function openEditor(existing = null) {
  if (activeDialog) return;
  const isEdit = Boolean(existing);
  const atLimit = !isEdit && !isPro() && config.columns.length >= FREE_COLUMNS;
  const hiddenCount = Math.max(0, config.columns.length - FREE_COLUMNS);
  let selected = existing ? existing.sources.map((source) => ({ ...source })) : [];
  let view = existing?.view === "gallery" ? "gallery" : "list";
  let width = CARD_WIDTHS.includes(existing?.width) ? existing.width : "standard";
  let hours = HOUR_OPTIONS.includes(Number(existing?.hours)) ? Number(existing.hours) : 0;
  let filter = String(existing?.filter || "");
  let viewTouched = false;
  let category = "all";
  let searchSeq = 0;
  let saving = false;
  let debounce = 0;

  const dialog = document.createElement("dialog");
  dialog.className = "editor";
  dialog.setAttribute("aria-label", t(isEdit ? "editor.edit" : "editor.new"));
  dialog.innerHTML = `
    <div class="editor-shell">
      <header class="editor-head">
        <div>
          <p class="eyebrow">${t(isEdit ? "editor.edit" : "editor.new")}</p>
          <h2>${t(isEdit ? "editor.editTitle" : "editor.newTitle")}</h2>
        </div>
        <button class="icon-btn editor-close" type="button" aria-label="${t("common.close")}"></button>
      </header>
      ${atLimit ? `<div class="editor-limit" role="note"><strong>${t("editor.limitStrong")}</strong>${hiddenCount ? t("editor.limitExtra", { n: hiddenCount }) : ""}${t("editor.limitBody")}</div>` : ""}
      <div class="editor-body">
        <aside class="editor-settings">
          <label class="field">
            <span class="field-label">${t("editor.name")}</span>
            <input class="title-input" type="text" maxlength="28" placeholder="${t("editor.namePlaceholder")}" autocomplete="off">
          </label>
          <fieldset class="field layout-field">
            <legend class="field-label">${t("editor.layout")}</legend>
            <div class="layout-options">
              <label class="layout-option">
                <input type="radio" name="editor-view" value="list">
                <span class="layout-preview preview-list" aria-hidden="true"><i></i><i></i><i></i></span>
                <span class="layout-name">${t("editor.list")}</span>
              </label>
              <label class="layout-option">
                <input type="radio" name="editor-view" value="gallery">
                <span class="layout-preview preview-gallery" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
                <span class="layout-name">${t("editor.gallery")}</span>
              </label>
            </div>
          </fieldset>
          <fieldset class="field width-field">
            <legend class="field-label">${t("editor.width")}</legend>
            <div class="width-options">
              <label class="width-option">
                <input type="radio" name="editor-width" value="narrow">
                <span>${t("width.narrow")}</span>
              </label>
              <label class="width-option">
                <input type="radio" name="editor-width" value="standard">
                <span>${t("width.standard")}</span>
              </label>
              <label class="width-option">
                <input type="radio" name="editor-width" value="wide">
                <span>${t("width.wide")}</span>
              </label>
            </div>
          </fieldset>
          <fieldset class="field hours-field">
            <legend class="field-label">${t("editor.hours")}</legend>
            <div class="width-options hours-options">
              ${HOUR_OPTIONS.map(
                (value) =>
                  `<label class="width-option"><input type="radio" name="editor-hours" value="${value}"><span>${value ? t(`hours.${value}`) : t("hours.all")}</span></label>`
              ).join("")}
            </div>
          </fieldset>
          <label class="field">
            <span class="field-label">${t("editor.filter")}</span>
            <input class="filter-input" type="text" maxlength="120" placeholder="${t("editor.filterPlaceholder")}" autocomplete="off" spellcheck="false">
          </label>
          <div class="selected-head">
            <span class="field-label">${t("editor.selected")}</span>
            <span class="selected-count">0</span>
          </div>
          <div class="selected-sources"></div>
          <p class="editor-note">${t("editor.note")}</p>
          <div class="editor-data">
            <span class="field-label data-label">${t("editor.data")}</span>
            <div class="data-actions">
              <button class="btn quiet data-btn export-config" type="button"><span class="icon">${ICONS.download}</span>${t("editor.export")}</button>
              <button class="btn quiet data-btn import-config" type="button"><span class="icon">${ICONS.upload}</span>${t("editor.import")}</button>
              <button class="btn quiet data-btn export-opml" type="button"><span class="icon">${ICONS.download}</span>${t("editor.opmlExport")}</button>
              <button class="btn quiet data-btn import-opml" type="button"><span class="icon">${ICONS.upload}</span>${t("editor.opmlImport")}</button>
              <button class="btn quiet data-btn allow-all" type="button" title="${t("card.grantAllHint")}"><span class="icon">${ICONS.link}</span>${t("editor.allowAll")}</button>
            </div>
            <input class="import-file" type="file" accept="application/json,.json" hidden>
            <input class="opml-file" type="file" accept=".opml,.xml,text/xml,application/xml" hidden>
          </div>
        </aside>
        <section class="source-panel">
          <div class="source-search">
            <span class="search-icon"></span>
            <input class="search-input" type="search" placeholder="${t("source.searchPlaceholder")}" autocomplete="off" spellcheck="false">
          </div>
          <div class="source-cats" role="tablist" aria-label="${t("editor.sourceCategories")}"></div>
          <div class="source-list"></div>
        </section>
      </div>
      <footer class="editor-foot">
        <p class="editor-hint" role="status"></p>
        <div class="editor-actions">
          <button class="btn quiet cancel" type="button">${t("common.cancel")}</button>
          <button class="btn primary save" type="button">${t(isEdit ? "editor.save" : "editor.create")}</button>
        </div>
      </footer>
    </div>`;

  document.body.append(dialog);
  activeDialog = dialog;
  dialog.showModal();

  const closeBtn = dialog.querySelector(".editor-close");
  const cancelBtn = dialog.querySelector(".cancel");
  const saveBtn = dialog.querySelector(".save");
  if (atLimit) {
    saveBtn.disabled = true;
    saveBtn.textContent = t("editor.freeLimit");
    saveBtn.title = t("editor.freeLimitTitle");
  }
  const titleInput = dialog.querySelector(".title-input");
  const selectedEl = dialog.querySelector(".selected-sources");
  const countEl = dialog.querySelector(".selected-count");
  const hintEl = dialog.querySelector(".editor-hint");
  const searchInput = dialog.querySelector(".search-input");
  const catsEl = dialog.querySelector(".source-cats");
  const listEl = dialog.querySelector(".source-list");

  closeBtn.append(iconEl("close"));
  dialog.querySelector(".search-icon").append(iconEl("search"));
  titleInput.value = existing?.title || "";

  if (!isPro()) {
    const gallery = dialog.querySelector('input[name="editor-view"][value="gallery"]')?.closest(".layout-option");
    if (gallery) gallery.append(el("span", "pro-tag", "Pro"));
  }

  for (const radio of dialog.querySelectorAll('input[name="editor-view"]')) {
    radio.checked = radio.value === view;
    radio.addEventListener("change", () => {
      if (!radio.checked) return;
      if (radio.value === "gallery" && !isPro() && !(isEdit && existing?.view === "gallery")) {
        syncView();
        setHint(t("editor.galleryPro"), "error");
        return;
      }
      view = radio.value;
      viewTouched = true;
    });
  }

  for (const radio of dialog.querySelectorAll('input[name="editor-width"]')) {
    radio.checked = radio.value === width;
    radio.addEventListener("change", () => {
      if (radio.checked) width = radio.value;
    });
  }

  for (const radio of dialog.querySelectorAll('input[name="editor-hours"]')) {
    radio.checked = Number(radio.value) === hours;
    radio.addEventListener("change", () => {
      if (radio.checked) hours = Number(radio.value);
    });
  }

  const filterInput = dialog.querySelector(".filter-input");
  filterInput.value = filter;
  filterInput.addEventListener("input", () => {
    filter = filterInput.value.trim().slice(0, 120);
  });

  const close = () => dialog.close();
  closeBtn.addEventListener("click", close);
  cancelBtn.addEventListener("click", close);
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) close();
  });
  dialog.addEventListener("close", () => {
    clearTimeout(debounce);
    searchSeq += 1;
    if (activeDialog === dialog) activeDialog = null;
    dialog.remove();
  });

  function setHint(message, tone = "") {
    hintEl.textContent = message;
    if (tone) hintEl.dataset.tone = tone;
    else delete hintEl.dataset.tone;
  }

  const exportBtn = dialog.querySelector(".export-config");
  const importBtn = dialog.querySelector(".import-config");
  const importFile = dialog.querySelector(".import-file");
  const allowAllBtn = dialog.querySelector(".allow-all");

  allowAllBtn.addEventListener("click", async () => {
    const granted = await grantAllFeeds();
    if (granted) setHint(t("editor.allowAllDone"), "ok");
    else setHint(t("source.needAccess"), "error");
  });

  exportBtn.addEventListener("click", () => {
    const payload = JSON.stringify({ app: "folio", version: 1, config }, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "folio-config.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setHint(t("editor.exported"));
  });

  const exportOpmlBtn = dialog.querySelector(".export-opml");
  const importOpmlBtn = dialog.querySelector(".import-opml");
  const opmlFile = dialog.querySelector(".opml-file");

  exportOpmlBtn.addEventListener("click", () => {
    const body = config.columns
      .map((column) => {
        const feeds = column.sources
          .map(
            (source) =>
              `      <outline type="rss" text="${opmlEscape(source.title)}" title="${opmlEscape(source.title)}" xmlUrl="${opmlEscape(source.url)}"${source.site ? ` htmlUrl="${opmlEscape(source.site)}"` : ""}/>`
          )
          .join("\n");
        return `    <outline text="${opmlEscape(column.title)}" title="${opmlEscape(column.title)}">\n${feeds}\n    </outline>`;
      })
      .join("\n");
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<opml version="2.0">\n  <head>\n    <title>Folio</title>\n  </head>\n  <body>\n${body}\n  </body>\n</opml>\n`;
    downloadText(xml, "text/xml", "folio-subscriptions.opml");
    setHint(t("editor.opmlExported"));
  });

  importOpmlBtn.addEventListener("click", () => opmlFile.click());
  opmlFile.addEventListener("change", async () => {
    const file = opmlFile.files?.[0];
    if (!file) return;
    opmlFile.value = "";
    if (file.size > 1024 * 1024) {
      setHint(t("editor.tooLarge"), "error");
      return;
    }
    try {
      const doc = new DOMParser().parseFromString(await file.text(), "application/xml");
      if (doc.querySelector("parsererror")) throw new Error("bad xml");
      const seen = new Set();
      const groups = new Map();
      const order = [];
      for (const feed of doc.querySelectorAll("outline")) {
        if (!feed.getAttribute("xmlUrl")) continue;
        const source = opmlSource(feed);
        if (!source || seen.has(source.url)) continue;
        seen.add(source.url);
        let top = feed;
        while (top.parentElement && top.parentElement.tagName.toLowerCase() !== "body") top = top.parentElement;
        const key = top === feed ? "" : (top.getAttribute("title") || top.getAttribute("text") || "").trim();
        if (!groups.has(key)) {
          groups.set(key, []);
          order.push(key);
        }
        groups.get(key).push(source);
      }
      if (!seen.size) {
        setHint(t("editor.opmlEmpty"), "error");
        return;
      }
      const columns = order.map((key) => ({
        title: key || t("editor.opmlLoose"),
        sources: groups.get(key),
      }));
      if (!isPro() && config.columns.length + columns.length > FREE_COLUMNS) {
        setHint(t("pro.reasonColumns", { n: FREE_COLUMNS }), "error");
        return;
      }
      if (!confirm(t("editor.confirmOpml", { n: seen.size }))) return;
      const next = normalizeConfig({ ...config, columns: [...config.columns, ...columns] });
      next.updatedAt = Date.now();
      config = next;
      await saveConfig();
      renderBoard({ animate: true });
      for (const column of config.columns.slice(-columns.length)) refreshColumn(column, { force: true });
      setHint(t("editor.opmlDone", { n: seen.size }), "ok");
      dialog.close();
    } catch (error) {
      setHint(t("editor.opmlFail"), "error");
    }
  });

  importBtn.addEventListener("click", () => importFile.click());
  importFile.addEventListener("change", async () => {
    const file = importFile.files?.[0];
    if (!file) return;
    importFile.value = "";
    if (file.size > 128 * 1024) {
      setHint(t("editor.tooLarge"), "error");
      return;
    }
    try {
      const raw = JSON.parse(await file.text());
      const next = normalizeConfig(raw.config || raw);
      if (!next) throw new Error("invalid config");
      const limitMessage = configLimitMessage(next);
      if (limitMessage) {
        setHint(limitMessage, "error");
        return;
      }
      if (!confirm(t("editor.confirmImport"))) return;
      checkToken += 1;
      checkingAll = false;
      next.updatedAt = Date.now();
      config = next;
      weatherCache = null;
      await writeLocal({ [WEATHER_KEY]: null });
      await saveConfig();
      applyTheme();
      applyAppearance();
      renderBoard({ animate: true });
      renderWeather();
      if (config.weather) refreshWeather();
      for (const column of config.columns) refreshColumn(column, { force: true });
      dialog.close();
    } catch (error) {
      setHint(t("editor.unparsable"), "error");
    }
  });

  function isSelected(url) {
    return selected.some((source) => source.url === url);
  }

  function toggleSource(source) {
    if (isSelected(source.url)) {
      selected = selected.filter((item) => item.url !== source.url);
    } else {
      selected.push({ ...source });
    }
    renderSelected();
    updateTiles();
  }

  function updateTiles() {
    for (const tile of listEl.querySelectorAll(".source-tile[data-url]")) {
      const chosen = isSelected(tile.dataset.url);
      tile.classList.toggle("is-selected", chosen);
      const action = tile.querySelector(".tile-action");
      if (action) action.replaceChildren(iconEl(chosen ? "check" : "plus"));
    }
  }

  function syncView() {
    for (const radio of dialog.querySelectorAll('input[name="editor-view"]')) {
      radio.checked = radio.value === view;
    }
  }

  function renderSelected() {
    if (!isEdit && !viewTouched) {
      const wantGallery = selected.length > 0 && selected.every((source) => source.gallery);
      const next = wantGallery ? "gallery" : "list";
      if (view !== next) {
        view = next;
        syncView();
      }
    }
    countEl.textContent = String(selected.length);
    selectedEl.replaceChildren();
    if (!selected.length) {
      selectedEl.append(el("div", "selected-empty", t("source.pickOne")));
      return;
    }
    for (const source of selected) {
      const chip = el("div", "selected-chip");
      chip.append(sourceIcon(source, "small"));
      chip.append(el("span", "chip-name", source.title));
      const removeBtn = el("button", "chip-remove");
      removeBtn.type = "button";
      removeBtn.setAttribute("aria-label", `${t("source.remove")} ${source.title}`);
      removeBtn.append(iconEl("close"));
      removeBtn.addEventListener("click", () => {
        selected = selected.filter((item) => item.url !== source.url);
        renderSelected();
        updateTiles();
      });
      chip.append(removeBtn);
      selectedEl.append(chip);
    }
  }

  function renderCats() {
    catsEl.replaceChildren();
    const tabs = ["all", ...CATEGORIES.filter((name) => SOURCES.some((source) => source.category === name))];
    for (const name of tabs) {
      const tab = el("button", "cat-tab", name === "all" ? t("source.all") : categoryName(name));
      tab.type = "button";
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-selected", String(name === category));
      tab.classList.toggle("is-active", name === category);
      tab.addEventListener("click", () => {
        category = name;
        searchInput.value = "";
        searchSeq += 1;
        setHint("");
        renderCats();
        renderCatalog();
      });
      catsEl.append(tab);
    }
  }

  function sourceTile(source, options = {}) {
    const tile = el("button", "source-tile");
    tile.type = "button";
    tile.dataset.url = source.url;
    tile.classList.toggle("is-selected", isSelected(source.url));
    tile.append(sourceIcon(source, "big"));

    const text = el("span", "tile-text");
    text.append(el("span", "tile-title", source.title));
    const label = source.category === "custom" ? t("source.custom") : source.category === "search" ? t("source.search") : categoryName(source.category);
    const meta = options.meta || [label, hostOf(source.site || source.url)].filter(Boolean).join(" · ");
    if (meta) text.append(el("span", "tile-meta", meta));
    tile.append(text);
    tile.append(iconEl("plus", "tile-action"));

    tile.addEventListener("click", () => {
      if (options.result) addResult(options.result);
      else toggleSource(source);
    });
    return tile;
  }

  function renderCatalog() {
    listEl.replaceChildren();
    const pool = SOURCES.filter((source) => category === "all" || source.category === category);
    for (const source of pool) listEl.append(sourceTile(source));
  }

  function addResult(result) {
    if (isSelected(result.url)) {
      setHint(t("source.alreadyAdded"));
      return;
    }
    selected.push({
      id: uid(),
      title: result.title || hostOf(result.url),
      url: result.url,
      site: result.site || "",
      icon: result.icon || "",
      category: result.category || "search",
      gallery: false,
    });
    renderSelected();
    updateTiles();
    setHint(t("source.added", { title: result.title || hostOf(result.url) }));
  }

  function renderStatus(message, busy = false) {
    listEl.replaceChildren();
    const status = el("div", "source-status");
    if (busy) status.append(el("span", "spinner"));
    status.append(el("span", "", message));
    listEl.append(status);
  }

  function renderUrlCandidate(raw) {
    const url = normalizeFeedUrl(raw);
    if (!url) {
      renderStatus(t("source.invalidRss"));
      return;
    }
    listEl.replaceChildren();
    const tile = el("button", "source-tile url-candidate");
    tile.type = "button";
    tile.append(iconEl("link", "url-icon"));
    const text = el("span", "tile-text");
    text.append(el("span", "tile-title", t("source.addRss")));
    text.append(el("span", "tile-meta", url.replace(/^https?:\/\//, "")));
    tile.append(text);
    tile.append(iconEl("plus", "tile-action"));
    tile.addEventListener("click", () => addUrl(url));
    listEl.append(tile);
    listEl.append(el("p", "source-hint", t("source.onlyPublic")));
  }

  async function addUrl(url) {
    if (isSelected(url)) {
      setHint(t("source.alreadyAdded"));
      return;
    }
    if (!(await requestFeedAccess([url]))) {
      setHint(t("source.needAccess"), "error");
      return;
    }
    searchSeq += 1;
    renderStatus(t("source.reading", { host: hostOf(url) || t("source.feedFallback") }), true);
    try {
      const data = await fetchFeed(url, { title: hostOf(url), url });
      const source = {
        id: uid(),
        title: data.title || hostOf(url) || t("source.customSource"),
        url,
        site: data.site || new URL(url).origin,
        icon: data.icon || "",
        category: "custom",
        gallery: false,
      };
      cache[url] = { ...data, at: Date.now() };
      await saveCache(url, cache[url]);
      selected.push(source);
      renderSelected();
      searchInput.value = "";
      renderCats();
      renderCatalog();
      setHint(t("source.added", { title: source.title }));
      updateTiles();
    } catch (error) {
      setHint(`${friendlyError(error)}. ${t("source.invalidRss")}`, "error");
      renderUrlCandidate(url);
    }
  }

  async function runSearch(query) {
    const seq = ++searchSeq;
    if (isProbablyUrl(query)) {
      renderUrlCandidate(query);
      return;
    }
    if (query.length < 2) {
      renderCatalog();
      return;
    }
    renderStatus(t("source.searching"), true);
    try {
      const results = await searchFeeds(query);
      if (seq !== searchSeq || !dialog.isConnected) return;
      if (!results.length) {
        renderStatus(t("source.noneFound"));
        return;
      }
      listEl.replaceChildren();
      for (const result of results) {
        const meta = [formatCount(result.subscribers), result.description].filter(Boolean).join(" · ");
        listEl.append(sourceTile(result, { result, meta }));
      }
      updateTiles();
    } catch {
      if (seq !== searchSeq || !dialog.isConnected) return;
      renderStatus(t("source.searchUnavailable"));
    }
  }

  searchInput.addEventListener("input", () => {
    clearTimeout(debounce);
    const query = searchInput.value.trim();
    searchSeq += 1;
    setHint("");
    if (!query) {
      renderCatalog();
      return;
    }
    debounce = setTimeout(() => runSearch(query), 360);
  });

  titleInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      save();
    }
  });

  saveBtn.addEventListener("click", save);

  async function save() {
    if (saving) return;
    if (!selected.length) {
      setHint(t("source.selectAtLeastOne"), "error");
      return;
    }
    if (!isPro() && view === "gallery" && !(isEdit && existing?.view === "gallery")) {
      setHint(t("editor.galleryPro"), "error");
      return;
    }
    if (!isEdit && !isPro() && config.columns.length >= FREE_COLUMNS) {
      setHint(t("pro.reasonColumns", { n: FREE_COLUMNS }), "error");
      return;
    }
    const granted = await requestFeedAccess(selected.map((item) => item.url));
    if (!granted) {
      setHint(t("source.needAccess"), "error");
      return;
    }
    saving = true;
    saveBtn.disabled = true;
    saveBtn.textContent = t("editor.saving");
    const title = titleInput.value.trim() || autoTitle(selected);
    const payload = { title, view, width, hours, filter, sources: selected.map((source) => ({ ...source })) };

    if (isEdit) Object.assign(existing, payload);
    else config.columns.push({ id: uid(), ...payload });

    await saveConfig();
    dialog.close();
    renderBoard();
    const column = isEdit ? existing : config.columns[config.columns.length - 1];
    refreshColumn(column, { force: false });
  }

  renderCats();
  renderSelected();
  renderCatalog();
  requestAnimationFrame(() => titleInput.focus());
}

function downloadText(text, type, name) {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const opmlEscape = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

function opmlSource(node) {
  const url = normalizeFeedUrl(node.getAttribute("xmlUrl"));
  if (!url) return null;
  const title = (node.getAttribute("title") || node.getAttribute("text") || hostOf(url) || t("source.fallback")).trim();
  return {
    id: uid(),
    title,
    url,
    site: node.getAttribute("htmlUrl") || "",
    icon: "",
    category: "custom",
    gallery: false,
  };
}

function autoTitle(sources) {
  if (sources.length === 1) return sources[0].title;
  const categories = [...new Set(sources.map((source) => source.category))].filter(
    (name) => name !== "search" && name !== "custom"
  );
  if (categories.length === 1) return categoryName(categories[0]);
  return t("source.featured");
}

function formatCount(count) {
  if (!count) return "";
  if (LOCALE === "zh" && count >= 10_000) {
    return t("source.subscribersShort", { count: (count / 10_000).toFixed(1).replace(".0", "") });
  }
  if (count >= 1_000_000) return t("source.subscribersShort", { count: (count / 1_000_000).toFixed(1).replace(".0", "") + "M" });
  if (count >= 10_000) return t("source.subscribersShort", { count: Math.round(count / 1_000) + "k" });
  return t("source.subscribers", { count: count.toLocaleString(LOCALE === "zh" ? "zh-CN" : "en-US") });
}

boot();
