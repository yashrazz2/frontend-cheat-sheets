import { mountIcon, playOnce } from "./icons.js";

export async function fetchJSON(url, timeoutMs = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} while loading ${url}`);
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export function debounce(fn, waitMs = 260) {
  let timerId = null;
  return (...args) => {
    clearTimeout(timerId);
    timerId = setTimeout(() => fn(...args), waitMs);
  };
}

export function readStorage(key, fallback = "") {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

export function writeStorage(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Ignore storage errors in strict privacy modes
  }
}

export function initThemeToggle(buttonEl) {
  const saved = readStorage("fcs-theme", "light");
  document.documentElement.setAttribute("data-theme", saved);
  if (!buttonEl) return;

  const slot = buttonEl.querySelector(".icon-slot") || buttonEl;
  let currentAnim = null;

  const syncIcon = (theme, animate = false) => {
    const iconName = theme === "dark" ? "sun" : "moon";
    const label =
      theme === "dark" ? "Switch to light mode" : "Switch to dark mode";
    buttonEl.setAttribute("aria-label", label);
    buttonEl.setAttribute("title", label);
    buttonEl.setAttribute("aria-pressed", String(theme === "dark"));
    currentAnim = mountIcon(slot, iconName, { autoplay: animate });
  };

  syncIcon(saved, false);

  buttonEl.addEventListener("mouseenter", () => playOnce(currentAnim));
  buttonEl.addEventListener("click", () => {
    const current =
      document.documentElement.getAttribute("data-theme") || "light";
    const next = current === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    writeStorage("fcs-theme", next);
    syncIcon(next, true);
  });
}

export function initStaticIcons() {
  for (const slot of document.querySelectorAll("[data-lottie]")) {
    const name = slot.getAttribute("data-lottie");
    if (!name) continue;
    const anim = mountIcon(slot, name);
    const trigger = slot.closest("a, button") || slot;
    trigger.addEventListener("mouseenter", () => playOnce(anim));
  }
}

export function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
