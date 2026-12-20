import { games, gameForUrl } from "./features/games.js";

const current = gameForUrl(location);
const button = document.querySelector("#games");
const menu = document.querySelector("#games-menu");
const card = document.querySelector("#card");
const player = document.createElement("iframe");

document.title = current.title + " • Pocket Arcades";
document.body.style.setProperty("--accent", current.color);
document.querySelector("#number").textContent = "№ 0" + (games.indexOf(current) + 1);

// Keep each game's canvas sizing, input handlers and audio in its own document.
player.title = current.title;
player.src = new URL("../games/" + current.slug + "/index.html", import.meta.url);
player.addEventListener("load", () => {
  if (!menu.open) player.focus();
});
document.querySelector("main").append(player);

for (const game of games) {
  const link = card.content.firstElementChild.cloneNode(true);
  link.href = "/?game=" + game.slug;
  link.querySelector("img").src = "/assets/" + game.slug + ".webp";
  link.querySelector("strong").textContent = game.title;
  link.querySelector("small").textContent = game.hint;
  if (game === current) {
    link.setAttribute("aria-current", "page");
    link.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      menu.close();
    });
  }
  menu.querySelector("nav").append(link);
}

button.addEventListener("click", () => {
  player.inert = true;
  menu.showModal();
  button.setAttribute("aria-expanded", "true");
});
menu.addEventListener("click", event => {
  if (event.target === menu || event.target.closest("#close")) menu.close();
});
menu.addEventListener("close", () => {
  button.setAttribute("aria-expanded", "false");
  player.inert = false;
  player.focus();
});

// Back can restore the entire page, including the open dialog and paused frame.
window.addEventListener("pageshow", event => {
  if (event.persisted && menu.open) menu.close();
});
