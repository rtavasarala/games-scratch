"use strict";
const districts = [
  { name: "Mint Harbor", sky: "#094858", dusk: "#49baa6", light: "#85ffdc" },
  { name: "Ember Works", sky: "#412541", dusk: "#e56843", light: "#ffba66" },
  { name: "Lunar Strip", sky: "#221956", dusk: "#9544aa", light: "#ff91d9" },
];

// Height is measured from the floor; travel retracts the divider into it.
const jobs = [
  { name: "The Pickup", quota: 1, height: 170, dock: .49 },
  { name: "Night Shift", reverse: true, quota: 4, height: 130, dock: .54, shuttle: 1.6 },
  { name: "Red Tape", quota: 3, height: 204, dock: .46, scan: 4 },
  { name: "Freight Line", reverse: true, quota: 5, height: 160, dock: .5, shuttle: 2, belt: 900 },
  { name: "Bullion Run", quota: 2, height: 110, dock: .51, gold: true },
  { name: "Dead Switch", quota: 4, height: 138, dock: .53, jammer: true },
  { name: "Piston Alley", reverse: true, quota: 3, height: 226, dock: .48, travel: 156, gold: true },
  { name: "Hot Cargo", quota: 5, height: 150, dock: .47, scan: 3, belt: 1300, limit: 9 },
  { name: "Double Cross", reverse: true, quota: 4, height: 205, dock: .51, jammer: true, shuttle: 2.6, limit: 8 },
  { name: "Smelter", quota: 4, height: 180, dock: .52, gold: true, belt: 800, travel: 90, limit: 10 },
  { name: "Moon Patrol", reverse: true, quota: 5, height: 164, dock: .49, scan: 2.8, shuttle: 3, limit: 7 },
  { name: "Afterburn", reverse: true, quota: 4, height: 145, dock: .46, scan: 3.5, gold: true, limit: 9 },
  { name: "Skybridge", quota: 5, height: 206, dock: .51, belt: 1500, shuttle: 3, jammer: true, limit: 6 },
  { name: "Eclipse", reverse: true, quota: 5, height: 228, dock: .49, gold: true, travel: 142, scan: 3, limit: 8 },
  { name: "The Crown", quota: 5, height: 192, dock: .51, gold: true, travel: 116, jammer: true, shuttle: 2, limit: 8 },
];

const saveKey = "peelJob.route.v1";
function readRecords() {
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem(saveKey));
  } catch {}
  return jobs.map((_, i) => {
    const r = saved?.[i];
    return [1, 2, 3].includes(r?.stars) && Number.isFinite(r.time) && r.time > 0 ? r : null;
  });
}

function record(index, stars, time) {
  const old = records[index];
  if (old && (old.stars > stars || (old.stars === stars && old.time <= time))) return false;
  records[index] = { stars, time };
  try {
    localStorage.setItem(saveKey, JSON.stringify(records));
  } catch {}
  return true;
}

const records = readRecords();
const frontier = () => records.findIndex(r => !r);
const starsText = n => "★".repeat(n) + "☆".repeat(3 - n);
const number = i => String(i + 1).padStart(2, "0");
let level = Math.max(0, frontier());
let job, district, deadline, runTime;

function openRoute() {
  const board = $("board");
  board.replaceChildren();
  $("total").textContent = records.reduce((sum, r) => sum + (r?.stars || 0), 0) + " / 45 ★";
  jobs.forEach((entry, i) => {
    if (!(i % 5)) {
      const title = document.createElement("h3");
      const area = districts[i / 5];
      title.textContent = area.name;
      title.style.color = area.light;
      board.append(title);
    }
    const row = document.createElement("button");
    row.disabled = frontier() !== -1 && i > frontier();
    const r = records[i];
    row.textContent = number(i) + "   " + entry.name;
    const tag = document.createElement("span");
    tag.textContent = row.disabled ? "LOCKED" : r ? r.time.toFixed(2) + "s  " + starsText(r.stars) : "PLAY →";
    row.append(tag);
    row.onclick = () => launch(i);
    if (i === level) row.setAttribute("aria-current", "step");
    board.append(row);
  });
  $("route").showModal();
  board.querySelector("[aria-current]").scrollIntoView({block: "nearest"});
}

function launch(index) {
  level = index;
  $("route").close();
  start();
  resize();
  document.activeElement.blur();
}
