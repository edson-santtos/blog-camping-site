// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { unified } from "@astrojs/markdown-remark";
import rehypeSlug from "rehype-slug";
import { siteConfig } from "./src/config/site.ts";
import { codeThemes, codeDefaultColor } from "./src/config/code.ts";
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import mdx from "@astrojs/mdx";

const shikiConfig = /** @type {const} */ ({
  themes: codeThemes,
  defaultColor: codeDefaultColor,
});

/**
 * lastmod por post = (updatedDate ?? date) do frontmatter. Nunca inventa data:
 * se o post não tem updatedDate, usa a data de publicação. Lido do disco para
 * o serialize do sitemap não depender do content layer durante o build.
 */
function readPostLastmod() {
  const dir = fileURLToPath(new URL("./src/content/posts/", import.meta.url));
  /** @type {Record<string, string>} */
  const map = {};
  for (const slug of readdirSync(dir)) {
    const mdxPath = join(dir, slug, "index.mdx");
    if (!existsSync(mdxPath)) continue;
    const frontmatter = readFileSync(mdxPath, "utf8").split("---")[1] ?? "";
    const date = frontmatter.match(/^date:\s*(.+)$/m)?.[1]?.trim();
    const updated = frontmatter.match(/^updatedDate:\s*(.+)$/m)?.[1]?.trim();
    if (date) map[slug] = updated ?? date;
  }
  return map;
}
const postLastmod = readPostLastmod();

export default defineConfig({
  site: siteConfig.siteUrl,
  integrations: [
    sitemap({
      filter: (page) =>
        ![
          "/search/",
          "/author/",
          "/contato/obrigado/",
          "/rss/",
          "/categories/",
          "/posts/",
          "/category/dormir/",
          "/category/energia-e-iluminacao/",
          "/category/mochilas-e-transporte/",
        ]
          .map((path) => new URL(path, siteConfig.siteUrl).toString())
          .includes(page),
      serialize: (item) => {
        const match = item.url.match(/\/post\/([^/]+)\//);
        if (match && postLastmod[match[1]]) {
          item.lastmod = new Date(postLastmod[match[1]]).toISOString();
        }
        return item;
      },
    }),
    mdx(),
  ],
  markdown: {
    processor: unified({
      rehypePlugins: [rehypeSlug],
    }),
    shikiConfig,
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
