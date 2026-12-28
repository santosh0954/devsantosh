# Santosh Jha: portfolio (classic desktop)

A light site in the style of a classic computer desktop: a home page, a Tools page and a Games page. Plain HTML, CSS and scripts: no build step, nothing to install.

- **See it:** open `index.html` in a browser.
- **Publish it:** upload the three `.html` files, the `.css` and `.js` files, `robots.txt`, `llms.txt`, `LICENSE.txt`, and the `assets/`, `games/` and `lib/` folders to any web host. `robots.txt` must sit at the root of the domain.
- **Once it has an address:** add a canonical link, `og:url` and `og:image` to each page and `url` to the JSON-LD in `index.html`, create `sitemap.xml`, name it in `robots.txt`, and submit it in Google Search Console.
- **Change the words:** they are all in `index.html`. The years of experience count by themselves from `data-since`.
- **Replace a placeholder with a real screenshot:** save it in `assets/`, for example `hotel.webp` at 1200 × 720. In `index.html`, replace the `<svg>` in that window with `<img src="assets/hotel.webp" width="600" height="360" alt="What it shows" loading="lazy">`, and delete the "Placeholder drawing" line below it. Use invented patient and customer data in screenshots.
- **Change the colours:** they are at the top of `style.css`, once for light and once for dark.
- **Tools:** all four are in `tools.js`. They work in the browser, so no file is uploaded.
- **Games:** `games/arcade.js` is the shell (menu, keys, touch, sound, best scores), `games/world.js` the shared 3D set-up, and each game has its own file. Best scores stay in the visitor's browser. The cover pictures in `assets/games/` are captures of the games.
- **Libraries in `lib/`:** three.js 0.188 (MIT), pdf-lib 1.17.1 (MIT) and PDF.js 4.10.38 (Apache 2.0). Each loads only when a tool or game needs it. Their licence texts are in `lib/LICENSES.txt`; keep that file with them.
- **Skill icons:** they are written straight into `index.html`, in the "What I work with" section. Logos come from [Simple Icons](https://simpleicons.org) (CC0); copy a logo's `<path>` from there to add a skill, and change the item count below. The logos remain trademarks of their owners.
