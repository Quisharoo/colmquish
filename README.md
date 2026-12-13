# colmquish

My personal site at colmquish.com, a terminal you can type into.

## use

Open [colmquish.com](https://colmquish.com/) and type `help`, or pick a command at the bottom. Tab completes, ↑ recalls the last command.

```sh
npm run serve   # then open http://localhost:8000
```

## how it works

The content lives once, in `<main id="content">` in [index.html](index.html). Without JavaScript that is the page. With it, [terminal.js](assets/js/terminal.js) turns each `<section data-cmd>` into a command, a shortcut and a search result, and each `<a data-open>` into an open and a copy command. Nothing is copied into the script or this readme, so there is nothing to keep in sync.

There is no build step and no framework: one HTML file, one stylesheet, one script.

## develop

Serve it, try it with and without JavaScript at desktop and phone width, then let the shared checks confirm the readme and every link:

```sh
npm run serve
node ../.github/check-repo.mjs .   # a clone of Quisharoo/.github beside this one
```

## license

MIT, see [LICENSE](LICENSE).
