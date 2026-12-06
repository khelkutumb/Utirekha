/* eslint-disable @typescript-eslint/no-require-imports */
/* global require, __dirname, process, console, Buffer */
const fs = require("node:fs");
const path = require("node:path");

const sourceDir = path.join(__dirname, "brand-icons");
const outputDir = path.resolve(process.cwd(), "dist");

if (!fs.existsSync(outputDir)) {
  throw new Error("Build output directory does not exist: " + outputDir);
}

if (!fs.existsSync(sourceDir)) {
  console.log("No generated brand PNG sources for this site; existing PNG assets are retained.");
  process.exit(0);
}

let written = 0;
for (const sourceName of fs.readdirSync(sourceDir).filter((name) => name.endsWith(".b64"))) {
  const outputName = sourceName.slice(0, -4);
  const encoded = fs.readFileSync(path.join(sourceDir, sourceName), "utf8").replace(/\s+/g, "");
  const image = Buffer.from(encoded, "base64");
  const signature = image.subarray(0, 8).toString("hex");
  if (signature !== "89504e470d0a1a0a") {
    throw new Error("Invalid PNG source: " + sourceName);
  }
  fs.writeFileSync(path.join(outputDir, outputName), image);
  written += 1;
}
const pngPath = path.join(outputDir, "favicon-96.png");
if (fs.existsSync(pngPath)) {
  const png = fs.readFileSync(pngPath);
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(1, 4);
  const entry = Buffer.alloc(16);
  entry.writeUInt8(0, 0); // 0 means 256px; PNG dimensions are read from the embedded image.
  entry.writeUInt8(0, 1);
  entry.writeUInt8(0, 2);
  entry.writeUInt8(0, 3);
  entry.writeUInt16LE(1, 4);
  entry.writeUInt16LE(32, 6);
  entry.writeUInt32LE(png.length, 8);
  entry.writeUInt32LE(22, 12);
  fs.writeFileSync(path.join(outputDir, "favicon.ico"), Buffer.concat([header, entry, png]));
}
console.log("Generated " + written + " Google-compatible PNG brand icon(s) and favicon.ico.");
