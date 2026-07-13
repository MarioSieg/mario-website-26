// Auto-load the side image rails from two folders:
//   /media/left   → left rail
//   /media/right  → right rail
// Drop images into the folder for the side you want; no HTML edits needed.
// The set is repeated enough times to always fill the viewport, so the
// scroll loops seamlessly and works no matter how tall the images are.

const leftModules = import.meta.glob(
  "/media/left/*.{jpg,jpeg,png,webp,avif,gif,JPG,JPEG,PNG,WEBP,AVIF,GIF}",
  { eager: true, import: "default" }
);
const rightModules = import.meta.glob(
  "/media/right/*.{jpg,jpeg,png,webp,avif,gif,JPG,JPEG,PNG,WEBP,AVIF,GIF}",
  { eager: true, import: "default" }
);

const toUrls = (mods) =>
  Object.keys(mods)
    .sort()
    .map((k) => mods[k]);

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

function buildRail(railSelector, imgs, dir, speed) {
  const rail = document.querySelector(railSelector);
  if (!rail) return;
  const track = rail.querySelector(".rail-track");
  if (!track) return;

  if (!imgs.length) {
    rail.style.display = "none"; // empty folder → hide this rail
    return;
  }

  const setHTML = imgs.map((src) => `<img src="${src}" alt="" />`).join("");

  let copies = 2;
  let unit = 0; // height of one image-set, measured once loaded

  const render = (n) => {
    copies = n;
    track.innerHTML = setHTML.repeat(n);
  };
  render(2);

  // Measure one set, then repeat enough times that a full set can scroll
  // past the viewport with room to wrap invisibly. Only ever grows copies.
  function fit() {
    const u = track.scrollHeight / copies;
    if (!u) return;
    unit = u;
    const want = Math.max(2, Math.floor(rail.clientHeight / unit) + 2);
    if (want > copies) {
      render(want);
      unit = track.scrollHeight / copies;
    }
  }

  // Re-fit whenever image sizes settle or the window resizes.
  if (typeof ResizeObserver !== "undefined") {
    new ResizeObserver(fit).observe(track);
  }
  track.querySelectorAll("img").forEach((img) => {
    if (!img.complete) img.addEventListener("load", fit, { once: true });
  });
  window.addEventListener("resize", fit);
  fit();

  const wrappable = () =>
    unit > 0 && track.scrollHeight - rail.clientHeight >= unit;

  // `pos` is our own float cursor while auto-drifting (null = manual/paused,
  // so native scrolling stays untouched and re-syncs on resume).
  let pos = null;
  let paused = false;
  let idle;

  rail.addEventListener("pointerenter", () => (paused = true));
  rail.addEventListener("pointerleave", () => (paused = false));
  const nudge = () => {
    paused = true;
    clearTimeout(idle);
    idle = setTimeout(() => (paused = false), 2500); // resume after 2.5s idle
  };
  rail.addEventListener("wheel", nudge, { passive: true });
  rail.addEventListener("touchstart", nudge, { passive: true });
  rail.addEventListener("touchmove", nudge, { passive: true });

  // Seamless wrap for MANUAL scrolling (auto-drive wraps itself below).
  rail.addEventListener(
    "scroll",
    () => {
      if (pos !== null || !wrappable()) return;
      const max = track.scrollHeight - rail.clientHeight;
      if (rail.scrollTop >= max - 1) rail.scrollTop -= unit;
      else if (rail.scrollTop <= 1) rail.scrollTop += unit;
    },
    { passive: true }
  );

  function tick() {
    if (!paused && !reduceMotion && wrappable()) {
      if (pos === null) pos = rail.scrollTop || 1; // re-sync from current spot
      pos += dir * speed;
      const max = track.scrollHeight - rail.clientHeight;
      // wrapping by exactly one set is invisible (identical pixels)
      if (pos > max - 0.5) pos -= unit;
      if (pos < 0.5) pos += unit;
      rail.scrollTop = pos;
    } else {
      pos = null; // hand back to native scroll
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

buildRail(".rail-left", toUrls(leftModules), 1, 0.12); // drifts down, slower
buildRail(".rail-right", toUrls(rightModules), -1, 0.22); // drifts up
