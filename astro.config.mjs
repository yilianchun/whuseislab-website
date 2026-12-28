// @ts-check
import { readFileSync } from "node:fs";
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import { protectPhotos } from './scripts/protect-photos.mjs';

// Keep image dimensions local so builds never have to fetch remote lecture slides.
const sizes = JSON.parse(readFileSync(new URL("./src/data/resource-image-sizes.json", import.meta.url), "utf8"));

function resourceImages() {
  /** @param {import('hast').Root} tree @param {import('vfile').VFile} file */
  return (tree, file) => {
    if (!file.path?.match(/[/\\](?:content|i18n)[/\\]resources[/\\]/)) return;
    const chinese = /[/\\]content[/\\]resources[/\\]/.test(file.path);
    /** @param {import('hast').Root | import('hast').RootContent} node */
    const walk = (node) => {
      if (chinese && node.type === 'element' && node.tagName === 'a') {
        const href = String(node.properties.href);
        if (/^\/(?!\/|zh\/)/.test(href) && !href.split(/[?#]/)[0].includes('.')) {
          node.properties.href = '/zh' + href;
        }
      }
      if (node.type === 'element' && node.tagName === 'img') {
        node.properties.loading = 'lazy';
        node.properties.decoding = 'async';
        const size = sizes[String(node.properties.src)];
        if (size) [node.properties.width, node.properties.height] = size;
      }
      if ('children' in node) node.children.forEach(walk);
    };
    walk(tree);
  };
}

// https://astro.build/config
export default defineConfig({
  site: 'https://whuseislab.com',

  markdown: {
    processor: unified({ rehypePlugins: [resourceImages] })
  },

  vite: {
    plugins: [tailwindcss()]
  },

  integrations: [sitemap(), protectPhotos]
});
