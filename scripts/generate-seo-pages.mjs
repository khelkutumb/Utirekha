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
  { path: "/help", title: "Help and Support", description: "Get help using Utirekha tools, understand browser requirements and learn how to report a problem.", type: "WebPage", priority: "0.5", changefreq: "monthly" },
  { path: "/privacy-policy", title: "Privacy Policy — Utirekha", description: "Read how Utirekha handles tool inputs, local browser processing, technical information and privacy.", type: "WebPage", priority: "0.2", changefreq: "yearly" },
  { path: "/terms-and-conditions", title: "Terms and Conditions — Utirekha", description: "Review the terms and conditions for accessing the Utirekha website and using its online utilities.", type: "WebPage", priority: "0.2", changefreq: "yearly" },
  { path: "/disclaimer", title: "Disclaimer — Utirekha", description: "Understand the intended uses and limitations of Utirekha random, developer, text and security utilities.", type: "WebPage", priority: "0.2", changefreq: "yearly" },
  { path: "/cookie-policy", title: "Cookie Policy — Utirekha", description: "Learn about local browser preferences and technical storage used by the Utirekha website.", type: "WebPage", priority: "0.2", changefreq: "yearly" }
];

const routePaths = routes.map((route) => route.path);
const routeTitles = routes.map((route) => route.title);
if (new Set(routePaths).size !== routes.length) throw new Error("Duplicate public route paths detected; refusing to generate an ambiguous sitemap.");
if (new Set(routeTitles).size !== routes.length) throw new Error("Public route titles must be unique.");
if (routes.some((route) => !route.path.startsWith("/") || (route.path !== "/" && route.path.endsWith("/")) || !route.description.trim())) {
  throw new Error("Every public route must have a normalized path and a non-empty description.");
}
if (routes.length !== 48) throw new Error("Expected 48 public SEO routes; found " + routes.length + ".");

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

  let html = template
    .replace(/<title>.*?<\/title>/s, "")
    .replace(/<meta name="description"[^>]*>/g, "")
    .replace(/<meta name="robots"[^>]*>/g, "")
    .replace(/<meta property="og:[^"]+"[^>]*>/g, "")
    .replace(/<meta name="twitter:[^"]+"[^>]*>/g, "")
    .replace(/<link rel="canonical"[^>]*>/g, "")
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, "")
    .replace("</head>", meta + "\n  </head>");

  const linkedTools = route.tool
    ? tools.filter((tool) => tool.category === route.tool.category && tool.id !== route.tool.id).slice(0, 8)
    : route.category
      ? tools.filter((tool) => tool.category === route.category.id)
      : route.path === "/all-tools" || route.path === "/"
        ? tools.slice(0, 34)
        : tools.slice(0, 6);
  const linkList = linkedTools.map((tool) => '<li><a href="/tools/' + escapeHtml(tool.id) + '/">' + escapeHtml(tool.name) + '</a> — ' + escapeHtml(tool.shortDescription) + '</li>').join("");
  const fallbackIntro = route.tool
    ? route.tool.description + " " + route.tool.shortDescription
    : route.category
      ? route.category.description + " Browse the tools in this category and open the one that matches your task."
      : route.path === "/all-tools"
        ? "Browse the complete collection of 34 free online tools. Choose a category or open a tool directly to see what it does and how to use it."
        : route.path === "/"
          ? "Utirekha brings practical online utilities together in one place. Explore tools for random choices, developer workflows, text editing, generators and password security."
          : route.description;
  const categoryGuidance = {
    random: '<section><h2>Using random selection tools</h2><p>Start by entering the options or range you want to use, then review the available settings before generating a result. For name lists, use one entry per line and check for accidental duplicates. For teams, choose a team count that fits the number of participants. For dice and coin flips, decide how many results you need before running the tool.</p><p>Random selections are useful for casual choices, classroom activities, games and simple allocation tasks. They are not a substitute for an audited drawing process where legal, financial or regulated fairness requirements apply.</p></section>',
    generator: '<section><h2>Preparing and checking generated output</h2><p>Choose the output settings that match your task, generate the result and inspect it before copying or downloading. Date generators need a valid start and end range; color tools can show values in different formats; text and QR generators should be checked in the application where the output will be used.</p><p>Generated content is a starting point. Verify dates, destinations, formatting and compatibility before publishing it or using it in a production workflow.</p></section>',
    developer: '<section><h2>Validate data before using it elsewhere</h2><p>Developer utilities can help format, validate, encode and convert common data without opening a separate desktop application. Paste a representative sample, select the operation and inspect the output or error message. For structured data, check that the result still matches the schema and field names expected by the next application.</p><p>Encoding is not encryption, and a valid format does not guarantee that data is safe or semantically correct. Remove secrets and credentials before sharing sample data with anyone.</p></section>',
    text: '<section><h2>Review text transformations carefully</h2><p>Text tools are useful for editing drafts, cleaning lists, checking length limits and preparing content for another application. Paste or type the text, choose the transformation and review the output before copying it. Sorting, removing duplicate lines or changing letter case can alter the order or presentation of the original content.</p><p>Keep a copy of important source text before applying a transformation, especially when working with code, names, identifiers or content where punctuation and spacing matter.</p></section>',
    security: '<section><h2>Use password tools safely</h2><p>Generate a unique password for each account and store it in a trusted password manager. Choose a length and character set that the destination service accepts, and avoid reusing passwords across websites. A password strength estimate is a guide to password characteristics, not a guarantee that an account or device is secure.</p><p>Do not paste a real password into messages, screenshots or support requests. The password checker is intended for local inspection; close the page when you finish and follow the security guidance of the service where you use the password.</p></section>'
  };
  const staticGuidance = {
    "/": '<section><h2>Choose a tool by the task you need to complete</h2><p>Use the category links to browse random selection tools, generators, developer utilities, text tools and password security tools. Each tool has a dedicated page with its purpose, a short explanation and a workspace for the relevant task. You can bookmark a specific tool instead of searching the full collection again.</p><p>Most utilities are designed for quick browser-based tasks. Check the result before using it in a document, application, classroom activity or production workflow.</p></section>',
    "/about": '<section><h2>What the tool collection is designed to do</h2><p>Utirekha groups small, focused utilities into one consistent website so visitors can complete common tasks without installing a separate desktop program for every job. The collection covers casual random choices, content generation, developer data handling, text editing and password-related tasks.</p><p>Each utility has its own route and workspace. The aim is to explain what a tool does, make its controls easy to understand and let visitors review the result before they copy or download it.</p></section>',
    "/contact": '<section><h2>What to include in a support request</h2><p>Describe the tool or page, the action you took, the result you expected and what happened instead. Include your browser, device and any error message that appeared. For a conversion or formatting issue, a small sample with fictional or non-sensitive values can help reproduce the problem.</p><p>Do not send passwords, API keys, private documents or other confidential data in a support message. For a security concern, describe the affected page without exposing credentials.</p></section>',
    "/cookie-policy": '<section><h2>Managing cookies and local browser data</h2><p>Cookies and browser storage are different mechanisms. A cookie may be used to maintain a browser session or preference, while local storage can keep small pieces of information on the device. Availability depends on the browser, privacy settings and features enabled on the website.</p><p>You can review or clear site data in your browser settings. Clearing it may remove local preferences or session information. For information about technical request data and other website processing, read the Privacy Policy.</p></section>',
    "/disclaimer": '<section><h2>Check results before relying on them</h2><p>Online utilities are provided for general convenience and learning. A generated value, formatted file, random selection or validation result may not cover every rule or requirement of the system where you intend to use it. Review the output and test it in the destination application before relying on it.</p><p>Security utilities do not guarantee protection against every threat. Follow the official security recommendations of the service, platform or organisation involved.</p></section>',
    "/help": '<section><h2>Common troubleshooting steps</h2><p>If a tool does not respond, refresh the page and try a current browser version. Check that required inputs are present, that number ranges and dates are valid, and that the output format is supported by the application where you plan to use it. Some browser extensions or strict privacy settings can affect clipboard, download or local browser features.</p><p>If the problem continues, contact support with the page URL, device, browser and steps to reproduce it. Remove passwords, API keys and private content from any example.</p></section>',
    "/privacy-policy": '<section><h2>Information entered into tools</h2><p>Tool inputs are used to perform the action requested on the page, such as counting text, formatting JSON, generating a value or checking a password characteristic. Some tools are designed to process their inputs in the browser. Avoid entering sensitive personal information, authentication secrets or confidential business data unless you have checked the relevant feature and are comfortable with its handling.</p><p>Hosting, security and analytics services may process technical request information needed to deliver and protect the website. Browser settings also control cookies and locally stored preferences. Contact the site team for privacy questions.</p></section>',
    "/terms-and-conditions": '<section><h2>Acceptable use and user responsibility</h2><p>Use the website lawfully and do not attempt to disrupt the service, bypass security controls, misuse forms or submit malicious content. You are responsible for checking that your inputs and generated outputs are appropriate for the task and that you have permission to use any content you provide.</p><p>Tools and features may be updated or temporarily unavailable. No utility should be treated as a guarantee of accuracy, security, compatibility or a particular outcome in another service. Keep copies of important source data and verify consequential results independently.</p></section>'
  };
  const categoryLinks = categories.map((category) => '<li><a href="/' + escapeHtml(category.slug) + '/">' + escapeHtml(category.name) + '</a> — ' + escapeHtml(category.description) + '</li>').join("");
  const policyLinks = [
    ["About", "/about/"], ["Help", "/help/"], ["Contact", "/contact/"],
    ["Privacy policy", "/privacy-policy/"], ["Terms and conditions", "/terms-and-conditions/"],
    ["Disclaimer", "/disclaimer/"], ["Cookie policy", "/cookie-policy/"]
  ].map(([label, href]) => '<li><a href="' + href + '">' + label + '</a></li>').join("");
  const additionalContent = route.tool
    ? categoryGuidance[route.tool.category]
    : route.category
      ? categoryGuidance[route.category.id]
      : staticGuidance[route.path] || "";
  const fallback = '<main class="seo-prerender-fallback"><h1>' + escapeHtml(route.tool ? route.tool.name : route.category ? route.category.name + " tools" : route.path === "/" ? "Free online tools for everyday tasks" : route.title) + '</h1>' +
    '<p>' + escapeHtml(fallbackIntro) + '</p>' +
    (route.tool
      ? '<section><h2>What this tool does</h2><p>' + escapeHtml(route.tool.description) + '</p><h2>How to use this tool</h2><ol><li>Open the tool and read the input labels and available settings.</li><li>Enter or select the information required for your task.</li><li>Run the tool and review the result before copying or downloading it.</li></ol><p>' + escapeHtml(route.tool.shortDescription) + '</p></section>'
      : route.category
        ? '<section><h2>Tools in this category</h2><p>Choose a tool below to open its dedicated workspace and instructions.</p></section>'
        : '<section><h2>Explore the tool collection</h2><p>Open a tool to see its purpose, supported inputs and usage guidance. Tool pages have their own URLs so you can bookmark and share the exact utility you need.</p></section>') +
    additionalContent +
    '<nav aria-label="Explore Utirekha"><h2>' + (route.tool ? "Related tools" : route.category ? "Tools in this category" : "Explore tools") + '</h2><ul>' + categoryLinks + linkList + '</ul><h2>Website information</h2><ul>' + policyLinks + '</ul><p><a href="/all-tools/">Browse all tools</a></p></nav></main>';
  const rootPattern = /<div id="root"><\/div>/u;
  if (!rootPattern.test(html)) throw new Error("Could not find the application root while prerendering " + route.path);
  html = html.replace(rootPattern, '<div id="root">' + fallback + "</div>");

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

