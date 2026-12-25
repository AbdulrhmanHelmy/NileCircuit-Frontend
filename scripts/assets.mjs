import sharp from "sharp";
import { writeFileSync, mkdirSync } from "node:fs";
mkdirSync("public", { recursive: true });
const symbol =
  '<path fill="#14B8A6" d="M14 63L24 15Q25 10 31 10H42L32 58Z"/><path fill="COLOR" d="M18 43L24 15Q25 10 31 10H42L69 41L75 20H89L80 68H66L35 29Z"/><path stroke="#32DFC1" stroke-width="4" fill="none" d="M19 46Q-18 81 39 64M52 57Q129 -3 65 12M85 43H94L97 57H112L118 45H95"/><circle cx="41" cy="63" r="5" stroke="#32DFC1" stroke-width="3"/><circle cx="94" cy="23" r="5" stroke="#32DFC1" stroke-width="3"/><circle cx="99" cy="64" r="3" fill="#32DFC1"/><circle cx="110" cy="64" r="3" fill="#32DFC1"/>';
function svg(width, body, color) {
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
    width +
    ' 80">' +
    body.replaceAll("COLOR", color) +
    "</svg>"
  );
}
for (const dark of [true, false]) {
  const color = dark ? "#0C1726" : "#FFFFFF";
  const suffix = dark ? "" : "-light";
  writeFileSync("public/symbol" + suffix + ".svg", svg(124, symbol, color));
  for (const lang of ["ar", "en"]) {
    const label =
      lang === "en"
        ? 'Nile<tspan fill="' +
          (dark ? "#08796d" : "#32DFC1") +
          '">Circuit</tspan>'
        : "نايل سيركت";
    writeFileSync(
      "public/" + lang + suffix + ".svg",
      svg(
        380,
        symbol +
          '<text x="250" y="57" text-anchor="middle" font-family="Arial" font-weight="bold" font-size="48" fill="COLOR">' +
          label +
          "</text>",
        color,
      ),
    );
  }
}
await sharp(
  Buffer.from(
    svg(
      380,
      '<rect width="380" height="80" fill="#0C1726"/>' +
        symbol +
        '<text x="130" y="55" font-size="43" fill="white">NileCircuit</text>',
      "white",
    ),
  ),
)
  .resize(1200, 630, { fit: "contain", background: "#0C1726" })
  .png()
  .toFile("public/social.png");
