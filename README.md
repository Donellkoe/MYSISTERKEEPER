# WEAREOURSISTERSKEEPER

A responsive, community-style website built with plain HTML, CSS, and JavaScript. Open `index.html` directly in a modern browser, or serve this folder with any static web server.

The requested custom address is [https://waosk.com](https://waosk.com). It is not active yet because its DNS records do not currently resolve; the published site remains at https://donellkoe.github.io/MYSISTERKEEPER/ until DNS is ready.

The Home page is styled as a community mission poster, with the logo, impact areas, a gallery of bundled project photos, a mission description, and contact details. The Explore menu’s **Photos** button opens the full gallery; the editable video gallery remains on the Videos page.

## Editing the site

- Turn on **Developer mode** to add, edit, or remove pages, manage videos, and add or remove photos in the Photos gallery. Photos selected from your device are resized and stored in this browser only; they are not uploaded.
- Open **Explore → Sponsors** to add or remove sponsor names and logos in Developer mode. Uploaded logos are stored in this browser; to publish them for all visitors, add the logo files to the site assets.
- The original WAOSK logo is bundled at `assets/waosk-logo.png` and is the public default. In Developer mode, **Change logo** selects a browser-local override; uploaded replacements are not deployed to other visitors.
- The founder photo and project-gallery photos from the uploaded `public_html.zip` are bundled in `assets/community-founder.jpg` and `assets/community-projects/`; the old stock sample photos have been removed from the default gallery. Additional photos added in Developer mode remain local to that browser unless added to the site assets.
- The public Contact section includes the WAOSK email, phone, Johannesburg address, and weekday hours as bundled website defaults. Open **Contact** in Developer mode to edit these details in your browser; edits are local and do not update the deployed site.
- Page text, video links, appearance, and custom colors are stored in this browser using `localStorage`.
- The appearance automatically follows the device’s light/dark setting and updates when that setting changes. In Developer mode, **Customize colors** changes the accent and dark mode background; **Reset green, blue & white** restores the palette.
- Videos use YouTube links and play in an embedded player. Add a YouTube watch, share, embed, or Shorts URL.

Developer mode is available only when opening the site locally (`file://`) or on `localhost`; it is hidden on the public GitHub Pages site. This is a static front-end demo, not server-side authentication: edits are local to the current browser and are not shared across visitors.

## Custom domain DNS

At the domain provider, point the apex (`@`) to GitHub Pages using these A records:

- `185.199.108.153`
- `185.199.109.153`
- `185.199.110.153`
- `185.199.111.153`

Optionally add matching AAAA records for IPv6 and a `www` CNAME pointing to `donellkoe.github.io`. After DNS resolves, set `waosk.com` as the custom domain in the repository's Pages settings. DNS changes can take up to 24 hours to propagate.
