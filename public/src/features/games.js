export const games = [
  { slug: "noodleball", title: "Noodleball", hint: "Drag under a bun. Release to serve.", color: "#ffbd37" },
  { slug: "peel-job", title: "Peel Job", hint: "Drag MAGNET from the safe to the van.", color: "#56e5bb" },
  { slug: "crankyard", title: "Crankyard", hint: "Rub a gold key sideways. Release to spin.", color: "#ff84b3" },
];

export function gameForUrl({ search }) {
  const slug = new URLSearchParams(search).get("game");
  return games.find(game => game.slug === slug) ?? games[0];
}
