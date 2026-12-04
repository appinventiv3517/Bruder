# Bruder RV website revamp: UI prototype

A responsive, clickable prototype of the Bruder RV digital showroom. It uses Next.js (App Router), TypeScript, CSS modules and CSS variables. Pages are statically rendered, and the interactive parts (configurator, compare, enquiry and region) run as client components. There is no backend.

**All vehicles, ratings, option masses, prices and rules are demo data** (`lib/data.ts`). Tow results are provisional and are not a safety or legal certification.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

Production build:

```bash
npm run build && npm start
```

## Screens

| Route | Screen |
| --- | --- |
| `/` | Home: cinematic introduction, routes into the range and the configurator, region-aware |
| `/models` | Models and compare: filters, a quick towing guide, and a comparison of up to three models |
| `/models/[slug]` | Model detail template: story, engineering proof, specifications, configure and enquire |
| `/configure` | Configurator (primary): stage, option categories, rules, tow vehicle, live tow check, persistent bar, save and load |
| `/pillars/[slug]` | Pillar template for The Machines, Build & Tow, Engineering, The World, Ownership and Discover |
| `/enquire` | Lead capture: carries the model, build, tow vehicle, region, intent and time frame, with validation |
| `/notes` | Project notes: open questions, flags, missing assets and benchmark findings |

## Brand assets

The logo zip and the brand guide PDF were not in the repository when this was built, so the logo and photography render as labelled placeholders. To import them:

```bash
npm run import-assets -- "/path/to/New Bruder RV Brand Guidelines.pdf" /path/to/lOGO.zip
```

Then set the chosen paths in `lib/assets.ts`. The script never recolours the logo. It removes only the `#231F20` backdrop rectangle from the dark-background wordmark.

## Where things live

- `lib/data.ts`: demo models, options, regions and tow vehicles
- `lib/build.ts`: compatibility rules, totals, the tow check (demo method) and build codes
- `lib/assets.ts`: logo and image slots
- `app/configure/*`: the configurator

## Artifact build

The same pages also build as a single hash-routed page for hosting as a claude.ai artifact (routes such as `#configure` and `#model-exp-7`):

```bash
npm run build:artifact   # writes artifact/dist/{index.html, app.js, app.css}
```

`artifact/` holds the entry, a small hash router and shims for `next/link`, `next/navigation` and `next/image`. In this build the Save dialog shares the full build code rather than a link, because the artifact frame does not pass query strings.
