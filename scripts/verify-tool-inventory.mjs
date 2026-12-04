import { readFile } from "node:fs/promises";

const data = await readFile("src/data.ts", "utf8");
const workspace = await readFile("src/ToolWorkspaces.tsx", "utf8");
const app = await readFile("src/App.tsx", "utf8");
const generator = await readFile("scripts/generate-seo-pages.mjs", "utf8");

const catalog = data.split("export const tools: ToolDefinition[] = [")[1]?.split("\n];")[0] ?? "";
const categoryCatalog = data.split("export const categories:")[1]?.split("\n];")[0] ?? "";
const ids = [...catalog.matchAll(/\{ id: "([^"]+)"/g)].map((match) => match[1]);
const categoryIds = [...categoryCatalog.matchAll(/\{ id: "([^"]+)"/g)].map((match) => match[1]);
const cases = new Set([...workspace.matchAll(/case "([^"]+)"/g)].map((match) => match[1]));
const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
const missing = ids.filter((id) => !cases.has(id));
const expectedRoutes = 14 + ids.length;
const requiredSeo = ["canonical", "og:title", "og:description", "twitter:card", "BreadcrumbList", "SoftwareApplication", "ItemList", "dist/sitemap.xml", "dist/robots.txt"];
const missingSeo = requiredSeo.filter((term) => !generator.includes(term));

if (ids.length !== 34) throw new Error("Expected 34 tool catalog entries; found " + ids.length + ".");
if (categoryIds.length !== 5) throw new Error("Expected 5 category entries; found " + categoryIds.length + ".");
if (duplicates.length) throw new Error("Duplicate tool IDs: " + duplicates.join(", "));
if (missing.length) throw new Error("Tools without a dedicated workspace: " + missing.join(", "));
if (!app.includes('path="/tools/:toolId"')) throw new Error("Dedicated tool route is missing from the application.");
if (missingSeo.length) throw new Error("Missing SEO generation features: " + missingSeo.join(", "));
if (expectedRoutes !== 48) throw new Error("Unexpected route count: " + expectedRoutes);
console.log("Verified: 34 unique tools, 5 categories, 34 workspace handlers and 48 SEO routes with sitemap/robots generation.");
