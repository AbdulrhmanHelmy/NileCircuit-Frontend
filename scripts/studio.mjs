import sharp from "sharp";
import catalog from "../data/demo/products.json" with { type: "json" };
function model(group, color, angle, i) {
  const rect = (x, y, w, h, r, fill) =>
    '<rect x="' +
    x +
    '" y="' +
    y +
    '" width="' +
    w +
    '" height="' +
    h +
    '" rx="' +
    r +
    '" fill="' +
    fill +
    '"/>';
  const circle = (x, y, r, fill) =>
    '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '"/>';
  const metal = "url(#metal)",
    dark = "url(#dark)",
    screen = "url(#glass)";
  const shell = (x, y, w, h, r) =>
    rect(x + 9, y + 5, w, h, r, "#233240") + rect(x, y, w, h, r, metal);
  const lens = (x, y) =>
    circle(x, y, 22, "#8898a6") +
    circle(x, y, 19, "#101423") +
    circle(x, y, 12, "#203552") +
    circle(x - 4, y - 4, 5, "#8dbbc4");
  const display = (x, y, w, h, r) =>
    rect(x, y, w, h, r, screen) +
    '<path d="M' +
    x +
    " " +
    (y + h * 0.7) +
    " q" +
    w * 0.42 +
    " " +
    -h * 0.82 +
    " " +
    w +
    " " +
    -h * 0.46 +
    " v" +
    h * 0.28 +
    " Q" +
    (x + w * 0.4) +
    " " +
    (y + h * 0.35) +
    " " +
    x +
    " " +
    (y + h * 0.88) +
    'Z" fill="#fff" opacity=".22"/>';
  const dots = Array.from({ length: 4 }, (_, j) =>
    circle(221 + j * 18, 186, 4, j <= i % 4 ? "white" : "#6b7280"),
  ).join("");
  switch (group) {
    case 0:
      return (
        shell(147, 58, 214, 385, 34) +
        (angle
          ? rect(160, 75, 107, 109, 24, dark) +
            lens(186, 105) +
            lens(234, 152) +
            circle(235, 103, 9, "#fff8ce") +
            circle(186, 152, 17, "#0b1627")
          : display(154, 65, 200, 371, 29) +
            rect(227, 72, 56, 13, 6, "#14181d"))
      );
    case 1:
      return (
        shell(62, 100, 375, 264, 12) +
        (angle
          ? circle(248, 226, 22, "#ffffff88")
          : display(72, 111, 355, 240, 5)) +
        '<path d="M62 366 H446 L498 410 Q495 421 484 421 H27 Q16 421 14 410Z" fill="url(#metal)"/>' +
        rect(210, 405, 90, 6, 3, "#556373")
      );
    case 2:
      return (
        '<path d="M109 307V210 C109 16 403 16 403 210V311" stroke="url(#dark)" stroke-width="39" fill="none"/><path d="M105 267V209 C105 12 407 12 407 209V267" stroke="url(#metal)" stroke-width="20" fill="none"/>' +
        [78, 313]
          .map(
            (x) =>
              rect(x + (angle ? 24 : 0), 238, 117, 184, 54, dark) +
              shell(x, 246, 99, 163, 46) +
              circle(x + 50, 324, 34, dark) +
              circle(x + 50, 324, 28, metal),
          )
          .join("")
      );
    case 3:
      return (
        '<path d="M145 155 Q86 143 67 225 L29 361 Q25 432 90 386 L172 313 H340 L422 386 Q487 432 483 361 L445 225 Q426 143 367 155Z" fill="url(#metal)"/>' +
        (angle
          ? rect(167, 199, 178, 64, 23, dark)
          : rect(185, 165, 140, 68, 9, dark) +
            circle(178, 271, 31, dark) +
            circle(327, 271, 31, dark) +
            rect(95, 206, 66, 18, 4, "#141b24") +
            rect(119, 182, 18, 66, 4, "#141b24") +
            ["#ef9b84", "#82d7bd", "#8bbadc", "#f8c74a"]
              .map((c, j) =>
                circle(
                  387 + 24 * Math.cos((j * Math.PI) / 2),
                  213 + 24 * Math.sin((j * Math.PI) / 2),
                  10,
                  c,
                ),
              )
              .join(""))
      );
    case 4:
      return (
        rect(184, 24, 146, 460, 42, dark) +
        shell(131, 124, 242, 260, 65) +
        rect(371, 189, 18, 42, 8, metal) +
        (angle
          ? circle(251, 254, 88, dark) +
            circle(251, 254, 57, "#253444") +
            circle(251, 254, 32, "#080d16")
          : rect(142, 135, 220, 238, 54, "#091426") +
            '<circle cx="252" cy="254" r="84" fill="none" stroke="' +
            color +
            '" stroke-width="16" stroke-dasharray="391 145"/><path d="M208 209L252 254L308 198" fill="none" stroke="white" stroke-width="9" stroke-linecap="round"/>')
      );
    case 5:
      return (
        rect(228, 292, 62, 134, 8, dark) +
        rect(146, 418, 220, 14, 6, metal) +
        shell(28, 99, 444, 278, 9) +
        (angle
          ? rect(185, 175, 142, 121, 9, dark)
          : display(34, 105, 432, 256, 3))
      );
    case 6:
      return (
        shell(131, 65, 240, 374, 34) +
        (angle
          ? rect(144, 77, 214, 46, 18, dark) +
            rect(176, 91, 43, 16, 4, "#010814") +
            rect(269, 91, 54, 16, 5, "#010814")
          : rect(183, 145, 143, 79, 32, dark) +
            dots +
            '<path d="M264 262L221 329H250L243 363L290 299H261Z" fill="#ffffff"/>')
      );
    default:
      return (
        rect(197, 301, 118, 121, 48, metal) +
        rect(145, 400, 222, 32, 15, dark) +
        shell(120, 71, 268, 273, 110) +
        (angle
          ? Array.from({ length: 7 }, (_, j) =>
              rect(184, 156 + 16 * j, 143, 7, 3, dark),
            ).join("")
          : circle(254, 206, 106, dark) +
            circle(254, 206, 70, "#0b1222") +
            circle(254, 206, 41, "#263d56") +
            circle(239, 190, 14, "#96c5dc") +
            circle(254, 292, 5, "#4cedcb"))
      );
  }
}
for (const [i, p] of catalog.entries()) {
  for (const [angle, path] of p.assets.entries()) {
    const color = ["#536276", "#6694b8", "#dfe3e4", "#c58461", "#7ba99f"][
      Math.floor((i % 15) / 3)
    ];
    const hue = (i * 79 + angle * 17) % 360;
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 512 512"><defs><filter id="blur"><feGaussianBlur stdDeviation="9"/></filter><linearGradient id="metal" x2="1" y2=".32"><stop stop-color="#f8fafc"/><stop offset=".06" stop-color="' +
      color +
      '"/><stop offset=".67" stop-color="' +
      color +
      '"/><stop offset=".95" stop-color="#475569"/><stop offset="1" stop-color="#9da9b7"/></linearGradient><linearGradient id="dark" x2=".8" y2=".5"><stop stop-color="#0f1522"/><stop offset=".45" stop-color="#384351"/><stop offset="1" stop-color="#111721"/></linearGradient><linearGradient id="glass" x2=".2" y2="1"><stop stop-color="#09192f"/><stop offset=".57" stop-color="hsl(' +
      hue +
      ',62%,47%)"/><stop offset="1" stop-color="#112139"/></linearGradient></defs><rect width="512" height="512" fill="#f4f6f8"/><ellipse cx="260" cy="446" rx="166" ry="12" fill="#0c1726" opacity=".18" filter="url(#blur)"/><g transform="translate(256 256) skewY(' +
      (angle ? -7 : 1) +
      ") scale(" +
      (angle ? 0.78 : 1) +
      " .94) rotate(" +
      (((i % 3) - 1) * 5 + (angle ? 8 : -3)) +
      ') translate(-256 -256)">' +
      model(Math.floor(i / 15), color, angle, i) +
      "</g></svg>";
    await sharp(Buffer.from(svg))
      .resize(720)
      .webp({ quality: 87 })
      .toFile("public" + path);
  }
}
