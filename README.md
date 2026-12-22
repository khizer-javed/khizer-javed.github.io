# Portfolio of Khizer Javed Iqbal

Live at <https://khizer-javed.github.io/>. The repo is named `khizer-javed.github.io`, which is what makes GitHub serve it at the root.

A static site: Next.js (App Router), TypeScript and Tailwind, exported to plain files and served by GitHub Pages. There is no server and no contact form.

Four projects have a small working version on the home page: a supermarket till (sell with the internet cut), a market replay, a post composer and a ticket board. They run in the browser on made-up data. No animation library is used.

## Run it

You need Node 22.18 or newer.

```sh
npm ci
npm run dev        # http://localhost:3000/
npm run build      # writes the site to out/
npm run preview    # serves out/ at http://localhost:4173/
npm test           # the demo rules and the skill links
npm run lint
npm run typecheck  # run a build first on a fresh clone
npm run check      # run a build first
```

`npm run check` fails on a broken internal link or image, a share image that is not an absolute address, long dashes, a few banned words and lines, a phone number, a money total, a project that must not be listed, a demo without its "made-up data" label, or an outside link on an internal project. The exact patterns are in `scripts/check.mjs`.

## Edit content

| What | Where |
| --- | --- |
| Name, headline, contact links, about, experience, skills, more work | `src/data/profile.ts` |
| Projects and their case studies | `src/data/projects.ts` |
| Colours, type sizes and motion | `src/app/globals.css` |
| Which projects light up for a skill | the `stack` list of each project (see `src/data/used.ts` for second names) |
| Hero portrait | replace `assets-incoming/portrait.jpg`, then `npm run images` |
| CV | add `public/Khizer-Javed-Iqbal-CV.pdf` |
| Share image and search photo | add `public/headshot.jpg` (square) |

The CV and headshot are optional. Without them the site shows a note about the CV, and the share image shows the initials. The portrait is cut out of a flat cyan background (`#1cbcb4`), so a new one needs the same backdrop. The repo is public, so leave your phone number out of the CV. `npm run check` does not read PDFs, so check a new CV yourself.

## Add a project

1. Put the screenshots in `assets-incoming/` as JPG files. 1600 pixels wide or more is best.
2. In `scripts/images.mjs`, add the slug and the file names to `projects`. The first name is the cover.
3. Run `npm run images`.
4. Add an entry to `src/data/projects.ts`. TypeScript points out any field or image name that is wrong.

The page, the home card, the sitemap and the share image follow from that entry. Only write results you have measured. Never add screenshots that show real data from a client or employer.

## Demos

Each demo is two parts: the rules in `src/demos/<name>.ts`, a plain function with tests beside it, and the view in `src/components/demos/`.

To add one:

1. Write the rules and their tests in `src/demos/`.
2. Write the view in `src/components/demos/`. `useExample` plays a short example the first time it is seen, and not at all for visitors who asked for less motion.
3. Set `demo: "<name>"` on the project in `src/data/projects.ts` and add it to the `demos` map in `src/components/ProjectCard.tsx`.

`DemoFrame` adds the "made-up data" label and shows the cover picture when scripts are off, or when the demo breaks in an old browser. Use invented data only: no real names, branches or figures.

## Motion

Everything moves by CSS in `src/app/globals.css`. Give an element `data-enter="up"` (or `words`, `left`, `right`, `lift`, `pop`, `deal`, `sharpen`, `job`) and `Entrances.tsx` plays it once as it comes on screen. A page needs `<Entrances />` for that; the home page and the case studies have it. `Pointer.tsx` tells `.follow` and `.magnet` elements where the mouse is.

`data-motion` on the page is `full` or `calm`. It starts as what the device asks for, and the visitor can change it at the top of the home page or in the footer. Calm keeps soft fades only. Remote desktops usually ask for calm, so if nothing moves, press "Play the animations".

The hero and the menu bar together are one screen tall. The text goes first and the portrait takes the room that is left, so a longer intro makes the portrait smaller.

## Deploy

Push to `main`. The workflow in `.github/workflows/deploy.yml` tests, builds, checks and publishes. Other branches are built and checked only.

First time only: in the repo, open Settings, then Pages, and set Source to **GitHub Actions**.

## Move to a custom domain

1. Change `siteUrl` in `site.config.ts`, for example to `https://example.com`. Paths, canonical addresses, the sitemap and share images all follow.
2. Add a file `public/CNAME` containing just the domain.
3. Point the domain at GitHub Pages in your DNS settings, then set it under Settings, Pages.
4. Submit `/sitemap.xml` in Google Search Console.
