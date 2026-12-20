// Layered cut-paper skyline behind the playable lane.
function skyline(time) {
  const { district } = ticket;
  const { accent } = districts[district];
  const horizon = floor - 138;
  const moonX = W * (district === 1 ? 0.28 : 0.72);
  const moonY = district === 2 ? moonGate().y : horizon - 138;
  glow(moonX, moonY, 184, accent + "48");
  oval(moonX, moonY, 89, 89, accent + "70");
  oval(moonX, moonY, 96, 96, null, accent + "54", 2);
  for (let i = 0; i < 7; i++) {
    const x = (i * 159 + time * 5) % (W + 210) - 105;
    local(x, moonY - 86 + (i * 43) % 190, () => {
      path("M-85 0 Q-75 -7 -43 -8 Q-17 -28 6 -15 Q28 -20 37 -7 Q72 -7 92 0Z", "#ffb98224");
      path("M-45 6 H34", null, "#ffe4aa30", 2);
    });
  }
  for (let i = 0; i < W / 145 + 1; i++) {
    local(i * 145, horizon - (i * 73) % 90, () => {
      path("M-161 92 L-44 -59 L-28 -51 L2 -91 L44 -50 L69 -56 L150 94Z", "#1b163253");
      path("M-28 -51 L2 -91 L44 -50 L18 -58 L10 -50 L0 -65Z", "#ffebe12a");
    });
  }
  if (district === 1) {
    box(0, horizon, W, 180, 0, "#14344e");
    for (let i = 0; i < 60; i++)
      box((i * 89 + Math.sin(time + i) * 21) % W, horizon + i * 2.4, i % 4 * 14 + 6, 3, 2, "#71edcd49");
    local(W * 0.38 + Math.cos(time * 0.22) * W * 0.17, horizon + 34 + Math.sin(time) * 4, () => {
      path("M-94 -8 Q0 9 94 -8 L65 15 H-63Z", "#13172d");
      path("M0 0 V-184", null, "#13172d", 6);
      local(0, -183, () => {
        c.scale(wind(runTime) / ticket.wind, 1);
        path("M0 0 L90 10 L0 19 Z", mint, ink, 2);
      });
      for (let i = 0; i < 5; i++)
        local(0, -143 + i * 26, () => {
          c.scale(0.54 + i * 0.12, 1);
          path("M-68 0 Q-28 10 37 -9 L54 13 Q8 33 -78 20Z", "#9b4549", "#2b2135", 2);
        });
    });
  } else {
    for (const edge of [0.15, 0.83]) {
      const count = district === 2 ? 5 : 2;
      local(W * edge, horizon + 47, () => {
        const shade = district === 2 ? "#251637" : "#401a30";
        for (let i = 0; i < count; i++) {
          local(0, -46 * i, () => {
            c.scale(1 - i * 0.14, 1);
            box(-52, -42, 104, 72, 0, shade);
            for (let j = -2; j <= 2; j++)
              box(j * 17 - 5, -30, 10, 22, 2, accent + (j % 2 ? "35" : "80"));
            path("M-88 -52 Q-65 -40 -23 -71 H23 Q57 -42 88 -52 L71 -36 H-71Z", shade);
            path("M-88 -52 Q-65 -40 -23 -71 H23 Q57 -42 88 -52", null, accent + "78", 3);
          });
        }
        path("M0 " + (-46 * count) + " v-75", null, shade, 5);
      });
    }
  }
  if (district === 0) {
    for (let i = 0; i < W / 66; i++) {
      local(i * 66, floor - 60 - (i * 71) % 86, () => {
        box(0, 0, 65, 210, 0, "#36182acc");
        path("M-9 3 Q5 2 15 -16 H49 Q62 2 75 3 L67 8 H0 Z", "#37172a");
        for (let j = 0; j < 4; j++)
          box(8 + j * 13, 16, 8, 23, 1, (j + i) % 3 ? "#ff8f4840" : "#ffb44d15");
      });
    }
  }
}

function kitchenArt(gpu = false) {
  if (ticket.slide) {
    for (const side of [0.26, 0.74])
      box((side - 0.12) * W, 262, W * 0.24, 5, 3, "#ffdb9777");
  }
  if (ticket.lids) bowls.forEach((b, i) => {
    if (lidOpen(ticket, i, runTime)) {
      const fraction = 1 - (runTime % ticket.lids) / ticket.lids;
      box(b.x - 47, 164, 94, 11, 5, ink);
      box(b.x - 45, 166, 90 * fraction, 7, 4, fraction < 0.25 ? red : mint);
    } else local(b.x, b.y, () => {
      c.scale((W * 0.112 + 14) / 84, 1);
      if (!gpu) {
        box(-14, -41, 28, 22, 8, gold, ink, 4);
        path("M-84 0 Q-78 -33 0 -33 Q78 -33 84 0Z", "#745068", ink, 5);
        box(-88, -9, 176, 15, 7, "#a97870", ink, 4);
      }
      oval(0, 3, 19, 19, red, ink, 3);
      path("M-7 -4 L7 10 M7 -4 L-7 10", null, cream, 5);
    });
  });
  if (ticket.wind) {
    const strength = wind(runTime) / ticket.wind;
    local(W / 2, 352, () => {
      box(-70, -15, 140, 30, 15, ink);
      label("WIND", -35, 1, 15, mint);
      c.translate(29, 0);
      if (strength < 0) c.scale(-1, 1);
      for (let i = 0; i < 3; i++)
        local(i * 15 - 18, 0, () => path("M0 -7 L7 0 L0 7", null, i < Math.abs(strength) * 3 ? mint : "#574153", 4));
    });
  }
  if (coin && !gpu) local(coinX(), 382, () => {
    glow(0, 0, 50, "#ffdd5755");
    if (!reduced.matches) c.scale(0.65 + 0.35 * Math.cos(clock * 4), 1);
    oval(0, 0, 18, 18, "#e38a2d", ink, 4);
    oval(0, -2, 15, 15, gold, cream, 2);
    box(-6, -8, 12, 12, 2, ink, "#df812d", 3);
  });
}

