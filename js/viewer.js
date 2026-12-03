import { mountIcon, playOnce } from "./icons.js";
import {
  debounce,
  el,
  fetchJSON,
  initStaticIcons,
  initThemeToggle,
} from "./utils.js";

const rootEl = document.querySelector("#sheets-root");
const moduleSelect = document.querySelector("#module-select");
const filterInput = document.querySelector("#module-filter");
const filterClear = document.querySelector("#filter-clear");
const printBtn = document.querySelector("#print-btn");
const themeBtn = document.querySelector("#theme-toggle");

initThemeToggle(themeBtn);
initStaticIcons();

const ALLOWED_MODULES = new Set([
  "html5",
  "css3",
  "tailwind",
  "javascript",
  "typescript",
  "react",
  "nextjs",
]);

const params = new URLSearchParams(window.location.search);
const requested = params.get("module") || "html5";
const activeModule = ALLOWED_MODULES.has(requested) ? requested : "html5";

if (moduleSelect) {
  moduleSelect.value = activeModule;
  moduleSelect.addEventListener("change", (e) => {
    window.location.href = `./viewer.html?module=${encodeURIComponent(e.target.value)}`;
  });
}

let filterAnim = null;
if (filterClear) {
  const slot = filterClear.querySelector(".icon-slot");
  filterAnim = mountIcon(slot, "search-to-x");
  filterClear.addEventListener("click", () => {
    if (!filterInput || !filterInput.value) return;
    filterInput.value = "";
    filterInput.focus();
    applyFilter("");
    if (filterAnim) {
      filterAnim.setDirection(-1);
      filterAnim.play();
    }
  });
}

function appendHighlightedCode(preEl, code) {
  const tokenRegex =
    /(\/\*[\s\S]*?\*\/|\/\/.*$|<!--[\s\S]*?-->)|("[^"\n]*"|'[^'\n]*'|`[^`\n]*`)|(<\/?[a-zA-Z0-9-]+|\b(?:const|let|type|interface|extends|implements|async|await|function|return|import|export|from|if|else|try|catch|finally|throw|new)\b)|(\b[a-zA-Z-]+(?==))/gm;

  let lastIndex = 0;
  for (const match of code.matchAll(tokenRegex)) {
    if (match.index > lastIndex) {
      preEl.append(document.createTextNode(code.slice(lastIndex, match.index)));
    }
    const [full, comment, str, kwOrTag, attr] = match;
    const cls = comment ? "c" : str ? "s" : kwOrTag ? "t" : attr ? "a" : "";
    preEl.append(cls ? el("span", cls, full) : document.createTextNode(full));
    lastIndex = match.index + full.length;
  }
  if (lastIndex < code.length) {
    preEl.append(document.createTextNode(code.slice(lastIndex)));
  }
}

function renderCodeBlock(block) {
  const wrap = el("div", "code-wrap");
  const pre = el("pre", "code");
  appendHighlightedCode(pre, block.content);

  const copyBtn = el("button", "copy-btn no-print");
  copyBtn.type = "button";
  copyBtn.setAttribute("aria-label", "Copy code snippet");
  copyBtn.setAttribute("title", "Copy code");

  const slot = el("span", "icon-slot");
  let copyAnim = mountIcon(slot, "copy");
  copyBtn.append(slot);

  copyBtn.addEventListener("mouseenter", () => playOnce(copyAnim));
  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(block.content);
      copyAnim = mountIcon(slot, "check", { autoplay: true });
      copyBtn.setAttribute("aria-label", "Copied");
      setTimeout(() => {
        copyAnim = mountIcon(slot, "copy");
        copyBtn.setAttribute("aria-label", "Copy code snippet");
      }, 1500);
    } catch {
      copyBtn.setAttribute("title", "Clipboard unavailable");
    }
  });

  wrap.append(pre, copyBtn);
  return wrap;
}

