# WEAREOURSISTERSKEEPER

A responsive, community-style website built with plain HTML, CSS, and JavaScript. Open `index.html` directly in a modern browser, or serve this folder with any static web server.

The requested custom address is [https://waosk.com](https://waosk.com). It is not active yet because its DNS records do not currently resolve; the published site remains at https://donellkoe.github.io/MYSISTERKEEPER/ until DNS is ready.

## Search-engine discovery

The public site allows crawling, advertises `sitemap.xml` in `robots.txt`, and includes a canonical URL, descriptive metadata, and organization structured data. Search engines control their own crawl and indexing schedules, so inclusion or ranking cannot be guaranteed. If the custom domain is activated, update the canonical and sitemap URLs to that domain.

The Home page is styled as a community mission poster, with the logo, impact areas, a gallery of bundled project photos, a mission description, and contact details. The Explore menu’s **Photos** button opens the full gallery; the editable video gallery remains on the Videos page.

## Editing the site

- Turn on **Developer mode** to add, edit, or remove pages, manage videos, and add or remove photos in the Photos gallery. Selected photos are resized and stored in this browser until you publish an update.
- Open **Explore → Sponsors** to add or remove sponsor names and logos in Developer mode. Sponsor uploads are stored in this browser until you publish an update.
- To publish local edits, enable Developer mode, select **Export to publish**, then run `publish-site.cmd` from the project folder and choose the downloaded update file. The helper validates the update, checks that the current branch is the GitHub Pages source branch, and asks for confirmation before committing and pushing; GitHub CLI and Git authentication must be configured on the computer.
- The original WAOSK logo is bundled at `assets/waosk-logo.png` and is the public default. **Change logo** selects a browser-local override, which is included when you publish an update.
- The founder photo and project-gallery photos from the uploaded `public_html.zip` are bundled in `assets/community-founder.jpg` and `assets/community-projects/`; the old stock sample photos have been removed from the default gallery. Additional photos added in Developer mode are included when you publish an update.
- The public Contact section includes the WAOSK email, phone, Johannesburg address, and weekday hours as bundled website defaults. Open **Contact** in Developer mode to edit the details locally; publish an update to share them with visitors.
- Page text, video links, appearance, and custom colors are stored in this browser using `localStorage` and included when you publish an update.
- The appearance automatically follows the device’s light/dark setting and updates when that setting changes. In Developer mode, **Customize colors** changes the accent and dark mode background; **Reset green, blue & white** restores the palette.
- Videos use YouTube links and play in an embedded player. Add a YouTube watch, share, embed, or Shorts URL.

Developer mode is available only when opening the site locally (`file://`) or on `localhost`; it is hidden on the public GitHub Pages site. Browser edits are local until exported and published with the helper; the website never stores GitHub credentials.

## Custom domain DNS

At the domain provider, point the apex (`@`) to GitHub Pages using these A records:

- `185.199.108.153`
- `185.199.109.153`
- `185.199.110.153`
- `185.199.111.153`

Optionally add matching AAAA records for IPv6 and a `www` CNAME pointing to `donellkoe.github.io`. After DNS resolves, set `waosk.com` as the custom domain in the repository's Pages settings. DNS changes can take up to 24 hours to propagate.
