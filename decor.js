"use strict";
// Decoração de fundo: desenhos em ponto cruz (cross-stitch) e ramos florais de traço.
(function () {
  const PIX = {
    heart: ["..###.....###..", ".#####...#####.", "#######.#######", "###############", "###############", "###############", ".#############.", "..###########..", "...#########...", "....#######....", ".....#####.....", "......###......", ".......#......."],
    star: [".......#.......", ".......#.......", "......###......", "......###......", "###############", ".#############.", "..###########..", "...#########...", "....#######....", "....#######....", "...####.####...", "...###...###...", "..###.....###..", "..##.......##..", ".#...........#."],
    bunny: [".....##..##.....", "....#..##..#....", "....#..##..#....", "....#..##..#....", ".....#....#.....", ".....######.....", "....########....", "....##.##.##....", "....########....", ".....######.....", "....########....", "...##########...", "..############..", "..############..", "..############..", "...##########...", "....##....##...."],
    bow: ["..###.......###..", ".#####.....#####.", "#######...#######", ".#####.###.#####.", "..####.###.####..", ".#####.###.#####.", "#######...#######", ".#####.....#####.", "..###.......###..", "......##.##......", ".....##...##.....", "....##.....##...."],
    butterfly: ["..###.......###..", ".#####.....#####.", "#######.#.#######", "########.########", "########.########", ".#######.#######.", "..######.######..", "..#####...#####..", ".#######.#######.", ".#####.....#####.", "..###.......###.."],
    note: ["...######", "...######", "...#...##", "...#....#", "...#.....", "...#.....", ".###.....", "####.....", "####.....", ".##......"],
  };
  function stitch(name) {
    const rows = PIX[name], w = Math.max(...rows.map((r) => r.length)); let d = "";
    rows.forEach((r, y) => [...r].forEach((c, x) => { if (c === "#") d += `M${x + 0.12} ${y + 0.12}l.76 .76M${x + 0.88} ${y + 0.12}l-.76 .76`; }));
    return `<svg viewBox="0 0 ${w} ${rows.length}" fill="none" stroke="currentColor" stroke-width=".26" stroke-linecap="round"><path d="${d}"/></svg>`;
  }
  // ramo floral desenhado à mão (traço fino, estilo nanquim)
  function flower(cx, cy, r, rot) {
    let s = `<g transform="rotate(${rot} ${cx} ${cy})">`;
    for (let i = 0; i < 5; i++) s += `<ellipse cx="${cx}" cy="${cy - r * 0.95}" rx="${r * 0.62}" ry="${r * 0.95}" transform="rotate(${i * 72} ${cx} ${cy})"/>`;
    s += `<circle cx="${cx}" cy="${cy}" r="${r * 0.28}" fill="currentColor" fill-opacity=".35"/>`;
    for (let i = 0; i < 6; i++) { const a = (i * 60 * Math.PI) / 180; s += `<circle cx="${cx + Math.cos(a) * r * 0.5}" cy="${cy + Math.sin(a) * r * 0.5}" r="${r * 0.05}" fill="currentColor"/>`; }
    return s + "</g>";
  }
  function flourish() {
    return `<svg viewBox="0 0 240 240" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round">
      <path d="M12 232C40 190 62 176 92 148S150 96 196 40"/><path d="M16 228C44 190 68 178 98 152S152 102 198 46" stroke-width=".6"/>
      <path d="M92 148c-34 6-44 44-18 54 22 8 36-14 22-28-10-8-22 0-18 10"/>
      <path d="M130 112c28-26 70-8 66 22-3 22-30 26-38 10-6-12 6-22 16-16"/>
      <path d="M60 176c-10-26 8-52 36-48"/><path d="M168 70c12-34-6-58-34-54-20 3-26 24-12 32 12 6 22-4 16-12"/>
      <path d="M196 40c14-8 24-4 30 4M196 40c-2-14 4-24 14-28" />
      ${flower(78, 112, 20, -20)}${flower(150, 66, 16, 25)}${flower(212, 24, 9, 0)}${flower(44, 206, 10, 40)}
      <circle cx="30" cy="150" r="2"/><circle cx="118" cy="188" r="2.4"/><circle cx="170" cy="150" r="2"/><circle cx="222" cy="80" r="2.2"/><circle cx="104" cy="60" r="1.8"/><circle cx="20" cy="100" r="1.6"/>
    </svg>`;
  }
  const items = [
    ["flourish", "top:-14px;right:-48px;width:290px;transform:rotate(2deg);opacity:.2"],
    ["flourish", "bottom:60px;left:-70px;width:320px;transform:rotate(180deg) scaleX(-1);opacity:.17"],
    ["bow", "top:9%;left:3%;width:96px;transform:rotate(-8deg);opacity:.2"],
    ["bunny", "top:42%;right:3%;width:88px;transform:rotate(6deg);opacity:.2"],
    ["heart", "top:30%;left:2%;width:64px;transform:rotate(-12deg);opacity:.2"],
    ["butterfly", "bottom:20%;right:5%;width:104px;transform:rotate(10deg);opacity:.19"],
    ["star", "bottom:11%;left:7%;width:46px;opacity:.2"],
    ["note", "top:62%;left:4%;width:36px;transform:rotate(-6deg);opacity:.18"],
    ["star", "top:22%;right:9%;width:30px;opacity:.18"],
  ];
  const box = document.createElement("div"); box.className = "decor"; box.setAttribute("aria-hidden", "true");
  box.innerHTML = items.map(([n, st]) => `<div class="deco" style="${st}">${n === "flourish" ? flourish() : stitch(n)}</div>`).join("");
  document.body.prepend(box);
})();
