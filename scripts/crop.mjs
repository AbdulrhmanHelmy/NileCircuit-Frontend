import sharp from "sharp";
import { mkdirSync } from "node:fs";
mkdirSync("fixtures/photos", { recursive: true });
for (const [set, file] of process.argv.slice(2).entries()) {
  const source = sharp(file);
  const { width, height } = await source.metadata();
  for (let i = 0; i < 16; i++) {
    const id = Math.floor(i / 2) * 4 + set * 2 + (i % 2) + 1;
    const box = {
      left: Math.floor(((i % 4) * width) / 4),
      top: Math.floor((Math.floor(i / 4) * height) / 4),
      width: Math.floor(width / 4),
      height: Math.floor(height / 4),
    };
    const tile = await source
      .clone()
      .extract(box)
      .resize(640, 640)
      .png()
      .toBuffer();
    await sharp(tile)
      .webp({ quality: 88 })
      .toFile("fixtures/photos/" + id + "-main.webp");
    await sharp(tile)
      .extract({ left: 110, top: 130, width: 420, height: 420 })
      .webp()
      .toFile("fixtures/photos/" + id + "-detail.webp");
    if (id % 4 === 1)
      await sharp(tile)
        .resize(240)
        .webp()
        .toFile("public/group" + Math.floor(i / 2) + ".webp");
    if (id === 14)
      await sharp(tile).resize(660).webp().toFile("public/gaming.webp");
  }
}
