const fs = require("node:fs");
const path = require("node:path");
const sharp = require("sharp");

async function main() {
  const root = path.resolve(__dirname, "..");
  const source = path.join(root, "assets", "savora-icon.svg");
  const icon = path.join(root, "assets", "icon-only.png");
  const foreground = path.join(root, "assets", "icon-foreground.png");
  const splash = path.join(root, "assets", "splash.png");
  const svg = fs.readFileSync(source);
  await sharp(svg).resize(1024, 1024).png().toFile(icon);
  await sharp(svg).resize(1024, 1024).png().toFile(foreground);
  await sharp(svg).resize(2732, 2732, { fit: "contain", background: "#8315D1" }).png().toFile(splash);
  console.log("Generated SAVORA Android icon and splash source images");
}
main().catch(error => { console.error(error); process.exit(1); });
