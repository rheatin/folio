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

const CONFIG_KEY = "folio:config";
const CACHE_PREFIX = "folio:cache:";
const MAX_LIST = 34;
const MAX_GALLERY = 24;
const WEATHER_KEY = "folio:weather";
const LICENSE_STORE_KEY = "folio:license";
const CHECK_MIN_AGE = 5 * 60_000;
const FREE_COLUMNS = 3;

const PRO = {
  testMode: true,
  price: "$0.99",
  apiBase: "https://test.dodopayments.com",
  checkoutUrl: "https://test.checkout.dodopayments.com/buy/pdt_0NtILWo3eB4nd5mz3sCXd",
};
const TERMS_URL = "https://github.com/rheatin/folio/blob/main/TERMS.md";

const localStore = globalThis.chrome?.storage?.local;
const syncStore = globalThis.chrome?.storage?.sync;

const ICONS = {
  refresh:
    '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.34 5.66" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M20 5v6h-6" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  sun:
    '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.4" fill="none"/><path d="M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6l1.4 1.4m10 10l1.4 1.4m0-12.8l-1.4 1.4m-10 10L5.6 18.4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
  moon:
    '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M20 14.6A8.5 8.5 0 0 1 9.4 4a8.6 8.6 0 1 0 10.6 10.6Z" stroke="currentColor" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>',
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

let config = { version: 1, theme: "auto", columns: [] };
const cache = {};
const pendingCache = new Map();
const errors = new Map();
const loading = new Set();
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
let license = { key: "", instanceId: "", status: "free", checkedAt: 0 };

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

function normalizeSource(source) {
  if (!source || typeof source !== "object") return null;
  const url = normalizeFeedUrl(source.url);
  if (!url) return null;
  return {
    id: String(source.id || uid()),
    title: String(source.title || hostOf(url) || "来源").trim(),
    url,
    site: String(source.site || ""),
    icon: String(source.icon || ""),
    category: String(source.category || "自定义"),
    gallery: Boolean(source.gallery),
  };
}

function normalizeWeather(raw) {
  if (!raw || typeof raw !== "object") return null;
  const latitude = Number(raw.latitude);
  const longitude = Number(raw.longitude);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  return {
    name: String(raw.name || "当前位置").trim(),
    admin1: String(raw.admin1 || "").trim(),
    country: String(raw.country || "").trim(),
    latitude,
    longitude,
  };
}

function normalizeConfig(raw) {
  if (!raw || typeof raw !== "object") return null;
  const theme = ["auto", "light", "dark"].includes(raw.theme) ? raw.theme : "auto";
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
          title: String(column.title || "").trim() || `栏目 ${index + 1}`,
          view: column.view === "gallery" ? "gallery" : "list",
          sources,
        };
      })
    : [];
  return {
    version: 1,
    theme,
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
    weather: null,
    weatherAuto: true,
    updatedAt: Date.now(),
    columns: DEFAULT_COLUMNS.map((spec) => ({
      id: uid(),
      title: spec.title,
      view: spec.view,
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

  await loadLicense();
  bindChrome();
  applyLicenseUI();
  applyTheme();
  renderClock();
  setInterval(renderClock, 30_000);
  renderBoard({ animate: true });
  renderWeather();
  if (!config.weather && config.weatherAuto !== false) {
    locateWeather();
  } else if (config.weather && !sameWeatherLocation(weatherCache, config.weather)) {
    refreshWeather();
  }
  checkForUpdates();
  if (license.key) validateLicense();
}

function bindChrome() {
  refreshBtn.replaceChildren(iconEl("refresh"), el("span", "refresh-new", "有新内容"));
  refreshBtn.addEventListener("click", refreshAll);
  themeBtn.addEventListener("click", toggleTheme);
  proBtn.replaceChildren(iconEl("pro"));
  proBtn.addEventListener("click", () => openLicenseDialog());
  addTopBtn.replaceChildren(iconEl("plus"));
  addTopBtn.addEventListener("click", () => openEditor());
  weatherBtn.addEventListener("click", openWeatherDialog);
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
    if (event.key === "Escape" && activeMenu) closeMenu();
  });
}

function renderClock() {
  const now = new Date();
  dateEl.textContent = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日`;
  weekdayEl.textContent = `星期${"日一二三四五六"[now.getDay()]}`;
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
  themeBtn.title = theme === "dark" ? "切换到浅色" : "切换到深色";
  themeBtn.setAttribute("aria-label", themeBtn.title);
}

function toggleTheme() {
  config.theme = resolvedTheme() === "dark" ? "light" : "dark";
  applyTheme();
  saveConfig();
}

function renderBoard({ animate = false } = {}) {
  for (const timer of paintTimers.values()) clearTimeout(timer);
  paintTimers.clear();
  closeMenu();
  const columns = visibleColumns();
  const active = new Set(columns.flatMap((column) => column.sources.map((source) => source.url)));
  for (const url of pendingCache.keys()) {
    if (!active.has(url)) pendingCache.delete(url);
  }
  if (!pendingCache.size) hideFresh();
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
  return `${date.getMonth() + 1}月${date.getDate()}日 ${time}`;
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
  updatedEl.textContent = `更新于 ${formatUpdatedTime(latest)}`;
  updatedEl.title = `来源上次成功抓取：${new Date(latest).toLocaleString("zh-CN")}`;
  updatedEl.classList.toggle("is-stale", Date.now() - latest > 6 * 60 * 60 * 1000);
}

function weatherInfo(code, isDay) {
  const c = Number(code);
  if (c === 0) return { icon: isDay ? "sun" : "moon", label: "晴" };
  if (c === 1) return { icon: isDay ? "partly" : "cloud", label: "大致晴朗" };
  if (c === 2) return { icon: isDay ? "partly" : "cloud", label: "多云" };
  if (c === 3) return { icon: "cloud", label: "阴" };
  if (c === 45 || c === 48) return { icon: "fog", label: c === 48 ? "雾凇" : "雾" };
  if ([51, 53, 55, 56, 57].includes(c)) return { icon: "drizzle", label: "毛毛雨" };
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(c)) return { icon: "rain", label: "雨" };
  if ([71, 73, 75, 77, 85, 86].includes(c)) return { icon: "snow", label: "雪" };
  if ([95, 96, 99].includes(c)) return { icon: "thunder", label: "雷暴" };
  return { icon: "cloud", label: "天气" };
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
      weatherBtn.append(el("span", "weather-city", "定位中…"));
      weatherBtn.title = "正在获取当前位置";
      weatherBtn.setAttribute("aria-label", "正在获取当前位置");
      return;
    }
    weatherBtn.append(iconEl("cloud"));
    weatherBtn.append(el("span", "weather-city", "添加天气"));
    weatherBtn.title = "设置天气城市";
    weatherBtn.setAttribute("aria-label", "添加天气，点击设置城市");
    return;
  }

  weatherBtn.classList.remove("is-unset");
  const cached = sameWeatherLocation(weatherCache, location) ? weatherCache : null;
  const info = weatherInfo(cached?.code, cached?.isDay);
  weatherBtn.append(iconEl(weatherLoading && !cached ? "cloud" : info.icon));
  weatherBtn.append(el("span", "weather-city", shortCity(location.name)));
  const statusLabel = cached ? info.label : weatherLoading ? "更新中" : "天气";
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
      details.push(`最高 ${Math.round(cached.high)}° / 最低 ${Math.round(cached.low)}°`);
    }
  }
  weatherBtn.title = `${location.name}${details.length ? ` · ${details.join(" · ")}` : ""}${weatherError ? " · 天气更新失败" : weatherLoading ? " · 正在更新" : ""}`;
  weatherBtn.setAttribute("aria-label", `${weatherBtn.title}；点击修改天气城市`);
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
  if (!Number.isFinite(temperature)) throw new Error("天气数据不可用");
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
      reject(new Error("这个浏览器不支持定位"));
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
      name: data.city || data.locality || data.principalSubdivision || "当前位置",
      admin1: data.principalSubdivision || "",
      country: data.countryName || "",
    };
  } catch {
    return { name: "当前位置", admin1: "", country: "" };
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
      name: place.name || "当前位置",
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
    return "免费版最多保留 1 个画报栏目。请先升级 Pro，或把多余栏目改为列表后再导入。";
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
  proBtn.title = active ? "Folio Pro 已激活" : `升级 Folio Pro — ${PRO.price}`;
  proBtn.setAttribute("aria-label", proBtn.title);
}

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
        (typeof data?.error === "string" ? data.error : `Dodo HTTP ${response.status}`);
      const error = new Error(message);
      error.status = response.status;
      throw error;
    }
    return data;
  } finally {
    clearTimeout(timer);
  }
}

async function validateLicense() {
  if (!license.key) return false;
  const wasPro = isPro();
  try {
    const data = await licenseRequest("/licenses/validate", { license_key: license.key });
    if (data?.valid) {
      license.status = "active";
      license.checkedAt = Date.now();
    } else {
      license.status = "free";
    }
    await persistLicense();
    applyLicenseUI();
    if (wasPro !== isPro()) {
      renderBoard({ animate: true });
      if (isPro()) checkForUpdates();
    }
    return isPro();
  } catch (error) {
    if (error.status >= 400 && error.status < 500) {
      license.status = "free";
      await persistLicense();
      applyLicenseUI();
      if (wasPro) renderBoard({ animate: true });
    }
    return isPro();
  }
}

async function activateLicense(rawKey) {
  const key = String(rawKey || "").trim();
  if (!key) throw new Error("请输入 License key。");
  if (license.key === key && license.status === "active" && (await validateLicense())) {
    return license;
  }
  const wasPro = isPro();
  const data = await licenseRequest("/licenses/activate", {
    license_key: key,
    name: "Folio on Chrome",
  });
  license = {
    key,
    instanceId: String(data.id || ""),
    status: "active",
    checkedAt: Date.now(),
  };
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
      ? `免费版最多显示 ${FREE_COLUMNS} 个栏目。Pro 解锁全部栏目。`
      : reason === "gallery"
        ? "画报版式是 Pro 功能。"
        : "";

  const dialog = document.createElement("dialog");
  dialog.className = "license-dialog";
  dialog.setAttribute("aria-label", "Folio Pro");
  dialog.innerHTML = `
    <div class="license-shell">
      <header class="license-head">
        <div>
          <p class="eyebrow">Folio Pro</p>
          <h2>让阅读再完整一点</h2>
        </div>
        <button class="icon-btn license-close" type="button" aria-label="关闭"></button>
      </header>
      <div class="license-body">
        <div class="license-price">
          <strong>${PRO.price}</strong>
          <span>一次买断 · 后续 Pro 更新免费</span>
        </div>
        ${reasonText ? `<p class="license-reason">${reasonText}</p>` : ""}
        <ul class="license-features">
          <li>无限栏目，不再受 3 栏限制</li>
          <li>画报版式，适合图片型来源</li>
          <li>后续新增的 Pro 功能免费包含</li>
        </ul>
        <button class="btn primary license-buy" type="button">购买 Pro</button>
        ${PRO.testMode ? '<p class="license-test">Test mode：测试支付不会真实扣款</p>' : ""}
        <div class="license-redeem" ${active ? "hidden" : ""}>
          <div class="license-divider"><span>已购买？输入 License key</span></div>
          <label class="field license-field">
            <span class="field-label">License key</span>
            <input class="license-key" type="text" autocomplete="off" spellcheck="false" placeholder="粘贴 Dodo 邮件中的 License key">
          </label>
          <button class="btn primary license-activate" type="button">激活 Pro</button>
        </div>
        <p class="license-status" role="status"></p>
        <p class="license-note">License 由 Dodo Payments 提供；Folio 只保存激活状态，不保存支付信息。购买即表示同意<a class="license-terms" href="${TERMS_URL}" target="_blank" rel="noopener noreferrer">销售条款</a>。</p>
      </div>
    </div>`;

  document.body.append(dialog);
  activeDialog = dialog;
  dialog.showModal();

  const closeBtn = dialog.querySelector(".license-close");
  const buyBtn = dialog.querySelector(".license-buy");
  const redeem = dialog.querySelector(".license-redeem");
  const input = dialog.querySelector(".license-key");
  const activateBtn = dialog.querySelector(".license-activate");
  const status = dialog.querySelector(".license-status");
  const reasonEl = dialog.querySelector(".license-reason");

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
    setStatus("已激活 · Pro 功能已解锁");
    if (reasonEl) reasonEl.hidden = true;
    buyBtn.hidden = true;
    input.disabled = true;
  }

  buyBtn.addEventListener("click", () => {
    window.open(PRO.checkoutUrl, "_blank", "noopener,noreferrer");
  });

  activateBtn.addEventListener("click", async () => {
    if (!input.value.trim()) {
      setStatus("请输入 License key。", "error");
      input.focus();
      return;
    }
    activateBtn.disabled = true;
    activateBtn.textContent = "正在激活…";
    setStatus("正在连接 Dodo Payments…");
    try {
      await activateLicense(input.value);
      setStatus("已激活 · Pro 功能已解锁", "ok");
      if (reasonEl) reasonEl.hidden = true;
      buyBtn.hidden = true;
      redeem.hidden = true;
      applyLicenseUI();
    } catch (error) {
      setStatus(error?.message || "激活失败，请检查 License key。", "error");
    } finally {
      activateBtn.disabled = false;
      activateBtn.textContent = "激活 Pro";
    }
  });

  requestAnimationFrame(() => {
    if (!active) input.focus();
  });
}

function openWeatherDialog() {
  if (activeDialog) return;
  const dialog = document.createElement("dialog");
  dialog.className = "weather-dialog";
  dialog.setAttribute("aria-label", "设置天气城市");
  dialog.innerHTML = `
    <div class="weather-shell">
      <header class="weather-head">
        <div>
          <p class="eyebrow">天气</p>
          <h2>你在哪里？</h2>
        </div>
        <button class="icon-btn weather-close" type="button" aria-label="关闭"></button>
      </header>
      <div class="weather-body">
        <div class="weather-current" hidden></div>
        <div class="weather-search">
          <span class="search-icon"></span>
          <input type="search" placeholder="搜索城市，例如 上海" autocomplete="off" spellcheck="false">
        </div>
        <div class="weather-results"></div>
      </div>
      <footer class="weather-foot">
        <span class="weather-credit">天气数据：Open-Meteo</span>
        <div class="weather-actions">
          <button class="btn quiet weather-locate" type="button">使用当前位置</button>
          <button class="btn quiet weather-remove" type="button" hidden>移除天气</button>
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
      renderStatus("无法获取位置，请检查浏览器定位权限，或手动搜索城市。");
    }
  });

  function renderStatus(message) {
    resultsEl.replaceChildren();
    resultsEl.append(el("div", "weather-status", message));
  }

  async function searchCities(query) {
    const seq = ++searchSeq;
    renderStatus("正在搜索城市…");
    try {
      const data = await fetchJson(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=6&language=zh&format=json`
      );
      if (seq !== searchSeq || !dialog.isConnected) return;
      const results = Array.isArray(data.results) ? data.results : [];
      if (!results.length) {
        renderStatus("没有找到这个城市，换个写法试试。");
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
      if (seq === searchSeq && dialog.isConnected) renderStatus("搜索暂时不可用，请稍后再试。");
    }
  }

  input.addEventListener("input", () => {
    clearTimeout(debounce);
    const query = input.value.trim();
    searchSeq += 1;
    if (!query) {
      renderStatus("输入城市名开始搜索，例如「上海」。");
      return;
    }
    debounce = setTimeout(() => searchCities(query), 320);
  });

  renderStatus("输入城市名开始搜索，例如「上海」。");
  requestAnimationFrame(() => input.focus());
}

function emptyBoard() {
  const wrap = el("div", "empty-board");
  wrap.append(el("p", "eyebrow", "你的阅读，尚未排版"));
  wrap.append(el("h2", "empty-title", "从一栏开始。"));
  wrap.append(
    el("p", "empty-copy", "挑几个喜欢的来源，Folio 会把它们排成一份安静、可读的版面。")
  );
  wrap.append(el("p", "empty-hint", "支持 RSS 与 Atom"));
  const button = el("button", "btn primary", "新建一个栏目");
  button.type = "button";
  button.addEventListener("click", () => openEditor());
  wrap.append(button);
  return wrap;
}

function cardEl(column, index, animate = false) {
  const card = el("article", "card");
  card.dataset.col = column.id;
  card.style.setProperty("--i", String(index));
  if (animate) card.classList.add("is-entering");

  const head = el("header", "card-head");
  const heading = el("div", "card-heading");
  const kicker = el("div", "card-kicker");
  kicker.append(el("span", "card-index", pad(index + 1)));
  kicker.append(el("span", "card-kicker-text", column.view === "gallery" ? "画报" : "阅读"));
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
    dot.title = "正在同步";
    actions.append(dot);
  }

  const menuButton = el("button", "icon-btn card-menu", "");
  menuButton.type = "button";
  menuButton.title = "栏目选项";
  menuButton.setAttribute("aria-label", "栏目选项");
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
  const items = mergedItems(column);

  if (items.length) {
    const pictures = items.filter((item) => item.image);
    if (column.view === "gallery" && pictures.length >= 2) {
      renderGallery(body, items);
    } else {
      renderList(body, items);
    }
    if (failed.length) body.append(errorNote(column, failed));
  } else if (pending) {
    renderSkeleton(body);
  } else if (failed.length) {
    body.append(blankState("来源没有回应", "检查一下网络，或稍后再试。", () => refreshColumn(column, { force: true })));
  } else if (!column.sources.length) {
    body.append(blankState("这一栏还是空的", "为它挑几个来源吧。", () => openEditor(column), "添加来源"));
  } else {
    body.append(blankState("暂时没有内容", "这些来源还没有新的文章。", () => refreshColumn(column, { force: true })));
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
  return items;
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

function blankState(title, copy, action, actionLabel = "重新加载") {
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
  return wrap;
}

function errorNote(column, failed) {
  const note = el("div", "card-note");
  note.append(iconEl("alert"));
  note.append(
    el("span", "card-note-text", failed.length === 1 ? `${failed[0].title} 暂时无法访问` : `${failed.length} 个来源暂时无法访问`)
  );
  const retry = el("button", "note-btn", "重试");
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
  if (diff < 60_000) return "刚刚";
  if (diff < 60 * 60_000) return `${Math.floor(diff / 60_000)} 分钟前`;
  if (diff < 24 * 60 * 60_000) return `${Math.floor(diff / 3_600_000)} 小时前`;
  if (diff < 7 * 24 * 60 * 60_000) return `${Math.floor(diff / 86_400_000)} 天前`;
  const date = new Date(timestamp);
  if (date.getFullYear() === new Date().getFullYear()) return `${date.getMonth() + 1}月${date.getDate()}日`;
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
}

function friendlyError(error) {
  if (error?.name === "AbortError") return "请求超时";
  const message = String(error?.message || error || "加载失败");
  const code = message.match(/HTTP\s+(\d+)/i);
  if (code) return `来源返回 ${code[1]}`;
  if (/Failed to fetch|NetworkError|Load failed|fetch failed/i.test(message)) return "网络连接失败";
  return message;
}

function ensureSource(source, force = false) {
  const cached = cache[source.url];
  if (!force && cached) return Promise.resolve(cached);
  if (inflight.has(source.url)) return inflight.get(source.url);

  loading.add(source.url);
  errors.delete(source.url);
  const task = (async () => {
    try {
      const data = await fetchFeed(source.url, source);
      if (!Array.isArray(data.items) || !data.items.length) throw new Error("这个订阅源里还没有文章");
      const entry = { ...data, at: Date.now() };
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
    const data = await fetchFeed(source.url, source);
    if (!Array.isArray(data.items) || !data.items.length || token !== checkToken) return;
    const current = cache[source.url];
    if (!current || (Number(current.at) || 0) > startedAt) return;
    const entry = { ...data, at: Date.now() };
    if (hasNewItems(current, entry)) pendingCache.set(source.url, entry);
  } catch {
    /* background checks are silent; cached content stays */
  }
}

async function checkForUpdates() {
  const columns = visibleColumns();
  if (!columns.length || checkingAll) return;
  const token = ++checkToken;
  checkingAll = true;
  pendingCache.clear();
  hideFresh();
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
      if (age < CHECK_MIN_AGE || checked.has(source.url)) continue;
      checked.add(source.url);
      jobs.push(checkSource(source, token));
    }
  }

  await Promise.allSettled(jobs);
  if (token !== checkToken) return;
  checkingAll = false;
  renderUpdated();
  if (pendingCache.size) showFresh();
}

function showFresh() {
  refreshBtn.classList.add("has-new");
  refreshBtn.title = "有新内容，点击刷新全部栏目与天气";
  refreshBtn.setAttribute("aria-label", refreshBtn.title);
}

function hideFresh() {
  refreshBtn.classList.remove("has-new");
  refreshBtn.title = "刷新全部栏目与天气";
  refreshBtn.setAttribute("aria-label", refreshBtn.title);
}

async function applyPending() {
  if (!pendingCache.size) return;
  checkToken += 1;
  checkingAll = false;
  const columns = visibleColumns();
  const active = new Set(columns.flatMap((column) => column.sources.map((source) => source.url)));
  const applied = new Set();
  for (const [url, entry] of pendingCache) {
    if (!active.has(url)) continue;
    cache[url] = entry;
    errors.delete(url);
    applied.add(url);
  }
  pendingCache.clear();
  hideFresh();
  if (applied.size) {
    await Promise.allSettled([...applied].map((url) => saveCache(url, cache[url])));
  }
  for (const column of columns) {
    if (column.sources.some((source) => applied.has(source.url))) queuePaint(column);
  }
  renderUpdated();
  if (config.weather) refreshWeather();
}

async function refreshColumn(column, { force = false } = {}) {
  if (force) {
    for (const source of column.sources) pendingCache.delete(source.url);
    if (!pendingCache.size) hideFresh();
  }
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
  if (pendingCache.size) {
    await applyPending();
    return;
  }
  checkToken += 1;
  checkingAll = false;
  hideFresh();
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

  item("刷新这一栏", "refresh", () => {
    closeMenu();
    refreshColumn(column, { force: true });
  });

  item(
    stacked ? "上移一位" : "向左移动",
    stacked ? "chevronUp" : "chevronLeft",
    () => moveColumn(-1),
    "",
    index === 0
  );
  item(
    stacked ? "下移一位" : "向右移动",
    stacked ? "chevronDown" : "chevronRight",
    () => moveColumn(1),
    "",
    index === config.columns.length - 1
  );

  item("编辑栏目", "edit", () => {
    closeMenu();
    openEditor(column);
  });

  let confirming = false;
  const remove = item(
    "删除栏目",
    "trash",
    () => {
      if (!confirming) {
        confirming = true;
        remove.classList.add("is-confirming");
        remove.lastElementChild.textContent = "再次点击确认";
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
  let viewTouched = false;
  let category = "全部";
  let searchSeq = 0;
  let saving = false;
  let debounce = 0;

  const dialog = document.createElement("dialog");
  dialog.className = "editor";
  dialog.setAttribute("aria-label", isEdit ? "编辑栏目" : "新建栏目");
  dialog.innerHTML = `
    <div class="editor-shell">
      <header class="editor-head">
        <div>
          <p class="eyebrow">${isEdit ? "编辑栏目" : "新建栏目"}</p>
          <h2>${isEdit ? "调整这一栏" : "为自己编一栏"}</h2>
        </div>
        <button class="icon-btn editor-close" type="button" aria-label="关闭"></button>
      </header>
      ${atLimit ? `<div class="editor-limit" role="note"><strong>免费版最多显示 3 个栏目。</strong>${hiddenCount ? `当前配置另有 ${hiddenCount} 栏未显示。` : ""}你仍然可以导入或导出配置；新建栏目请点右上角钥匙解锁 Pro。</div>` : ""}
      <div class="editor-body">
        <aside class="editor-settings">
          <label class="field">
            <span class="field-label">栏目名称</span>
            <input class="title-input" type="text" maxlength="28" placeholder="留空自动命名" autocomplete="off">
          </label>
          <fieldset class="field layout-field">
            <legend class="field-label">版式</legend>
            <div class="layout-options">
              <label class="layout-option">
                <input type="radio" name="editor-view" value="list">
                <span class="layout-preview preview-list" aria-hidden="true"><i></i><i></i><i></i></span>
                <span class="layout-name">列表</span>
              </label>
              <label class="layout-option">
                <input type="radio" name="editor-view" value="gallery">
                <span class="layout-preview preview-gallery" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
                <span class="layout-name">画报</span>
              </label>
            </div>
          </fieldset>
          <div class="selected-head">
            <span class="field-label">已选来源</span>
            <span class="selected-count">0</span>
          </div>
          <div class="selected-sources"></div>
          <p class="editor-note">打开新标签页会保留上次缓存；发现新内容时右上角刷新按钮会提示，由你决定何时刷新。内容只缓存在本地。</p>
          <div class="editor-data">
            <button class="data-link export-config" type="button">导出配置</button>
            <button class="data-link import-config" type="button">导入配置</button>
            <input class="import-file" type="file" accept="application/json,.json" hidden>
          </div>
        </aside>
        <section class="source-panel">
          <div class="source-search">
            <span class="search-icon"></span>
            <input class="search-input" type="search" placeholder="搜索来源，或粘贴 RSS 链接" autocomplete="off" spellcheck="false">
          </div>
          <div class="source-cats" role="tablist" aria-label="来源分类"></div>
          <div class="source-list"></div>
        </section>
      </div>
      <footer class="editor-foot">
        <p class="editor-hint" role="status"></p>
        <div class="editor-actions">
          <button class="btn quiet cancel" type="button">取消</button>
          <button class="btn primary save" type="button">${isEdit ? "保存栏目" : "创建栏目"}</button>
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
    saveBtn.textContent = "免费版最多 3 栏";
    saveBtn.title = "免费版最多 3 个栏目；升级 Pro 后可新建";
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
        setHint("画报版式是 Pro 功能。点右上角钥匙解锁。", "error");
        return;
      }
      view = radio.value;
      viewTouched = true;
    });
  }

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

  exportBtn.addEventListener("click", () => {
    const payload = JSON.stringify({ app: "folio", version: 1, config }, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "folio-config.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setHint("已导出当前配置。");
  });

  importBtn.addEventListener("click", () => importFile.click());
  importFile.addEventListener("change", async () => {
    const file = importFile.files?.[0];
    if (!file) return;
    importFile.value = "";
    if (file.size > 128 * 1024) {
      setHint("配置文件过大。", "error");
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
      if (!confirm("导入会替换所有栏目和设置，继续？")) return;
      checkToken += 1;
      checkingAll = false;
      pendingCache.clear();
      hideFresh();
      next.updatedAt = Date.now();
      config = next;
      weatherCache = null;
      await writeLocal({ [WEATHER_KEY]: null });
      await saveConfig();
      applyTheme();
      renderBoard({ animate: true });
      renderWeather();
      if (config.weather) refreshWeather();
      for (const column of config.columns) refreshColumn(column, { force: true });
      dialog.close();
    } catch (error) {
      setHint("配置文件无法解析。", "error");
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
      selectedEl.append(el("div", "selected-empty", "挑选来源，或粘贴一个 RSS 地址。"));
      return;
    }
    for (const source of selected) {
      const chip = el("div", "selected-chip");
      chip.append(sourceIcon(source, "small"));
      chip.append(el("span", "chip-name", source.title));
      const removeBtn = el("button", "chip-remove");
      removeBtn.type = "button";
      removeBtn.setAttribute("aria-label", `移除 ${source.title}`);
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
    const tabs = ["全部", ...CATEGORIES.filter((name) => SOURCES.some((source) => source.category === name))];
    for (const name of tabs) {
      const tab = el("button", "cat-tab", name);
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
    const meta = options.meta || [source.category, hostOf(source.site || source.url)].filter(Boolean).join(" · ");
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
    const pool = SOURCES.filter((source) => category === "全部" || source.category === category);
    for (const source of pool) listEl.append(sourceTile(source));
  }

  function addResult(result) {
    if (isSelected(result.url)) {
      setHint("这个来源已经在栏目里了。");
      return;
    }
    selected.push({
      id: uid(),
      title: result.title || hostOf(result.url),
      url: result.url,
      site: result.site || "",
      icon: result.icon || "",
      category: result.category || "搜索",
      gallery: false,
    });
    renderSelected();
    updateTiles();
    setHint(`已添加「${result.title || hostOf(result.url)}」`);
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
      renderStatus("这看起来不是一个有效的 RSS 地址。");
      return;
    }
    listEl.replaceChildren();
    const tile = el("button", "source-tile url-candidate");
    tile.type = "button";
    tile.append(iconEl("link", "url-icon"));
    const text = el("span", "tile-text");
    text.append(el("span", "tile-title", "添加这个 RSS 来源"));
    text.append(el("span", "tile-meta", url.replace(/^https?:\/\//, "")));
    tile.append(text);
    tile.append(iconEl("plus", "tile-action"));
    tile.addEventListener("click", () => addUrl(url));
    listEl.append(tile);
    listEl.append(el("p", "source-hint", "仅支持公开可读的 RSS / Atom 地址。"));
  }

  async function addUrl(url) {
    if (isSelected(url)) {
      setHint("这个来源已经在栏目里了。");
      return;
    }
    searchSeq += 1;
    renderStatus(`正在读取 ${hostOf(url) || "订阅源"}…`, true);
    try {
      const data = await fetchFeed(url, { title: hostOf(url), url });
      const source = {
        id: uid(),
        title: data.title || hostOf(url) || "自定义来源",
        url,
        site: data.site || new URL(url).origin,
        icon: data.icon || "",
        category: "自定义",
        gallery: false,
      };
      cache[url] = { ...data, at: Date.now() };
      await saveCache(url, cache[url]);
      selected.push(source);
      renderSelected();
      searchInput.value = "";
      renderCats();
      renderCatalog();
      setHint(`已添加「${source.title}」`);
      updateTiles();
    } catch (error) {
      setHint(`${friendlyError(error)}。请确认这是有效的 RSS / Atom 地址。`, "error");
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
    renderStatus("正在搜索来源…", true);
    try {
      const results = await searchFeeds(query);
      if (seq !== searchSeq || !dialog.isConnected) return;
      if (!results.length) {
        renderStatus("没有找到合适的来源。可以直接粘贴 RSS 链接。");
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
      renderStatus("搜索暂时不可用。可以直接粘贴 RSS 链接。");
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
      setHint("请至少选择一个来源。", "error");
      return;
    }
    if (!isPro() && view === "gallery" && !(isEdit && existing?.view === "gallery")) {
      setHint("画报版式是 Pro 功能。点右上角钥匙解锁。", "error");
      return;
    }
    if (!isEdit && !isPro() && config.columns.length >= FREE_COLUMNS) {
      setHint(`免费版最多 ${FREE_COLUMNS} 个栏目。点右上角钥匙解锁 Pro。`, "error");
      return;
    }
    saving = true;
    saveBtn.disabled = true;
    saveBtn.textContent = "正在保存…";
    const title = titleInput.value.trim() || autoTitle(selected);
    const payload = { title, view, sources: selected.map((source) => ({ ...source })) };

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

function autoTitle(sources) {
  if (sources.length === 1) return sources[0].title;
  const categories = [...new Set(sources.map((source) => source.category))].filter(
    (name) => name !== "搜索" && name !== "自定义"
  );
  if (categories.length === 1) return categories[0];
  return "精选";
}

function formatCount(count) {
  if (!count) return "";
  if (count >= 10_000) return `${(count / 10_000).toFixed(1).replace(".0", "")} 万订阅`;
  return `${count.toLocaleString("zh-CN")} 订阅`;
}

boot();
