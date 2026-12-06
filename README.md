# Solaris portfolio

The Solaris portfolio site: every project as a case study with a live demo you can try as each role.
Built with [Astro](https://astro.build) (static output, no client framework), published to GitHub Pages
at <https://solaris-automate.github.io/>.

- Bahasa Indonesia at `/` (the default), English at `/en/`. Old `/id/...` links redirect to the root.
- Case studies at `/work/<slug>/`, demos at `/demos/<slug>/`
- No tracking, no cookies, no third-party requests

## Add a project

A project arrives as an **export folder**, made by running Prompt 1 in that project's own repo. The
export format is the contract: adding a project is "drop in the folder, rebuild". No code changes.

1. **Run Prompt 1 in the project's repo.** It writes an export folder:

   ```
   <export>/
     project.json      metadata: the contract, see schema/project.mjs
     CASE_STUDY.md     the long-form case study
     demo/             the built demo (static files, works under /demos/<slug>/)
     screenshots/      desktop and phone PNG/JPG named in project.json
     assets/           optional
     EXPORT_NOTES.md   what is faked, what was anonymised, the "never ship" list
   ```

2. **Drop it in** with the sync script (one export, or a folder of exports):

   ```sh
   npm run sync -- "E:/Github Repo/portfolio-exports/my-new-project"
   ```

   It validates `project.json` first and then copies:

   | From the export | To |
   |---|---|
   | `project.json`, `CASE_STUDY.md`, `screenshots/`, `assets/` (and optional `project.id.json`, `CASE_STUDY.id.md`) | `content/projects/<slug>/` |
   | the folder holding `demo.entry` (`demo/`, or e.g. `demo/app/`), byte for byte | `public/demos/<slug>/` |

   `EXPORT_NOTES.md`, build scripts and fixtures outside the demo's entry folder are **not** copied:
   this repo is public.

3. **Rebuild and check:**

   ```sh
   npm run build      # validates every project, then builds into dist/
   npm run preview    # http://localhost:4321/
   npm run scan -- --exports "E:/Github Repo/portfolio-exports"   # privacy scan, see below
   ```

4. **Commit and push to `main`.** GitHub Actions builds and deploys.

To remove a project, delete `content/projects/<slug>/` and `public/demos/<slug>/`.

### What the build checks

`npm run build` runs `scripts/validate.mjs` first. A project that breaks the contract stops the build
with a message naming the file and every field at fault, for example:

```
FAIL
content/projects/my-new-project/project.json
  - tagline: is missing
  - demo.personas.1: "teacher" is not one of personas[].id (admin, parent)
  - screenshots.3.file: screenshots/parent-phone.png does not exist
```

It also checks that the slug matches its folder, that every screenshot and persona exists, that the
demo is in `public/demos/<slug>/`, and that a demo built with an absolute base path was built for
`/demos/<slug>/`.

Values still marked **"TODO confirm"** (outcomes, role, duration) are listed as notes and **hidden from
the site**. To refuse them instead, build with `STRICT=1 npm run build`.

### Optional fields the site understands

| Field | Effect |
|---|---|
| `featured: false` | Keep the project off the home page (it stays on /work) |
| `order: <number>` | Sort order, lowest first (default: newest year first) |
| `stackTags: [...]` | The short stack chips and filter values (default: read from `stack`) |
| `demo.personas[].query` | Opens the demo straight into that role, e.g. `"?as=admin"`. Without it, the role button opens the demo's own picker |
| `demo.languageQuery` containing `lang=` | The site adds `&lang=en` or `&lang=id` to match the page |
| `project.id.json` | Indonesian overrides for any text field (tagline, summary, problem, outcomes, features, personas, captions…) |
| `CASE_STUDY.id.md` | The Indonesian case study. Without it, Indonesian pages show the English one with a note |

Phone or desktop is decided by each screenshot's shape (taller than wide = phone). The first screenshot
in the list, with the project name, becomes the project's Open Graph image.

## Privacy scan

Before publishing, scan the built site and everything that will be committed:

```sh
npm run scan -- --exports "E:/Github Repo/portfolio-exports" --terms "D:/private/never-ship.txt"
```

It reports emails, Indonesian phone numbers, digit runs of 10 or more, export folder names (often the
client's or the app's internal name) and any term in your private `--terms` file (one per line, or
`/regex/`). It sorts findings into **needs a look** and **expected** (the invented data each export
documents, the site's own address, library constants in minified demo code). Keep the terms file
**outside this repo**.

## Editing the site

- Site copy, both languages: `src/i18n/ui.ts` (the About page text is a draft: check it says only what is true)
- Pages: `src/views/` (one view per page, rendered for both languages from `src/pages/`)
- Design tokens: `src/styles/global.css`; project tints are derived in `src/lib/color.ts` so every
  project colour passes WCAG AA in light and dark mode
- The export contract: `schema/project.mjs`

## Deploy

`.github/workflows/deploy.yml` builds and deploys on every push to `main`. One-time setup: in the repo's
**Settings → Pages → Build and deployment → Source**, choose **GitHub Actions**.

The site is a user/org page, so it is served from `/`. For a project page (e.g. `/portfolio/`), set
`SITE_BASE: /portfolio/` in the workflow. Demos built with relative paths keep working; a demo built with
an absolute base (the yoga demo is) must be re-exported for `/portfolio/demos/<slug>/`, and the build
will say so.

The legacy pages `privacy.html`, `terms.html`, `data-deletion.html` and `onboarding.html` are served
unchanged from `public/` at their old URLs.

## Commands

| Command | |
|---|---|
| `npm run sync -- <path>` | Copy one export or a folder of exports into the site |
| `npm run validate` | Check every project against the contract |
| `npm run build` | Validate, then build to `dist/` |
| `npm run preview` | Serve `dist/` locally |
| `npm run scan -- --exports <path>` | Privacy scan |
