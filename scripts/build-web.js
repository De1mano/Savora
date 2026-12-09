const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const output = path.join(root, "www");
const files = ["index.html", "manifest.webmanifest"];
const folders = ["css", "js", "assets"];

fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });
for (const file of files) fs.copyFileSync(path.join(root, file), path.join(output, file));
for (const folder of folders) fs.cpSync(path.join(root, folder), path.join(output, folder), { recursive: true });
console.log("SAVORA web bundle created in www/");
