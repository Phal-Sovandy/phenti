# PhenTi (ផែនទី)

[![Checks](https://github.com/Phal-Sovandy/phenti/actions/workflows/ci.yml/badge.svg)](https://github.com/Phal-Sovandy/phenti/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/code-MIT-1e7145.svg)](LICENSE)

Cambodia above the clouds: an interactive map of places to visit, made with React and Three.js.
The name is Khmer for “map”.

**[Open the map](https://phenti.vercel.app)**

![The whole map: Cambodia between clouds, with temple models and coloured pins](docs/map.jpg)

- 46 temples, islands, forests and towns, with photos, highlights and travel notes
- Clouds that move, planes and birds that dive through them, and boats on the water
- Search, filters, and saved places that stay in your browser
- Works on desktop and phone, with no account, cookies or tracking

| A place | On a phone |
| --- | --- |
| ![Angkor Wat open beside the map](docs/place.jpg) | <img src="docs/phone.jpg" alt="The map on a phone" width="220"> |

This is a hobby project, not an official guide. Check important details and travel advice before you go.

## Start

You need Node.js 22.12 or newer.

```bash
npm install
npm run dev      # opens a local server and reloads when you save
npm test         # checks the data, marker layout and flight rules
npm run lint
npm run build    # writes the finished site to dist/
```

## Put your own copy online with Vercel

1. Fork this repository.
2. In Vercel, choose Add New > Project and import the fork. `vercel.json` has the settings.
3. Every push to `main` now publishes the site, and every pull request gets its own preview.

Without GitHub, run `npx vercel --prod` in this folder. The build also works on any other static host.

## Common changes

| I want to… | Edit |
| --- | --- |
| Add or change a place | `src/data/places.js` |
| Change how often things fly, their size or speed | `src/data/flyers.js` |
| Change how often planes and birds dive through the clouds | `DIVES` in `src/data/flyers.js` |
| Change how many boats and ships there are, their size or speed | `src/data/boats.js` |
| Change the welcome window | `src/components/Welcome.jsx`, its photos in `src/data/welcome.js` |
| Set up the suggestion form | `worker/README.md`, `src/data/suggestions.js` |
| Add a category | `src/data/categories.js`, its colour in `src/styles/global.css`, its icon in `src/components/CategoryIcon.jsx` |
| Update the travel advice date | `src/data/travelAdvice.js` |
| Change colours or fonts | `src/styles/global.css` |
| Change the colour grading, sunlight, smoke, cloud speed or particles | `src/data/look.js` |
| Change the clouds | `src/components/map/cloudShape.glsl` (shape, wind), `clouds.frag.glsl` (light, smoke) |
| Replace a plane or bird | `public/models/*.glb` (opens in Blender) |

A new place needs its position on the map picture. Start from its longitude and latitude with
`projectToMap()` in `src/lib/projection.js`, then run `npm test`, which checks every place.

## How it fits together

```
src/
  data/         places, categories, flyers, boats, look: content you edit
  store/        what the visitor chose (Zustand)
  lib/          plain JavaScript without React: map position, marker layout, flight and boat rules
  hooks/        gestures, page address, photos, camera
  components/
    MapStage      stacks the three layers below
    map/          Three.js canvas: graded land tiles, boats, clouds, sunlight and particles
    markers/      temple models and pins, as normal buttons
    flyers/       Three.js canvas above the markers: 3D planes and birds
    controls/     title, search, filters, zoom buttons, list of places
    panel/        details, gallery, about
worker/         Cloudflare backend for the suggestion form
public/
  map/          the land picture, cut into tiles for three zoom levels, and the cloud images
  models/       planes and birds
  monuments/    pictures of the temple models
```

Four things worth knowing:

- **The map position is not React state.** It changes on every frame, so it lives in
  `lib/mapView.js`. Components subscribe to it and move things directly.
- **There are two canvases,** because the birds and planes must pass above the markers,
  which are HTML buttons between the canvases.
- **Both canvases know the shape of the clouds.** `cloudShape.glsl` and `cloudUniforms.js` are shared,
  so a bird under the clouds is hidden by exactly the cloud that is drawn below it.
- **The land is a finished picture,** not a 3D mesh. It was rendered from real elevation data
  outside this project, so changing the terrain itself means replacing `public/map`.

## Bird models

Each bird rests in its gliding pose and has six morph targets (`flap0` to `flap5`) that make one
wing beat. A replacement model needs the nose along +x, up along +y and wings 1 unit wide.

## Contributing

Corrections, new places and code are welcome: see [CONTRIBUTING.md](CONTRIBUTING.md) and the
[Code of Conduct](CODE_OF_CONDUCT.md). Report security problems [privately](SECURITY.md).

## Licence and credits

The code is under the [MIT License](LICENSE). The map data, photos, fonts and logos keep their own terms, listed in
[CREDITS.md](CREDITS.md). OpenStreetMap requires its credit in the About page, so keep it there. Check the terms of
Viewfinder Panoramas before using the site commercially.

Made by [Phal Sovandy](https://github.com/Phal-Sovandy) with Claude, out of boredom.