// The receipt rail is above both the aiming guide and all scoring effects.
function orderRail() {
  const pitch = Math.min(40, (W - 242) / ticket.quota);
  const start = W / 2 - (ticket.quota - 1) * pitch / 2;
  const accent = districts[ticket.district].accent;
  box(0, 83, W, 56, 0, "#361b30");
  box(10, 86, W - 20, 4, 2, "#b86a49");
  label(number(ticket) + " / " + (ticket.index === "daily" ? "SPECIAL" : "TOUR"), 65, 104, 14, accent);
  label(ticket.name, 65, 124, ticket.name.length > 12 ? 12 : 15);
  label("TEARS", W - 65, 104, 14, accent);
  for (let i = 0; i < 3; i++) {
    local(W - 88 + i * 23, 123, () => {
      oval(0, 0, 8, 8, i < tears ? red : ink, cream, 2);
      if (i < tears) path("M-3 -3 L3 3 M-3 3 L3 -3", null, ink, 2);
    });
  }
  for (let i = 0; i < ticket.quota; i++) {
    const current = i === served;
    local(start + i * pitch, 89, () => {
      c.scale(pitch / 38, 1);
      if (current) glow(0, 21, 44, "#ffc54e75");
      const h = current ? 52 : 42;
      box(-16, 3, 32, h, 3, current ? gold : i < served ? cream : "#986252", ink, 2);
      box(-5, -5, 10, 12, 2, "#c87545", ink, 2);
      if (i < served) {
        local(0, 25, () => {
          if (!reduced.matches && i === served - 1) {
            const size = 1 + Math.max(0, 1 - (clock - stampedAt) * 6) * 0.45;
            c.scale(size, size);
          }
          oval(0, 0, 12, 12, null, "#b2312d", 3);
          path("M-6 0 L-1 5 L7 -5", null, "#b2312d", 4);
        });
      } else {
        label(String(i + 1), 0, 24, 20, current ? ink : cream);
        if (current) path("M-7 38 L0 45 L7 38Z", ink);
      }
    });
  }
}

function chiliPreview() {
  const spread = reduced.matches ? 1 : clamp((clock % 3) * 2.4 - 0.35, 0, 1);
  for (const sign of [-1, 1]) {
    local(peg.x + sign * 56 * spread, 268 + 12 * spread, () => {
      c.scale(spread, spread);
      path("M-15 2 Q-15 -7 -4 -11 Q0 -18 5 -11 Q17 -7 15 3 Q13 13 0 13 Q-14 13 -15 2Z", cream, ink, 3);
      for (const x of [-5, 5]) oval(x, 2, 2, 3, ink);
      path("M-2 6 Q0 9 2 6", null, ink, 1.5);
    });
  }
  box(peg.x - 82, 306, 164, 27, 13, ink);
  label("CHILI  +1 BUN", peg.x, 320, 17, gold);
}

function landmark(gpu = false) {
  if (ticket.district === 0) {
    for (const x of [16, W - 16]) {
      box(x - 6, 310, 12, 120, 6, gold, ink, 2);
      for (let i = 0; i < 4; i++)
        local(x, 330 + i * 26, () => path("M-4 3 L0 -4 L4 3", null, ink, 2));
    }
  }
  if (ticket.district === 2) {
    const { x, y, radius } = moonGate();
    if (!gpu) oval(x, y, radius, radius, "#ffd89829", "#ffd898b3", 4);
    local(x, y, () => {
      path("M-10 5 L0 -6 L10 5 M-10 -6 L0 -17 L10 -6", null, cream, 4);
      label("LIFT", 0, 21, 14, cream, 4);
    });
  }
}

function spectators() {
  const cheer = clamp(1 - (clock - stampedAt) * 1.6, 0, 1);
  for (const side of [-1, 1]) {
    for (let i = 0; i < (W > 680 ? 3 : 1); i++) {
      const y = floor - 35 - (reduced.matches ? 0 : 24 * Math.sin(cheer * Math.PI));
      local(W / 2 + side * (W / 2 - 41 - i * 52), y, () => {
        const color = cheer ? gold : districts[ticket.district].accent;
        path("M-21 -5 L-22 -29 L-6 -17 L8 -17 L21 -29 L21 0Z", color, ink, 4);
        oval(0, 0, 23, 20, color, ink, 4);
        for (const x of [-9, 9]) local(x, 0, () => {
          if (cheer) path("M-4 0 Q0 -7 4 0", null, ink, 3);
          else oval(0, -1, 2, 3, ink);
        });
        if (cheer) oval(0, 7, 4, 5, red, ink, 2);
        else path("M-6 6 Q-3 10 0 6 Q3 10 6 6", null, ink, 2);
        box(-25, 15, 50, 22, 9, "#b83939", ink, 4);
        if (cheer) label("!", 0, -40, 23, gold, 5);
      });
    }
  }
}
