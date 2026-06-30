import { defineConfig } from 'astro/config'
import react from '@astrojs/react'
import solid from '@astrojs/solid-js'
import mdx from '@astrojs/mdx'
import sitemap from '@astrojs/sitemap'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  site: 'https://noopal.my.id',
  integrations: [
    react(),
    solid({ include: ['**/*.solid.tsx', '**/*.solid.jsx'] }),
    mdx(),
    sitemap(),
  ],
  vite: { plugins: [tailwindcss()] },
})
