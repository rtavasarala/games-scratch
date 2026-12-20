const districts = [
  { name: "Lantern Lane", rule: "Bank off a glowing rail for an upward kick.", sky: ["#28152e", "#672442", "#c34b31"], accent: "#ffba59" },
  { name: "Jade Harbor", rule: "The ferry pennant shows which way the wind bends your shot.", sky: ["#131833", "#145366", "#399286"], accent: "#71edcd" },
  { name: "Moon Palace", rule: "The moon gate boosts rising buns. Aim lower for a softer lob.", sky: ["#16112c", "#482663", "#ae4880"], accent: "#ffc0ee" },
];

// Each ticket introduces one rule before it is combined with earlier ones.
const tour = [
  { name: "First Steam", quota: 3, tip: "Aim straight up into either bowl", goal: 330 },
  { name: "Chili Alley", quota: 4, tip: "Ring the chili bell for a hot multiball", goal: 600 },
  { name: "Take Two", quota: 4, pairs: 2, tip: "Stretch wide to catch both buns", goal: 550 },
  { name: "Rolling Feast", quota: 5, slide: 1.7, tip: "Aim ahead of the sliding bowls", goal: 740 },
  { name: "Salt Breeze", quota: 5, wind: 290, tip: "Tilt against the wind on the way up", goal: 750 },
  { name: "Ferry Lights", wind: 180, quota: 6, slide: 2.1, pairs: 2, tip: "Split on the peg for twin deliveries", goal: 940 },
  { name: "Last Call", wind: 150, quota: 5, lids: 2.1, tip: "Serve the open bowl before the bar drains", goal: 780 },
  { name: "Typhoon Pier", quota: 6, wind: 510, slide: 2.4, tip: "Watch the gusts and lead your shot", goal: 1000 },
  { name: "Twin Moons", quota: 6, pairs: 1, wind: 340, tip: "Land two bowls in one shot for a double", goal: 1100 },
  { name: "Silk Curtains", quota: 6, slide: 2.6, lids: 1.8, tip: "A closed lid bounces your bun back", goal: 980 },
  { name: "Sky Banquet", quota: 7, wind: 490, lids: 1.7, tip: "Use focus to line up the open bowl", goal: 1200 },
  { name: "Midnight Crown", quota: 8, pairs: 2, slide: 2.5, wind: 420, lids: 2, tip: "Master the wind, lids and twin orders", goal: 1500 },
].map((ticket, index) => ({ ...ticket, index, district: Math.floor(index / 4) }));

function dailyOrder(date = new Date()) {
  const day = Math.floor(date.getTime() / 86400000);
  return {
    index: "daily", day, name: "Midnight Special", district: day % 3,
    quota: 7, goal: 1150, slide: 1.6 + (day % 7) / 5,
    wind: (1 + day % 5) * 95, lids: day % 2 ? 2 : 0, pairs: 2 + day % 3,
    tip: "Today's fixed order • beat your best",
  };
}

function bowlPosition(ticket, side, time) {
  return (side ? 0.74 : 0.26) + 0.109 * Math.sin(time * (ticket.slide || 0));
}

function lidOpen(ticket, side, time) {
  return !ticket.lids || Math.floor(time / ticket.lids) % 2 === side;
}

const saveKey = "noodleball.tour.v1";
function readBook() {
  try {
    const data = JSON.parse(localStorage.getItem(saveKey));
    if (data && typeof data === "object" && !Array.isArray(data)) return data;
  } catch {}
  return {};
}

function record(book, ticket) {
  const row = book[ticket.index];
  if (!row || row.day !== ticket.day || !Number.isSafeInteger(row.score) ||
      row.score < 0 || ![1, 2, 3].includes(row.stars)) return { stars: 0, score: 0 };
  return row;
}

function unlocked(book) {
  const first = tour.findIndex(ticket => !record(book, ticket).stars);
  return first < 0 ? tour.length - 1 : first;
}

function stamp(book, ticket, served, tears, score) {
  if (served < ticket.quota || tears >= 3) return 0;
  const stars = 1 + Number(!tears) + Number(score >= ticket.goal);
  // Another tab may have finished stops since this one opened.
  const latest = readBook();
  for (const stop of [...tour, dailyOrder()]) {
    const saved = record(latest, stop);
    if (!saved.stars) continue;
    const local = record(book, stop);
    book[stop.index] = {
      day: stop.day, score: Math.max(local.score, saved.score), stars: Math.max(local.stars, saved.stars),
    };
  }
  if (ticket.index === "daily" && book.daily?.day > ticket.day) return stars;
  const old = record(book, ticket);
  book[ticket.index] = {
    day: ticket.day, score: Math.max(old.score, score), stars: Math.max(old.stars, stars),
  };
  try { localStorage.setItem(saveKey, JSON.stringify(book)); } catch {}
  return stars;
}
