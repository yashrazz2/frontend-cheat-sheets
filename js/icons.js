const REDUCED_MOTION = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;

export function mountIcon(container, name, options = {}) {
  if (!container) return null;
  container.replaceChildren();
  container.dataset.icon = name;

  if (!window.lottie || typeof window.lottie.loadAnimation !== "function") {
    container.textContent =
      name === "moon" ? "Dark" : name === "sun" ? "Light" : "";
    return null;
  }

  return window.lottie.loadAnimation({
    container,
    renderer: "svg",
    loop: Boolean(options.loop) && !REDUCED_MOTION,
    autoplay: Boolean(options.autoplay) && !REDUCED_MOTION,
    path: `./assets/icons/${encodeURIComponent(name)}.json`,
  });
}

export function playOnce(anim) {
  if (!anim || REDUCED_MOTION) return;
  anim.goToAndPlay(0, true);
}
