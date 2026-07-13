// Tiny hash router: switches between views without reloading the page,
// so the side image rails keep drifting and never reset.

const views = document.querySelectorAll(".view");
const links = document.querySelectorAll(".nav-links a");
const photo = document.querySelector(".photo");

function route() {
  const hash = location.hash.slice(1) || "home";
  const known = [...views].some((v) => v.id === hash);
  const active = known ? hash : "home"; // unknown hash → home

  views.forEach((v) => v.classList.toggle("active", v.id === active));
  links.forEach((a) =>
    a.classList.toggle("active", a.getAttribute("href") === "#" + active)
  );

  // Photo shows on Home only
  if (photo) photo.style.display = active === "home" ? "" : "none";

  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", route);
route();
