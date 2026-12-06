import { readFile, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const source = await readFile("src/data.ts", "utf8");
const template = await readFile("dist/index.html", "utf8");
const categorySource = source.split("export const categories:")[1]?.split("\n];")[0] ?? "";
const toolSource = source.split("export const tools: ToolDefinition[] = [")[1]?.split("\n];")[0] ?? "";

const categories = [...categorySource.matchAll(/\{ id: "([^"]+)", name: "([^"]+)", slug: "([^"]+)", description: "([^"]+)", icon: "([^"]+)" \}/g)]
  .map((m) => ({ id: m[1], name: m[2], slug: m[3], description: m[4], icon: m[5] }));
const tools = [...toolSource.matchAll(/\{ id: "([^"]+)", name: "([^"]+)", category: "([^"]+)", description: "([^"]+)", shortDescription: "([^"]+)"/g)]
  .map((m) => ({ id: m[1], name: m[2], category: m[3], description: m[4], shortDescription: m[5] }));

if (categories.length !== 5 || tools.length !== 34) {
  throw new Error(`SEO generation expected 5 categories and 34 tools; found ${categories.length} categories and ${tools.length} tools.`);
}
const ids = new Set(tools.map((tool) => tool.id));
if (ids.size !== tools.length) throw new Error("Duplicate tool slugs detected; refusing to publish an ambiguous sitemap.");

const configuredOrigin = process.env.UTIREKHA_SITE_URL || "https://utirekha.pages.dev";
const origin = new URL(configuredOrigin).origin;
if (!origin.startsWith("https://")) throw new Error("UTIREKHA_SITE_URL must be an HTTPS origin.");
const routes = [
  { path: "/", title: "Everything You Need. One Powerful Utility Hub", description: "Explore free, browser-first online tools for random choices, developers, text, generators and password security.", type: "WebSite", priority: "1.0", changefreq: "weekly" },
  { path: "/all-tools", title: "Explore All Online Tools", description: "Browse free online utilities by category or find a tool for random choices, text, development and everyday tasks.", type: "CollectionPage", priority: "0.9", changefreq: "weekly" },
  ...categories.map((c) => ({ path: "/" + c.slug, title: c.name + " — Free Online Tools", description: c.description + " Explore the complete collection of " + c.name.toLowerCase() + " on Utirekha.", type: "CollectionPage", category: c, priority: "0.85", changefreq: "weekly" })),
  ...tools.map((t) => ({ path: "/tools/" + t.id, title: t.name + " — Free Online Tool", description: t.description, type: "SoftwareApplication", tool: t, priority: "0.8", changefreq: "monthly" })),
  { path: "/about", title: "About Utirekha — Built for a Smarter Web", description: "Learn about Utirekha, a browser-first collection of practical online utilities designed to make everyday tasks simpler.", type: "AboutPage", priority: "0.4", changefreq: "monthly" },
  { path: "/contact", title: "Contact Utirekha — Feedback and Support", description: "Find out how to prepare feedback, report an issue or suggest an improvement for Utirekha.", type: "ContactPage", priority: "0.4", changefreq: "monthly" },
  { path: "/help", title: "Utirekha Help and Support — Frequently Asked Questions", description: "Get help using Utirekha tools, understand browser requirements and learn how to report a problem.", type: "WebPage", priority: "0.5", changefreq: "monthly" },
  { path: "/privacy-policy", title: "Privacy Policy — Utirekha", description: "Read how Utirekha handles tool inputs, local browser processing, technical information and privacy.", type: "WebPage", priority: "0.2", changefreq: "yearly" },
  { path: "/terms-and-conditions", title: "Terms and Conditions — Utirekha", description: "Review the terms and conditions for accessing the Utirekha website and using its online utilities.", type: "WebPage", priority: "0.2", changefreq: "yearly" },
  { path: "/disclaimer", title: "Disclaimer — Utirekha", description: "Understand the intended uses and limitations of Utirekha random, developer, text and security utilities.", type: "WebPage", priority: "0.2", changefreq: "yearly" },
  { path: "/cookie-policy", title: "Cookie Policy — Utirekha", description: "Learn about local browser preferences and technical storage used by the Utirekha website.", type: "WebPage", priority: "0.2", changefreq: "yearly" }
];

const escapeHtml = (value) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const escapeXml = (value) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&apos;");
const websiteId = origin + "/#website";
const organizationId = origin + "/#organization";
const canonicalPath = (routePath) => routePath === "/" ? "/" : routePath.replace(/\/+$/u, "") + "/";

for (const route of routes) {
  const canonical = origin + canonicalPath(route.path);
  const cleanTitle = route.title.replace(/^Utirekha\s*[|—–-]\s*/u, "").replace(/\s*[—–]\s*/gu, " | ").replace(/\s*[|]\s*Utirekha$/u, "");
  const title = "Utirekha | " + cleanTitle;
  const description = route.description;
  const breadcrumb = [
    { "@type": "ListItem", position: 1, name: "Home", item: origin + "/" },
    ...(route.path === "/" ? [] : [{ "@type": "ListItem", position: 2, name: route.title.replace(/ — .*$/, ""), item: canonical }])
  ];
  const jsonLd = [
    { "@context": "https://schema.org", "@type": "Organization", "@id": organizationId, name: "Utirekha", url: origin + "/" },
    { "@context": "https://schema.org", "@type": "WebSite", "@id": websiteId, name: "Utirekha", url: origin + "/", inLanguage: "en", publisher: { "@id": organizationId } },
    {
      "@context": "https://schema.org",
      "@type": route.type,
      name: route.title,
      headline: route.title,
      description,
      url: canonical,
      inLanguage: "en",
      isPartOf: { "@id": websiteId },
      ...(route.type === "SoftwareApplication" ? {
        applicationCategory: "UtilitiesApplication",
        applicationSubCategory: route.tool.category,
        operatingSystem: "Any",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [route.tool.shortDescription, "Browser-based utility", "No account required"]
      } : {}),
      ...(route.type === "CollectionPage" && route.category ? {
        mainEntity: {
          "@type": "ItemList",
          itemListOrder: "https://schema.org/ItemListUnordered",
          numberOfItems: tools.filter((tool) => tool.category === route.category.id).length,
          itemListElement: tools.filter((tool) => tool.category === route.category.id).map((tool, index) => ({
            "@type": "ListItem", position: index + 1,
            name: tool.name, url: origin + "/tools/" + tool.id
          }))
        }
      } : {}),
      ...(route.path === "/all-tools" ? {
        mainEntity: {
          "@type": "ItemList",
          itemListOrder: "https://schema.org/ItemListUnordered",
          numberOfItems: tools.length,
          itemListElement: tools.map((tool, index) => ({ "@type": "ListItem", position: index + 1, name: tool.name, url: origin + "/tools/" + tool.id }))
        }
      } : {})
    },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: breadcrumb }
  ];

  const meta = [
    `<title>${escapeHtml(title)}</title>`,
    `<meta name="description" content="${escapeHtml(description)}" />`,
    '<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1" />',
    `<link rel="canonical" href="${canonical}" />`,
    '<meta property="og:locale" content="en_US" />',
    '<meta property="og:site_name" content="Utirekha" />',
    '<meta property="og:type" content="website" />',
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:url" content="${canonical}" />`,
    '<meta name="twitter:card" content="summary" />',
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
    ...jsonLd.map((item) => `<script type="application/ld+json">${JSON.stringify(item).replaceAll("<", "\\u003c")}</script>`)
  ].join("\n    ");

  const html = template
    .replace(/<title>.*?<\/title>/s, "")
    .replace(/<meta name="description"[^>]*>/g, "")
    .replace(/<meta name="robots"[^>]*>/g, "")
    .replace(/<meta property="og:[^"]+"[^>]*>/g, "")
    .replace(/<meta name="twitter:[^"]+"[^>]*>/g, "")
    .replace(/<link rel="canonical"[^>]*>/g, "")
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, "")
    .replace("</head>", meta + "\n  </head>");

  const output = route.path === "/" ? "dist/index.html" : path.join("dist", route.path.slice(1), "index.html");
  await mkdir(path.dirname(output), { recursive: true });
  await writeFile(output, html, "utf8");
}

const sitemapUrls = routes.map((route) =>
  `  <url><loc>${escapeXml(origin + canonicalPath(route.path))}</loc></url>`
).join("\n");
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls}\n</urlset>\n`;
await writeFile("dist/sitemap.xml", sitemap, "utf8");
await writeFile("dist/robots.txt", `User-agent: *\nAllow: /\nDisallow: /404.html\n\nSitemap: ${origin}/sitemap.xml\n`, "utf8");

console.log(`Generated ${routes.length} SEO-ready HTML routes, sitemap entries and robots.txt for ${origin}.`);
