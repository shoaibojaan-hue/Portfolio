# Shoaib Ahmed’s portfolio

The site runs directly from the repository root. GitHub Pages uses the existing static workflow. No build step or API key is needed to view the portfolio.

## Local preview

Run `python -m http.server 5501 --bind 127.0.0.1` in the repository root and open [the local site](http://127.0.0.1:5501/). Opening the HTML directly from disk prevents the browser from loading the JSON files.

## Updating the site

- Edit the page copy, links, channel ribbon and prices in `index.html`. The shared layout is in `style.css` and the interactive sections have their own CSS and JavaScript files.
- `gallery.js` lists the numbered originals, display names and cover order. The video links and cached YouTube artwork come from `data/thumbnails.json`.
- `data/reviews.json` holds the client quotes, star ratings and sources. Each review references an ID in `data/channels.json`.
- The smaller WebP files in `assets/previews/` are derived from the originals. After replacing a source image, regenerate the previews with `node scripts/build-previews.cjs`. This optional tool uses Sharp, which can be installed locally with `npm install --no-save --no-package-lock sharp@0.35.6`. Include the regenerated previews with the site.
- Keep asset names and capitalisation identical on disk and in links. Update the corresponding version query in `index.html` when changing cached CSS or JavaScript for a release.

## Checks

Run the local checks after editing the gallery, contact details, reviews or controls.

```sh
node scripts/test-portfolio.cjs
node scripts/test-visibility.cjs
node scripts/test-creative-stack.cjs
```
