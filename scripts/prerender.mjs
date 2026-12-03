import { build } from "vite";
import { readFile, mkdir, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const outputDir = resolve("dist");
const serverOutputDir = resolve(".prerender-server");
const baseUrl = "https://flappsio.com";
const escapeHtml = (value) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

function seoTags(path, seo, language) {
  const basePageUrl = baseUrl + path;
  const englishUrl = basePageUrl + "?lang=en";
  const url = seo.localized && language === "en" ? englishUrl : basePageUrl;
  const schemas = [{
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": url + "#webpage",
    url,
    name: seo.title,
    description: seo.description,
    inLanguage: language,
  }];
  if (seo.breadcrumbs.length) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: seo.breadcrumbs.map(({ name, url: item }, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name,
        item: item.startsWith("/") ? baseUrl + item : item,
      })),
    });
  }
  if (seo.jsonLd) schemas.push(...[seo.jsonLd].flat());
  const schemaJson = JSON.stringify(schemas).replaceAll("<", "\\u003c");

  return `
    <meta name="description" content="${escapeHtml(seo.description)}" />
    <link rel="canonical" href="${url}" />
    ${seo.localized ? `<link rel="alternate" hreflang="tr" href="${basePageUrl}" />
    <link rel="alternate" hreflang="en" href="${englishUrl}" />
    <link rel="alternate" hreflang="x-default" href="${basePageUrl}" />` : ""}
    <meta property="og:title" content="${escapeHtml(seo.title)}" />
    <meta property="og:description" content="${escapeHtml(seo.description)}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:type" content="${seo.ogType}" />
    <meta property="og:locale" content="${language === "en" ? "en_US" : "tr_TR"}" />
    <meta property="og:locale:alternate" content="${language === "en" ? "tr_TR" : "en_US"}" />
    <script type="application/ld+json" id="json-ld-structured-data">${schemaJson}</script>`;
}

await build({
  build: {
    ssr: "src/entry-server.tsx",
    outDir: serverOutputDir,
    emptyOutDir: true,
    rollupOptions: { output: { entryFileNames: "entry-server.mjs", manualChunks: undefined } },
  },
});

try {
  const { render } = await import(pathToFileURL(join(serverOutputDir, "entry-server.mjs")).href);
  const template = await readFile(join(outputDir, "index.html"), "utf8");
  const sitemap = await readFile(join(outputDir, "sitemap.xml"), "utf8");
  const paths = new Set([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => new URL(match[1]).pathname));
  paths.add("/crossio/changelog");
  paths.add("/crossio/import");

  for (const path of paths) {
    for (const language of ["tr", "en"]) {
      const { html, seo } = await render(path + (language === "en" ? "?lang=en" : ""));
      if (seo.canonicalPath !== path) throw new Error(`Unexpected canonical for ${path}: ${seo.canonicalPath}`);
      const page = template
        .replace(/<html lang="[^"]+"/, `<html lang="${language}"`)
        .replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${escapeHtml(seo.title)}</title>`)
        .replace(/<meta\s+name="description"[^>]*>/gi, "")
        .replace(/<link\s+rel="canonical"[^>]*>/gi, "")
        .replace(/<link\s+rel="alternate"\s+hreflang="[^"]+"[^>]*>/gi, "")
        .replace(/<meta\s+property="og:(title|description|url|type|locale|locale:alternate)"[^>]*>/gi, "")
        .replace("</head>", () => `${seoTags(path, seo, language)}\n  </head>`)
        .replace(/<!-- prerendered-app:start -->[\s\S]*?<!-- prerendered-app:end -->/, () => `<!-- prerendered-app:start -->${html}<!-- prerendered-app:end -->`);

      const target = join(outputDir, path.slice(1), language === "en" ? "index.en.html" : "index.html");
      await mkdir(dirname(target), { recursive: true });
      await writeFile(target, page);
    }
  }

  // Prerender a real 404 page with noindex and no canonical/hreflang tags
  const { html: notFoundHtml } = await render("/404-not-found");
  const notFoundPage = template
    .replace(/<html lang="[^"]+"/, `<html lang="tr"`)
    .replace(/<title>[\s\S]*?<\/title>/i, () => `<title>404 — Sayfa Bulunamadı | flappsio</title>`)
    .replace(/<meta\s+name="description"[^>]*>/gi, "")
    .replace(/<meta\s+name="robots"[^>]*>/gi, "")
    .replace(/<link\s+rel="canonical"[^>]*>/gi, "")
    .replace(/<link\s+rel="alternate"\s+hreflang="[^"]+"[^>]*>/gi, "")
    .replace(/<meta\s+property="og:(title|description|url|type|locale|locale:alternate)"[^>]*>/gi, "")
    .replace("</head>", () => `\n    <meta name="robots" content="noindex, nofollow" />\n  </head>`)
    .replace(/<!-- prerendered-app:start -->[\s\S]*?<!-- prerendered-app:end -->/, () => `<!-- prerendered-app:start -->${notFoundHtml}<!-- prerendered-app:end -->`);
  await writeFile(join(outputDir, "404.html"), notFoundPage);
} finally {
  await rm(serverOutputDir, { recursive: true, force: true });
}
