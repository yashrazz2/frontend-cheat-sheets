import { mountIcon, playOnce } from "./icons.js";
import {
  debounce,
  el,
  fetchJSON,
  initStaticIcons,
  initThemeToggle,
} from "./utils.js";

const listEl = document.querySelector("#module-list");
const searchInput = document.querySelector("#global-search");
const searchBtn = document.querySelector("#search-clear");
const resultsSection = document.querySelector("#search-results");
const resultsList = document.querySelector("#results-list");
const resultsCount = document.querySelector("#results-count");
const themeBtn = document.querySelector("#theme-toggle");

initThemeToggle(themeBtn);
initStaticIcons();

let searchAnim = null;
if (searchBtn) {
  const slot = searchBtn.querySelector(".icon-slot");
  searchAnim = mountIcon(slot, "search-to-x");
  searchBtn.addEventListener("click", () => {
    if (!searchInput || !searchInput.value) return;
    searchInput.value = "";
    searchInput.focus();
    renderSearchResults("");
    syncSearchIcon("");
  });
}

function syncSearchIcon(val) {
  if (!searchAnim) return;
  searchAnim.setDirection(val.trim().length > 0 ? 1 : -1);
  searchAnim.play();
}

let allCardsIndex = [];

function renderModules(modules) {
  if (!listEl) return;
  listEl.replaceChildren();

  for (const mod of modules) {
    const row = el("a", "module-row");
    row.href = `./viewer.html?module=${encodeURIComponent(mod.id)}`;

    const left = el("div", "module-left");
    const badge = el("img", "tech-badge");
    badge.src = mod.logo || `./assets/logos/${mod.id}.svg`;
    badge.alt = "";
    badge.width = 38;
    badge.height = 38;

    const info = el("div", "module-info");
    info.append(el("h2", "", mod.title), el("p", "", mod.summary));

    left.append(badge, info);
    const pages = el("span", "module-pages", `${mod.pageCount} pages →`);

    row.append(left, pages);
    listEl.append(row);
  }
}

function buildSearchIndex(modulePayloads) {
  const entries = [];
  for (const mod of modulePayloads) {
    if (!mod || !Array.isArray(mod.pages)) continue;
    for (const page of mod.pages) {
      for (const col of page.columns || []) {
        for (const card of col) {
          const textParts = [card.title, card.tag, card.explanation];
          for (const block of card.blocks || []) {
            if (block.content) textParts.push(block.content);
            if (block.rows) {
              for (const row of block.rows) textParts.push(row.join(" "));
            }
          }
          entries.push({
            moduleId: mod.id,
            moduleTitle: mod.title,
            pageNumber: page.pageNumber,
            title: card.title,
            tag: card.tag,
            explanation: card.explanation,
            haystack: textParts.join(" ").toLowerCase(),
          });
        }
      }
    }
  }
  return entries;
}

function renderSearchResults(query) {
  if (!resultsSection || !resultsList || !resultsCount) return;
  const q = query.trim().toLowerCase();
  if (q.length < 2) {
    resultsSection.hidden = true;
    resultsList.replaceChildren();
    return;
  }

  const matches = allCardsIndex
    .filter((item) => item.haystack.includes(q))
    .slice(0, 24);
  resultsSection.hidden = false;
  resultsCount.textContent = `${matches.length} matching topic${matches.length === 1 ? "" : "s"}`;
  resultsList.replaceChildren();

  if (matches.length === 0) {
    resultsList.append(
      el(
        "div",
        "status-box",
        `No results for "${query}". Try "flexbox", "useEffect", or "AbortController".`,
      ),
    );
    return;
  }

  for (const item of matches) {
    const link = el("a", "result-item");
    link.href = `./viewer.html?module=${encodeURIComponent(item.moduleId)}#page-${item.pageNumber}`;
    link.append(
      el(
        "span",
        "result-badge",
        `${item.moduleId.toUpperCase()} · Page ${item.pageNumber}${item.tag ? ` · ${item.tag}` : ""}`,
      ),
      el("h3", "result-title", item.title),
      el("p", "result-desc", item.explanation),
    );
    resultsList.append(link);
  }
}

async function init() {
  if (!listEl) return;
  try {
    const indexData = await fetchJSON("./data/modules.json");
    const modules = indexData.modules || [];
    renderModules(modules);

    const settled = await Promise.allSettled(
      modules.map((m) => fetchJSON(m.dataFile)),
    );
    const loaded = settled
      .filter((r) => r.status === "fulfilled")
      .map((r) => r.value);
    allCardsIndex = buildSearchIndex(loaded);
  } catch (err) {
    const box = el("div", "status-box");
    const msg =
      window.location.protocol === "file:"
        ? "Run a local server (npx serve . or VS Code Live Server) to load the modules."
        : err.message;
    box.append(el("span", "", `Could not load modules. ${msg} `));

    const retryBtn = el("button", "btn");
    retryBtn.type = "button";
    const iconSlot = el("span", "icon-slot");
    const anim = mountIcon(iconSlot, "refresh");
    retryBtn.append(iconSlot, el("span", "", "Retry"));
    retryBtn.addEventListener("click", () => {
      playOnce(anim);
      init();
    });
    box.append(retryBtn);
    listEl.replaceChildren(box);
  }
}

if (searchInput) {
  searchInput.addEventListener(
    "input",
    debounce((e) => {
      syncSearchIcon(e.target.value);
      renderSearchResults(e.target.value);
    }, 240),
  );
}

init();
