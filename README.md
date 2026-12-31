# ATS Resume Builder

A free, ATS-friendly resume / CV builder by [Turtlelime](https://www.turtlelime.com).
Type straight onto the page, pick a template and colours, and download a clean,
print-ready PDF. No sign-up, no server, and your data never leaves your device —
everything is saved in your browser's `localStorage`.

Live tool: https://turtlelime.github.io/ats-resume-builder/

> "ATS-friendly" means the single-column templates use a plain, selectable-text
> format that hiring software can usually read in order. No tool can guarantee
> that a resume passes any particular applicant tracking system. Sidebar,
> photo and gradient templates are design-first and may not parse as cleanly.

## Features

- **Edit on the page.** Every field on the CV is editable in place, with undo and redo.
- **Templates you can switch freely.** Clean, Classic Serif, Centred, Band,
  Sidebar and more. Switching never loses data.
- **Design controls.** Colour schemes and gradients, fonts, text size, spacing,
  margins, photo shape, paper size (A4 / Letter).
- **Sections your way.** Reorder, hide, or add custom sections.
- **Fits on one page.** A live page meter and a one-click "fit to one page".
- **CV check.** Rule-based tips before you download, computed locally.
- **PDF export** through the browser's print engine, so text stays selectable and sharp.
- **Import from Word.** Drop in an existing `.docx` resume; it is read in your
  browser and sorted into sections for you to check.
- **Works with AI assistants.** A public resume JSON format (`/llms.txt`,
  `/cv-schema.json`) lets ChatGPT, Claude and others fill in your CV.
- **Private by design.** No analytics or tracking scripts. The only external
  requests are to Google Fonts when you pick a font (see Fonts below).
- Dark mode, keyboard accessible, and usable on phones.

## Quick start

You need Node.js 22.17 or newer.

```bash
npm ci
npm run dev
```

Then open http://localhost:5173.

| Command           | What it does                                   |
| ----------------- | ---------------------------------------------- |
| `npm run dev`     | Start the dev server with hot reload           |
| `npm run build`   | Build the static site into `build/`            |
| `npm run preview` | Serve the production build locally             |
| `npm test`        | Run the test suite (Vitest)                    |

To build for a sub-path (like GitHub Pages), set `BASE_PATH`, e.g.
`BASE_PATH=/ats-resume-builder npm run build`.

## Tech stack

SvelteKit with Svelte 5, Tailwind CSS 3, Vite, and
`@sveltejs/adapter-static`. Every page is prerendered to static HTML; there is
no backend and there are zero runtime dependencies.

## Deploying

The output of `npm run build` is a plain static site, so any static host works
(GitHub Pages, Vercel, Netlify, …). Build command: `npm run build`, output
directory: `build`. For GitHub Pages under a repository sub-path, set
`BASE_PATH=/<repo-name>` at build time.

## Fonts

Fonts (Inter, Roboto, Lato, Poppins, Open Sans, Montserrat, IBM Plex Sans,
Space Grotesk, Merriweather, Playfair Display, EB Garamond, Source Serif 4)
are loaded on demand from Google Fonts and are **not** redistributed in this
repository. They are open-source families, mostly under the SIL Open Font
License 1.1 (OFL-1.1); see each family on Google Fonts for its exact licence.
Loading a font sends a request to Google Fonts.

## Licence and credit

MIT — see [LICENSE](LICENSE), kept unchanged from the original project.

www.turtlelime.com — Based on cv-builder by s1mpLyy and contributors, MIT
