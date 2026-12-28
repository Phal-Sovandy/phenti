# Contributing to PhenTi

Corrections are as welcome as code, especially from people who know the places.

## Report something

[Open an issue](https://github.com/Phal-Sovandy/phenti/issues/new/choose) for a bug, a wrong fact or a place that is missing.

## Change something

1. Fork the repository and make a branch.
2. Run `npm install`, then `npm run dev`. You need Node.js 22.19 or newer.
3. Make the change. The README says which file holds what.
4. Run `npm run lint`, `npm test` and `npm run build`.
5. Open a pull request. Add a screenshot if it changes how something looks.

## Add a place

Places are in `src/data/places.js`; copy one that is similar. Please make sure that:

- the facts have a source, which you name in the pull request
- the Khmer name is checked by someone who reads Khmer
- the text is in your own words
- the photos are on Wikimedia Commons, under a free licence
- no photo is mainly of a modern statue, monument or building, because its maker can have rights in Cambodia; set
  `showIllustration: true` and choose a drawing instead
- travel warnings come from an official source

`projectToMap()` in `src/lib/projection.js` turns longitude and latitude into a position on the map, and
`npm test` checks every place.

## Good to know

- Test at phone size too.
- Keep the credits in the About page. Some licences require them.
- Contributions are shared under the [MIT License](LICENSE).
- Everyone follows the [Code of Conduct](CODE_OF_CONDUCT.md).