function renderBlock(block) {
  if (block.type === "code") return renderCodeBlock(block);

  if (block.type === "table") {
    const table = el("table", "ref");
    if (block.headers && block.headers.length > 0) {
      const thead = el("thead");
      const tr = el("tr");
      for (const h of block.headers) tr.append(el("th", "", h));
      thead.append(tr);
      table.append(thead);
    }
    const tbody = el("tbody");
    for (const row of block.rows || []) {
      const tr = el("tr");
      for (const cell of row) tr.append(el("td", "", cell));
      tbody.append(tr);
    }
    table.append(tbody);
    return table;
  }

  if (block.type === "note") return el("div", "note", block.content);
  if (block.type === "text") return el("p", "card-text", block.content);

  if (block.type === "diagram" && block.html) {
    const wrap = el("div");
    wrap.innerHTML = block.html;
    return wrap.firstElementChild || wrap;
  }

  return null;
}

function renderCard(cardData) {
  const card = el("article", "card");
  const searchChunks = [cardData.title, cardData.tag, cardData.explanation];

  const hd = el("div", "card-hd");
  hd.append(el("span", "", cardData.title));
  if (cardData.tag) hd.append(el("span", "tag", cardData.tag));

  const bd = el("div", "card-bd");
  if (cardData.explanation)
    bd.append(el("p", "card-desc", cardData.explanation));

  for (const block of cardData.blocks || []) {
    const node = renderBlock(block);
    if (node) bd.append(node);
    if (block.content) searchChunks.push(block.content);
    if (block.rows) {
      for (const r of block.rows) searchChunks.push(r.join(" "));
    }
  }

  card.dataset.searchText = searchChunks.join(" ").toLowerCase();
  card.append(hd, bd);
  return card;
}

function renderModule(mod) {
  if (!rootEl) return;
  document.title = `${mod.title} — ${mod.author}`;
  rootEl.replaceChildren();

  for (const page of mod.pages || []) {
    const sheet = el("section", "sheet");
    sheet.id = `page-${page.pageNumber}`;

    const header = el("header", "sheet-header");
    const left = el("div");
    left.append(
      el("div", "sheet-title", page.title),
      el("div", "sheet-subtitle", mod.subtitle),
    );

    const meta = el("div", "sheet-meta");
    const authorLine = el("div");
    authorLine.append(
      el("strong", "", "Ritu Raj"),
      document.createTextNode(" (Yash · @yashrazz.dev)"),
    );
    meta.append(
      authorLine,
      el(
        "div",
        "",
        `Module ${mod.moduleNumber} · Page ${page.pageNumber} / ${mod.pageCount}`,
      ),
    );
    header.append(left, meta);

    const colsWrap = el("div", "cols-3");
    for (const colCards of page.columns || []) {
      const col = el("div", "col");
      for (const cardData of colCards) col.append(renderCard(cardData));
      colsWrap.append(col);
    }

    const footer = el("footer", "sheet-footer");
    footer.append(
      el("span", "", `${mod.title} · ${mod.author}`),
      el("span", "", page.footerTopic),
    );

    sheet.append(header, colsWrap, footer);
    rootEl.append(sheet);
  }

  if (window.location.hash) {
    const target = document.querySelector(window.location.hash);
    if (target) target.scrollIntoView({ behavior: "smooth" });
  }
}

function applyFilter(query) {
  const q = query.trim().toLowerCase();
  for (const card of document.querySelectorAll(".card")) {
    const match = !q || (card.dataset.searchText || "").includes(q);
    card.classList.toggle("is-hidden", !match);
  }
}

async function init() {
  if (!rootEl) return;
  try {
    const data = await fetchJSON(`./data/${activeModule}.json`);
    renderModule(data);
  } catch (err) {
    const box = el("div", "status-box");
    const msg =
      window.location.protocol === "file:"
        ? "Run a local server (npx serve . or VS Code Live Server) to load the modules."
        : err.message;
    box.append(el("span", "", `Could not load ${activeModule}.json. ${msg} `));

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
    rootEl.replaceChildren(box);
  }
}

if (filterInput) {
  filterInput.addEventListener(
    "input",
    debounce((e) => {
      if (filterAnim) {
        filterAnim.setDirection(e.target.value.trim() ? 1 : -1);
        filterAnim.play();
      }
      applyFilter(e.target.value);
    }, 200),
  );
}

if (printBtn) {
  printBtn.addEventListener("click", () => window.print());
}

init();