const sitemapLocations = [...sitemap.matchAll(/<loc>([^<]+)<\\/loc>/gu)].map((match) => match[1].trim());
const expectedLocations = routes.map((route) => origin + canonicalPath(route.path));
if (sitemapLocations.length !== routes.length || new Set(sitemapLocations).size !== sitemapLocations.length) {
  throw new Error("Generated sitemap must contain one unique URL for every public route.");
}
if (expectedLocations.some((url) => !sitemapLocations.includes(url))) {
  throw new Error("Generated sitemap is missing one or more canonical public routes.");
}
const robots = await readFile("dist/robots.txt", "utf8");
if (!robots.includes("User-agent: *") || !robots.includes("Allow: /") || !robots.includes("Sitemap: " + origin + "/sitemap.xml")) {
  throw new Error("Generated robots.txt must allow public crawling and reference the canonical sitemap.");
}
for (const route of routes) {
  const output = route.path === "/" ? "dist/index.html" : path.join("dist", route.path.slice(1), "index.html");
  const generated = await readFile(output, "utf8");
  const canonical = origin + canonicalPath(route.path);
  const required = [
    "<title>",
    '<meta name="description" content="' + escapeHtml(route.description) + '" />',
    '<link rel="canonical" href="' + canonical + '" />',
    "<h1>"
  ];
  for (const token of required) {
    if (!generated.includes(token)) throw new Error("Generated page " + route.path + " is missing required SEO content: " + token);
  }
}
console.log("Verified " + routes.length + " unique prerendered pages, canonical sitemap URLs, route descriptions and robots.txt for " + origin + ".");
