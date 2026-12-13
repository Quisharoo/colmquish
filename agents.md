# agents guide

- content lives once, in `<main id="content">` in `index.html`. a `<section data-cmd data-desc>` becomes a command, shortcut button and search result. an `<a data-open>` becomes an open and copy command. don't copy content into `terminal.js` or the readme.
- keep it plain html, css and javascript. no frameworks or build step.
- the link check workflow fails on broken links, including local assets.
- before opening a pr, try the page with and without javascript, on desktop and phone width.
