import { readFile, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const source = await readFile("src/data.ts", "utf8");
const template = await readFile("dist/index.html", "utf8");
const categorySource = source.split("export const categories:")[1]?.split("\n];")[0] ?? "";
const toolSource = source.split("export const tools: ToolDefinition[] = [")[1]?.split("\n];")[0] ?? "";
const categories = [...categorySource.matchAll(/name: "([^"]+)", slug: "([^"]+)", description: "([^"]+)"/g)]
  .map((m) => ({ name: m[1], slug: m[2], description: m[3] }));
const tools = [...toolSource.matchAll(/\{ id: "([^"]+)", name: "([^"]+)", category: "([^"]+)", description: "([^"]+)", shortDescription: "([^"]+)"/g)]
  .map((m) => ({ id: m[1], name: m[2], category: m[3], description: m[4], shortDescription: m[5] }));
if (categories.length !== 5 || tools.length !== 34) {
  throw new Error(`SEO route generation expected 5 categories and 34 tools; found ${categories.length} categories and ${tools.length} tools.`);
}

const origin = "https://utivora-sfd.pages.dev";
const routes = [
  { path: "/", title: "Everything You Need. One Powerful Utility Hub", description: "Explore 34 free, browser-first tools for random choices, developers, text, generators and password security.", type: "WebSite" },
  { path: "/all-tools", title: "Explore All Online Tools", description: "Browse every Utivora utility by category or search for a browser-first tool.", type: "CollectionPage" },
  ...categories.map((c) => ({ path: "/" + c.slug, title: c.name + " — Free Online Tools", description: c.description + " Browse every " + c.name.toLowerCase() + " utility on Utivora.", type: "CollectionPage" })),
  ...tools.map((t) => ({ path: "/tools/" + t.id, title: t.name + " — Free Online Utility", description: t.description + " Use this free browser-based tool on Utivora.", type: "SoftwareApplication", applicationCategory: "UtilitiesApplication", operatingSystem: "Any", isAccessibleForFree: true })),
  { path: "/about", title: "About Utivora — Built for a Smarter Web", description: "Learn about Utivora's browser-first online utility platform and its approach to useful, accessible tools.", type: "AboutPage" },
  { path: "/contact", title: "Contact Utivora", description: "Prepare feedback, bug reports and suggestions for the Utivora utility platform.", type: "ContactPage" },
  { path: "/help", title: "Utivora Help and Support", description: "Find answers, learn how Utivora tools work and understand how to report an issue.", type: "WebPage" },
  { path: "/privacy-policy", title: "Privacy Policy — Utivora", description: "Read how Utivora handles tool inputs, browser processing and technical website information.", type: "WebPage" },
  { path: "/terms-and-conditions", title: "Terms and Conditions — Utivora", description: "Review the terms that apply when using the Utivora website and its utilities.", type: "WebPage" },
  { path: "/disclaimer", title: "Disclaimer — Utivora", description: "Understand the scope and limitations of Utivora's random, developer, text and security tools.", type: "WebPage" },
  { path: "/cookie-policy", title: "Cookie Policy — Utivora", description: "Learn about local browser preferences and technical storage used by Utivora.", type: "WebPage" }
];

const escapeHtml = (value) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
for (const route of routes) {
  const canonical = origin + route.path;
  const title = route.title + " | Utivora";
  const description = route.description;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": route.type,
    name: route.title,
    description,
    url: canonical,
    ...(route.type === "WebSite" ? { publisher: { "@type": "Organization", name: "Utivora" } } : {}),
    ...(route.type === "SoftwareApplication" ? {
      applicationCategory: route.applicationCategory,
      operatingSystem: route.operatingSystem,
      isAccessibleForFree: route.isAccessibleForFree,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }
    } : {})
  };
  const meta = [
    `<title>${escapeHtml(title)}</title>`,
    `<meta name="description" content="${escapeHtml(description)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:url" content="${canonical}" />`,
    `<link rel="canonical" href="${canonical}" />`,
    `<script type="application/ld+json">${JSON.stringify(jsonLd).replaceAll("<", "\\u003c")}</script>`
  ].join("\n    ");
  let html = template
    .replace(/<title>.*?<\/title>/s, "")
    .replace(/<meta name="description"[^>]*>/, "")
    .replace(/<meta property="og:title"[^>]*>/, "")
    .replace("</head>", meta + "\n  </head>");
  const output = route.path === "/" ? "dist/index.html" : path.join("dist", route.path.slice(1), "index.html");
  await mkdir(path.dirname(output), { recursive: true });
  await writeFile(output, html, "utf8");
}
console.log(`Generated ${routes.length} route-specific HTML pages for SEO.`);
