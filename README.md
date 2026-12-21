# Portfolio of Khizer Javed Iqbal

Live at <https://khizer-javed.github.io/portfolio/>.

A static site: Next.js (App Router), TypeScript and Tailwind, exported to plain files and served by GitHub Pages. There is no server and no contact form.

## Run it

You need Node 22.18 or newer.

```sh
npm ci
npm run dev        # http://localhost:3000/portfolio/
npm run build      # writes the site to out/
npm run preview    # serves out/ at http://localhost:4173/portfolio/
npm run lint
npm run typecheck  # run a build first on a fresh clone
npm run check      # run a build first
```

`npm run check` fails on a broken internal link or image, a share image that is not an absolute address, long dashes, a few banned words, a phone number, or an outside link on an internal project.

## Edit content

| What | Where |
| --- | --- |
| Name, headline, contact links, about, experience, skills, more work | `src/data/profile.ts` |
| Projects and their case studies | `src/data/projects.ts` |
| Colours and type sizes | `src/app/globals.css` |
| CV | add `public/Khizer-Javed-Iqbal-CV.pdf` |
| Photo | add `public/headshot.jpg` (square) |

The CV and photo are optional. Without them the site shows a note about the CV and the initials in place of the photo. The repo is public, so leave your phone number out of the CV.

## Add a project

1. Put the screenshots in `assets-incoming/` as JPG files. 1600 pixels wide or more is best.
2. In `scripts/images.mjs`, add the slug and the file names to `projects`. The first name is the cover.
3. Run `npm run images`.
4. Add an entry to `src/data/projects.ts`. TypeScript points out any field or image name that is wrong.

The page, the home card, the sitemap and the share image follow from that entry. Only write results you have measured. Never add screenshots that show real data from a client or employer.

## Deploy

Push to `main`. The workflow in `.github/workflows/deploy.yml` builds, checks and publishes. Other branches are built and checked only.

First time only: in the repo, open Settings, then Pages, and set Source to **GitHub Actions**.

## Move to a custom domain

1. Change `siteUrl` in `site.config.ts`, for example to `https://example.com`. Paths, canonical addresses, the sitemap and share images all follow.
2. Add a file `public/CNAME` containing just the domain.
3. Point the domain at GitHub Pages in your DNS settings, then set it under Settings, Pages.
4. Submit `/sitemap.xml` in Google Search Console.
