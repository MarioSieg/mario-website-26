// Tiny hash router: switches between views without reloading the page,
// so the side image rails keep drifting and never reset.

const views = document.querySelectorAll(".view");
const links = document.querySelectorAll(".nav-links a");
const photo = document.querySelector(".photo");
// Masthead identity (name + tagline) shows on Home only, like the photo.
const masthead = [
  document.querySelector("main > h1"),
  document.querySelector(".subtitle"),
];

function route() {
  const hash = location.hash.slice(1) || "home";
  const known = [...views].some((v) => v.id === hash);
  const active = known ? hash : "home"; // unknown hash → home

  views.forEach((v) => v.classList.toggle("active", v.id === active));
  links.forEach((a) =>
    a.classList.toggle("active", a.getAttribute("href") === "#" + active)
  );

  // Photo + masthead identity show on Home only
  const homeOnly = active === "home" ? "" : "none";
  if (photo) photo.style.display = homeOnly;
  masthead.forEach((el) => {
    if (el) el.style.display = homeOnly;
  });

  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", route);
route();
