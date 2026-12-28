# PhenTi (ផែនទី)

[![Checks](https://github.com/Phal-Sovandy/phenti/actions/workflows/ci.yml/badge.svg)](https://github.com/Phal-Sovandy/phenti/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/code-MIT-1e7145.svg)](LICENSE)

Cambodia above the clouds: an interactive map of 46 temples, islands, forests and towns to visit.
PhenTi is Khmer for “map”.

**[Open the map](https://phenti.vercel.app)**

![The whole map: Cambodia between clouds, with temple models and coloured pins](docs/map.jpg)

| A place | On a phone |
| --- | --- |
| ![Angkor Wat open beside the map](docs/place.jpg) | <img src="docs/phone.jpg" alt="The map on a phone" width="220"> |

This is a hobby project, not an official guide. Check important details and travel advice before you go.

## What you can do

- **Explore the map.** Drag, zoom and choose a temple model, pin or dot. Small places are dots until you zoom in.
- **Watch it move.** Clouds drift, planes and birds dive through them, and boats and ships cross the water.
- **Read about a place.** Each one has photos or a drawing, highlights, the best time to go, how to get there and a
  Google Maps link. Every place has its own address to share, such as `#angkor-wat`.
- **Scroll through cards** instead of the map, if you prefer.
- **Find places** by search, category and province.
- **Save places.** They stay in your browser. There is no account, and no cookies or tracking.
- **Suggest** a new place, a correction or an idea with the form on the site.

It works on desktop and phone.

## Run it on your computer

You need [Git](https://git-scm.com) and [Node.js](https://nodejs.org) 22.19 or newer.

```bash
git clone https://github.com/Phal-Sovandy/phenti.git
cd phenti
npm install
npm run dev
```

Open the address it prints, usually http://localhost:5173. The page updates when you save a file. The place photos come
from Wikimedia Commons, so they need an internet connection.

### The suggestion form

The map works without this part. To send suggestions from your local copy, run the backend in a second terminal:

```bash
cd worker
npm install
npm run dev
```

No account or key is needed. It runs on http://localhost:8787, and what you send stays on your computer. To see it, run
this in `worker`:

```bash
npx wrangler d1 execute phenti --local --command "SELECT * FROM suggestions"
```

The form only accepts requests from `http://localhost:5173`, so the map has to run on that address.

### Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the site and reloads it when you save |
| `npm test` | Checks the places, filters, marker layout, flights and suggestion backend |
| `npm run lint` | Looks for mistakes in the code |
| `npm run build` | Writes the finished site to `dist/` |
| `npm run preview` | Shows the finished site from `dist/` |

## How it is made

| Part | Made with |
| --- | --- |
| Interface | React, Zustand and CSS Modules, built with Vite |
| Land, clouds, boats, planes and birds | Three.js, through React Three Fiber, and GLSL shaders |
| Suggestion form | Cloudflare Workers, D1 and Turnstile |
| Tests | Vitest |

```
src/
  data/         places, provinces, categories, flyers, boats, look: content you edit
  store/        what the visitor chose
  lib/          plain JavaScript without React: map position, marker layout, flight and boat rules
  hooks/        gestures, page address, photos, camera
  components/
    MapStage      the map: stacks the next three layers
    map/          Three.js canvas: land, boats, clouds, sunlight and particles
    markers/      temple models and pins, as normal buttons
    flyers/       Three.js canvas above the markers: planes and birds
    CardsView     the other view: all places as cards
    controls/     logo, search, filters, view switch, zoom buttons, row of places
    panel/        details, gallery, about
    Welcome       the window for new visitors
    Suggest       the suggestion form
public/
  map/          the land picture, cut into tiles for three zoom levels, and the cloud images
  models/       planes and birds
  monuments/    pictures of the temple models
worker/         the backend of the suggestion form
tests/
```

Four things worth knowing:

- **The map position is not React state.** It changes on every frame, so it lives in `lib/mapView.js`. Components
  subscribe to it and move things directly.
- **There are two canvases,** because birds and planes must pass above the markers, which are HTML buttons.
- **Both canvases know the shape of the clouds.** They share `cloudShape.glsl` and `cloudUniforms.js`, so a bird under
  the clouds is hidden by exactly the cloud you see.
- **The land is a finished picture,** not a 3D mesh. It was rendered from real elevation data outside this project, so
  changing the terrain means replacing `public/map`.

## Change something

| I want to… | Edit |
| --- | --- |
| Add or change a place | `src/data/places.js` |
| Add a category | `src/data/categories.js`, its colour in `src/styles/global.css`, its icon in `src/components/CategoryIcon.jsx` |
| Change planes and birds | `src/data/flyers.js` (how many, size, speed, dives), `public/models/*.glb` (the models) |
| Change boats and ships | `src/data/boats.js` |
| Change light, colour grading, smoke, cloud speed or particles | `src/data/look.js` |
| Change the shape of the clouds | `src/components/map/cloudShape.glsl`, `clouds.frag.glsl` |
| Change colours or fonts | `src/styles/global.css` |
| Change the welcome window | `src/components/Welcome.jsx`, `src/data/welcome.js` |
| Update the travel advice date | `src/data/travelAdvice.js` |

A new place needs a position on the map picture. `projectToMap()` in `src/lib/projection.js` works it out from longitude
and latitude. Then run `npm test`, which checks every place.

A new bird model needs its nose along +x, up along +y, wings 1 unit wide, and six morph targets (`flap0` to `flap5`)
that make one wing beat.

## Contributing

Corrections, new places and code are welcome: see [CONTRIBUTING.md](CONTRIBUTING.md) and the
[Code of Conduct](CODE_OF_CONDUCT.md). If something is broken,
[open an issue](https://github.com/Phal-Sovandy/phenti/issues/new/choose). Report security problems
[privately](SECURITY.md).

## Texts, licence and credits

The texts about the places were written with Claude, an AI, from web searches and public pages, so they can contain
mistakes.

The code is under the [MIT License](LICENSE). The map data, photos, fonts and logos keep their own terms, listed in
[CREDITS.md](CREDITS.md). Keep the credits in the About page: some licences, such as OpenStreetMap’s, require them. Check
the terms of Viewfinder Panoramas and the river data before any commercial use.

Made by [Phal Sovandy](https://github.com/Phal-Sovandy) with Claude, out of boredom.
