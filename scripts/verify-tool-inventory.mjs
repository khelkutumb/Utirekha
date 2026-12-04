import { readFile } from "node:fs/promises";

const data = await readFile("src/data.ts", "utf8");
const workspace = await readFile("src/ToolWorkspaces.tsx", "utf8");
const app = await readFile("src/App.tsx", "utf8");
const sitemap = await readFile("public/sitemap.xml", "utf8");

const catalog = data.split("export const tools: ToolDefinition[] = [")[1]?.split("\n];")[0] ?? "";
const ids = [...catalog.matchAll(/\{ id: "([^"]+)"/g)].map((match) => match[1]);
const cases = new Set([...workspace.matchAll(/case "([^"]+)"/g)].map((match) => match[1]));
const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
const missing = ids.filter((id) => !cases.has(id));
const expectedPages = ["/", "/all-tools", "/random-tools", "/generator-tools", "/developer-tools", "/text-tools", "/security-tools", "/about", "/contact", "/help", "/privacy-policy", "/terms-and-conditions", "/disclaimer", "/cookie-policy", ...ids.map((id) => "/tools/" + id)];
const listedPages = [...sitemap.matchAll(/<loc>https:\/\/utivora-sfd\.pages\.dev([^<]*)<\/loc>/g)].map((match) => match[1]);
const absentFromSitemap = expectedPages.filter((path) => !listedPages.includes(path));
const staleSitemap = listedPages.filter((path) => !expectedPages.includes(path));

if (ids.length !== 34) throw new Error("Expected 34 tool catalog entries; found " + ids.length + ".");
if (duplicates.length) throw new Error("Duplicate tool IDs: " + duplicates.join(", "));
if (missing.length) throw new Error("Tools without a dedicated workspace: " + missing.join(", "));
if (!app.includes('path="/tools/:toolId"')) throw new Error("Dedicated tool route is missing from the application.");
if (absentFromSitemap.length || staleSitemap.length) throw new Error("Sitemap mismatch. Missing: " + absentFromSitemap.join(", ") + ". Stale: " + staleSitemap.join(", "));
console.log("Verified: 34 unique tools, 34 dedicated workspace handlers, 48 correct sitemap routes.");
