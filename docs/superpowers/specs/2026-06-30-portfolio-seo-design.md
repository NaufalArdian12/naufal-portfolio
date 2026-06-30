# Portfolio SEO Design

## Objective

Improve the Astro portfolio so it is fully crawlable and indexable by Google, aligns with Google Search and Search Console best practices, and strengthens relevance for the branded keyword "Naufal Ardian" without changing the visual design or breaking existing behavior.

## Current State

The project already has public static routes, content-driven insight pages, and favicon assets. The main SEO gaps are structural:

- `astro.config.mjs` does not define `site`
- `@astrojs/sitemap` is installed but not enabled
- shared page metadata is limited to `title` and `description`
- routes do not consistently declare canonical URLs
- Open Graph and Twitter metadata are missing
- structured data is missing
- `robots.txt` is not present
- some route titles and descriptions are generic

There is no obvious `noindex` tag in the source, and the base layout already sets `lang="en"`.

## Scope

This work covers:

- Astro site configuration and sitemap generation
- robots.txt generation
- shared and route-specific SEO metadata
- Person JSON-LD structured data
- branded homepage copy improvements for crawlable relevance
- accessibility checks that affect crawlability and preview quality
- non-invasive performance checks related to SEO

This work does not include:

- visual redesign
- content strategy beyond lightweight copy adjustments needed for SEO
- analytics, Search Console verification tags, or server header changes outside the Astro app

## Approach

Use a centralized SEO layer in the shared base layout and pass route-specific overrides from pages.

This keeps the implementation small, reduces metadata drift, and fits the current codebase better than introducing a parallel SEO component or duplicating tags on every route.

## Information Architecture

### Shared Layout

`src/components/layouts/BaseLayout.astro` will become the single place that emits:

- title
- description
- canonical URL
- robots meta
- Open Graph tags
- Twitter Card tags
- favicon references
- JSON-LD script payloads

It will accept props for route-specific SEO values and compute sensible defaults from the configured site URL.

### Route Metadata

Routes will pass page-specific metadata into the shared layout:

- homepage
- projects listing page
- insights listing page
- insight detail pages

Dynamic insight pages will derive their title, description, canonical path, and social image from content frontmatter where available.

## Metadata Strategy

### Homepage

Homepage metadata will target the branded query clearly and naturally:

- title: `Naufal Ardian | Full Stack Developer`
- description: `Portfolio of Naufal Ardian, Full Stack Developer specializing in Next.js, Astro, Flutter, Laravel, PostgreSQL, UI/UX, and modern web technologies.`

Homepage body copy will include the relevant terms requested by the user in natural prose:

- Naufal Ardian
- Full Stack Developer
- Portfolio
- Software Engineer
- Next.js
- Astro
- Flutter
- Laravel
- PostgreSQL
- Indonesia

### Other Pages

Other public pages will receive unique titles and descriptions based on their role:

- projects index
- insights index
- each insight detail page

## Structured Data

Add a `Person` JSON-LD payload on the homepage with:

- `@context`
- `@type: Person`
- `name: Naufal Ardian`
- `url: https://noopal.my.id`
- `image`: use the public portrait image already present if suitable
- `jobTitle`: Full Stack Developer
- `sameAs`:
  - GitHub
  - LinkedIn
  - Instagram
  - Twitter/X
  - Dribbble

Public profiles to include:

- `https://github.com/NaufalArdian12`
- `https://linkedin.com/in/naufalardianr`
- `https://www.instagram.com/nopaallll___/`
- `https://x.com/nuopall`
- `https://dribbble.com/NaufalAR`

## Sitemap And Robots

Enable the Astro sitemap integration in `astro.config.mjs` using the production site URL.

Create `public/robots.txt` with:

```txt
User-agent: *
Allow: /

Sitemap: https://noopal.my.id/sitemap.xml
```

If the generated output uses a sitemap index instead of a single sitemap file, update the robots reference to match the actual generated artifact.

## Canonicals

Each public route will emit a canonical link built from the configured site URL plus the route path.

For dynamic insights, the canonical path will follow `/insights/<slug>`.

## Social Preview

Emit default social metadata across all pages:

- `og:type`
- `og:title`
- `og:description`
- `og:url`
- `og:image`
- `twitter:card`
- `twitter:title`
- `twitter:description`
- `twitter:image`

Use a stable default image from the existing public assets if there is no route-specific social image.

## Accessibility And Performance

Review the public pages for:

- heading hierarchy problems that materially affect semantics
- missing or weak image alt text
- unnecessary eager image loading
- unnecessary resource preloads

Keep fixes limited to items that affect crawlability, preview quality, or page performance.

## Verification

After implementation:

1. run a production build
2. confirm sitemap output exists in `dist`
3. confirm `robots.txt` exists in `dist`
4. inspect generated HTML for:
   - canonical links
   - meta descriptions
   - OG and Twitter tags
   - Person JSON-LD on the homepage
   - absence of `noindex`

## Files Expected To Change

- `astro.config.mjs`
- `src/components/layouts/BaseLayout.astro`
- `src/pages/index.astro`
- `src/pages/projects/index.astro`
- `src/pages/insights/index.astro`
- `src/pages/insights/[slug].astro`
- `src/components/sections/Hero.astro`
- `src/components/sections/About.astro`
- `public/robots.txt`

Additional route or content files may change if verification exposes missing metadata or accessibility issues.
