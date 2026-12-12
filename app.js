(() => {
  "use strict";

  const privateEditorHost = location.protocol === "file:" || ["localhost", "127.0.0.1", "[::1]", "::1"].includes(location.hostname) || location.hostname.endsWith(".localhost");
  if (privateEditorHost) document.body.classList.add("private-editor-available");

  const STORAGE_KEY = "mysisterskeeper-site-v1";
  const bundledLogoPath = "assets/waosk-logo.png";
  const bundledPhotoPath = "assets/community-founder.jpg";
  const legacyBundledPhotoPaths = new Set(["assets/community-founder.png"]);
  const bundledProjectPhotoPaths = [
    ...Array.from({ length: 6 }, (_, index) => `assets/community-projects/project-${index + 1}.jpg`),
    ...Array.from({ length: 13 }, (_, index) => `assets/community-projects/p${index + 7}.jpeg`),
    ...Array.from({ length: 15 }, (_, index) => `assets/community-projects/p${index + 33}.jpeg`)
  ];
  const bundledAssetPaths = new Set([bundledLogoPath, bundledPhotoPath, ...bundledProjectPhotoPaths]);
  const legacySamplePhotoUrls = new Set([
    "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=960&q=80",
    "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=960&q=80",
    "https://images.unsplash.com/photo-1511988617509-a57c8a288659?auto=format&fit=crop&w=960&q=80",
    "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=960&q=80",
    "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=960&q=80"
  ]);
  const systemColorScheme = window.matchMedia("(prefers-color-scheme: dark)");
  const baseState = {
    appearance: "system",
    contactDefaultsVersion: 1,
    photoDefaultsVersion: 1,
    colors: { gold: "#1d5ca6", background: "#0c2645" },
    logo: "",
    pages: [
      { id: "home", title: "Home", icon: "⌂", description: "A place to land, connect, and find your people.", content: "", kind: "home" },
      { id: "story", title: "Our story", icon: "✧", description: "The heart behind WEAREOURSISTERSKEEPER.", content: "WEAREOURSISTERSKEEPER began with a simple belief: every woman deserves a place where she can be fully herself and still feel held. We are a community built on care, courage, and the everyday ways we show up for one another.\n\nThis is your space to share what is real, celebrate how far you have come, and remind someone else that they are not alone.", kind: "content" },
      { id: "community", title: "Community", icon: "♡", description: "Find your circle and meet the women who get it.", content: "Connection starts with a hello. Explore our circles, join a conversation, or create a little room for someone new.", kind: "community" },
      { id: "photos", title: "Photos", icon: "▧", description: "Little moments, lasting memories. Shared together.", content: "", kind: "photos" },
      { id: "videos", title: "Videos", icon: "▷", description: "Stories, conversations, and little reminders for the journey.", content: "", kind: "videos" },
      { id: "events", title: "Gatherings", icon: "✳", description: "Make time for connection, online and in your neighborhood.", content: "", kind: "events" },
      { id: "contact", title: "Contact", icon: "✉", description: "We’d love to hear from you.", content: "", kind: "contact" },
      { id: "about", title: "About us", icon: "◌", description: "What we believe, and how to be part of it.", content: "We believe sisterhood is something we practice. In the listening, the checking in, the shared laughter, and the kindness we give ourselves along the way.\n\nWEAREOURSISTERSKEEPER is a welcoming community for women to connect, learn, and grow together. Come as you are. There is room for you here.", kind: "content" }
    ],
    contact: {
      message: "Have a question, idea, or collaboration in mind? We’d love to hear from you.",
      email: "info@waosk.co.za",
      phone: "+27 69 150 1046",
      location: "30 Bauhinia Street, Eldorado Park, Extension 3, Johannesburg, South Africa, 1813",
      availability: "Monday–Friday, 08:30 AM–16:30 PM"
    },
    videos: [
      { id: "video-1", title: "Give yourself the same grace", description: "A gentle reminder that you are allowed to be a work in progress.", url: "https://www.youtube.com/watch?v=ysz5S6PUM-U", duration: "03:24", views: "1.2k views" },
      { id: "video-2", title: "The power of showing up", description: "Small moments of care can change everything. A conversation about being there.", url: "https://www.youtube.com/watch?v=ScMzIvxBSi4", duration: "06:18", views: "842 views" },
      { id: "video-3", title: "A note for your heart", description: "Take a breath, take what you need, and remember you belong.", url: "https://www.youtube.com/watch?v=jfKfPfyJRdk", duration: "02:06", views: "2.1k views" }
    ],
    sponsors: [],
    photos: [
      { id: "photo-founder", url: bundledPhotoPath, caption: "Founder" },
      ...bundledProjectPhotoPaths.map((url, index) => ({
        id: `project-photo-${index + 1}`,
        url,
        caption: `Community project ${index + 1}`
      }))
    ]
  };
  const publishedState = window.WAOSK_PUBLISHED_STATE;
  const defaultState = publishedState && Array.isArray(publishedState.pages) && Array.isArray(publishedState.videos)
    ? {
        ...baseState,
        ...publishedState,
        colors: { ...baseState.colors, ...(publishedState.colors || {}) },
        contact: { ...baseState.contact, ...(publishedState.contact || {}) }
      }
    : baseState;
  const iconByKind = { page: "✦", content: "✧", community: "♡", events: "✳", videos: "▷", contact: "✉", photos: "▧" };
  const maxPhotoCount = 12;
  const maxSponsorCount = 12;
  const maxPhotoFileSize = 12 * 1024 * 1024;
  const maxCompressedPhotoSize = 250 * 1024;
  const photoCompressionQualities = [0.82, 0.74, 0.66, 0.58, 0.5, 0.42];
  const communityCards = [
    { icon: "🍲", title: "Feeding Scheme", text: "Nourishing our community through food support and shared care.", actionLabel: "Contact us", actionTarget: "contact" },
    { icon: "✿", title: "Growing Together", text: "A gentle space for goals, new beginnings, and becoming who you want to be." },
    { icon: "♡", title: "Care Circle", text: "For the days when you need a little extra support—and the days you can offer it." },
    { icon: "✧", title: "Mothers & More", text: "Real talk, shared wisdom, and connection through every season of caregiving." }
  ];
  const events = [
    { daysAhead: 9, title: "Sisterhood Sunday", time: "Online · 11:00 AM", note: "A slow morning check-in, a little reflection, and a lot of care." },
    { daysAhead: 13, title: "Tea & real talk", time: "Community room · 6:30 PM", note: "Bring a cup of something warm and whatever is on your mind." },
    { daysAhead: 18, title: "A fresh start workshop", time: "Online · 7:00 PM", note: "Make space for what you want to grow next." }
  ];

  const clone = (value) => JSON.parse(JSON.stringify(value));
  let state = loadState();
  let activePageId = "home";
  let toastTimer;
  let editingPage = false;
  let editingContact = false;
  const main = document.querySelector("#main-content");
  const navigation = document.querySelector("#page-navigation");
  const dialog = document.querySelector("#editor-dialog");

  function loadState() {
    try {
      const saved = privateEditorHost ? localStorage.getItem(STORAGE_KEY) : null;
      if (!saved) return clone(defaultState);
      const parsed = JSON.parse(saved);
      if (!parsed || !Array.isArray(parsed.pages) || !Array.isArray(parsed.videos)) return clone(defaultState);
      if (parsed.colors?.gold === "#d7ad60" && parsed.colors?.background === "#10100f") {
        parsed.appearance = "light";
        parsed.colors = clone(defaultState.colors);
      }
      if (parsed.colors?.gold === "#287db5" && parsed.colors?.background === "#0d2636") {
        parsed.colors = clone(defaultState.colors);
      }
      const pages = (parsed.pages.length ? parsed.pages : clone(defaultState.pages))
        .filter((page) => !(page.id === "explore" && page.kind === "explore"));
      const contactPage = defaultState.pages.find((page) => page.id === "contact");
      const photosPage = defaultState.pages.find((page) => page.id === "photos");
      if (!pages.some((page) => page.id === "contact")) {
        const aboutIndex = pages.findIndex((page) => page.id === "about");
        pages.splice(aboutIndex < 0 ? pages.length : aboutIndex, 0, clone(contactPage));
      }
      if (!pages.some((page) => page.id === "photos")) {
        const videosIndex = pages.findIndex((page) => page.id === "videos");
        pages.splice(videosIndex < 0 ? pages.length : videosIndex, 0, clone(photosPage));
      }
      const contact = { ...clone(defaultState.contact), ...(parsed.contact || {}) };
      if (parsed.contactDefaultsVersion !== 1) {
        for (const field of ["email", "phone", "location", "availability"]) {
          if (typeof contact[field] !== "string" || !contact[field].trim()) contact[field] = defaultState.contact[field];
        }
      }
      const savedPhotos = Array.isArray(parsed.photos)
        ? parsed.photos.filter((photo) => photo && !legacySamplePhotoUrls.has(photo.url) && !legacyBundledPhotoPaths.has(photo.url))
        : [];
      const sponsors = Array.isArray(parsed.sponsors)
        ? parsed.sponsors.filter((sponsor) => sponsor && typeof sponsor.id === "string" && typeof sponsor.name === "string" && typeof sponsor.logo === "string" && safePhotoSource(sponsor.logo))
        : clone(defaultState.sponsors);
      let photos = savedPhotos;
      if (parsed.photoDefaultsVersion !== 1) {
        photos = clone(defaultState.photos);
        for (const photo of savedPhotos) {
          if (!photos.some((bundledPhoto) => bundledPhoto.id === photo.id || bundledPhoto.url === photo.url)) photos.push(photo);
        }
      }
      return {
        ...clone(defaultState),
        ...parsed,
        appearance: "system",
        contactDefaultsVersion: 1,
        photoDefaultsVersion: 1,
        colors: { ...defaultState.colors, ...(parsed.colors || {}) },
        logo: typeof parsed.logo === "string" ? parsed.logo : "",
        contact,
        pages,
        videos: parsed.videos,
        sponsors,
        photos
      };
    } catch (error) {
      console.error("Could not load saved WEAREOURSISTERSKEEPER settings.", error);
      return clone(defaultState);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (error) {
      console.error("Could not save WEAREOURSISTERSKEEPER settings.", error);
      showToast("Changes are visible now but could not be saved in this browser.");
      return false;
    }
  }

  function exportSiteUpdate() {
    if (!privateEditorHost || !document.body.classList.contains("developer-mode")) return;
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "mysisterskeeper-site-update.json";
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast("Update exported. Run publish-site.cmd to publish it.");
  }

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  }

  function safeImageUrl(value) {
    try {
      const url = new URL(value);
      return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
    } catch {
      return "";
    }
  }

  function safePhotoSource(value) {
    const url = safeImageUrl(value);
    if (url) return url;
    if (bundledAssetPaths.has(value)) return new URL(value, document.baseURI).href;
    return /^data:image\/(?:jpeg|png|webp);base64,[\w+/]+=*$/.test(String(value)) ? value : "";
  }

  function getLogoSource() {
    return safePhotoSource(state.logo) || safePhotoSource(bundledLogoPath);
  }

  function activeAppearance() {
    return systemColorScheme.matches ? "dark" : "light";
  }

  function applyAppearance() {
    const appearance = activeAppearance();
    document.body.classList.toggle("light-mode", appearance === "light");
    const color = appearance === "light" && state.colors.gold === defaultState.colors.gold ? "#1c5598" : state.colors.gold;
    if (/^#[0-9a-f]{6}$/i.test(color)) {
      document.body.style.setProperty("--gold", color);
      document.body.style.setProperty("--gold-strong", color);
      document.body.style.setProperty("--gold-wash", `color-mix(in srgb, ${color} 12%, transparent)`);
    }
    const bg = state.colors.background;
    if (/^#[0-9a-f]{6}$/i.test(bg) && appearance === "dark") document.documentElement.style.setProperty("--page-bg", bg);
    else document.documentElement.style.removeProperty("--page-bg");
  }

  const syncSystemAppearance = () => applyAppearance();
  if (typeof systemColorScheme.addEventListener === "function") systemColorScheme.addEventListener("change", syncSystemAppearance);
  else systemColorScheme.addListener(syncSystemAppearance);

  function applyBrandLogo() {
    const image = document.querySelector("#brand-logo-image");
    const fallback = document.querySelector("#brand-mark-fallback");
    const logo = getLogoSource();
    document.querySelector(".brand-mark").classList.toggle("has-custom-logo", Boolean(logo));
    image.hidden = !logo;
    fallback.hidden = Boolean(logo);
    if (logo) image.src = logo;
    else image.removeAttribute("src");
  }

  function updateSidebarEventDates() {
    document.querySelectorAll("[data-event-days]").forEach((element) => {
      const date = new Date();
      date.setDate(date.getDate() + Number(element.dataset.eventDays));
      element.textContent = new Intl.DateTimeFormat(undefined, { day: "2-digit" }).format(date);
    });
    document.querySelectorAll("[data-event-month]").forEach((element) => {
      const date = new Date();
      date.setDate(date.getDate() + Number(element.dataset.eventMonth));
      element.textContent = new Intl.DateTimeFormat(undefined, { month: "short" }).format(date).toUpperCase();
    });
  }

  function showToast(message) {
    const toast = document.querySelector("#toast");
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2600);
  }

  function currentPage() {
    return state.pages.find((page) => page.id === activePageId) || state.pages[0];
  }

  function renderNavigation() {
    const navigationPages = state.pages.filter((page) => !["videos", "events"].includes(page.id));
    navigation.innerHTML = navigationPages.map((page) => `
      <button class="nav-item ${page.id === activePageId ? "is-current" : ""}" type="button" data-navigate="${escapeHtml(page.id)}" ${page.id === activePageId ? 'aria-current="page"' : ""}>
        <span class="nav-icon" aria-hidden="true">${escapeHtml(page.icon || iconByKind[page.kind] || "✦")}</span>
        <span class="nav-item-label">${escapeHtml(page.title)}</span>
        ${page.kind === "videos" ? `<span class="nav-count">${state.videos.length}</span>` : ""}
        ${document.body.classList.contains("developer-mode") && !["home", "videos", "community", "events", "contact"].includes(page.id) ? `<span class="nav-remove" role="button" tabindex="0" aria-label="Delete ${escapeHtml(page.title)}" data-delete-page="${escapeHtml(page.id)}">×</span>` : ""}
      </button>`).join("") + `<button class="add-page-button" type="button" data-action="add-page">＋ Add a page</button>`;
  }

  function renderPageHeading(page) {
    const canEdit = document.body.classList.contains("developer-mode");
    const heading = page.kind === "home" ? "" : `<div class="page-heading"><div><div class="eyebrow">WEAREOURSISTERSKEEPER COMMUNITY</div><h1>${escapeHtml(page.title)}</h1><p>${escapeHtml(page.description || "")}</p></div>
      ${canEdit ? `<div class="heading-actions">${page.kind === "contact" ? `<button class="outline-button" type="button" data-action="edit-contact">✎ Edit contact details</button>` : ""}<button class="outline-button" type="button" data-action="edit-page">✎ Edit page</button></div>` : ""}</div>`;
    return `${heading}
      <div class="dev-banner"><strong>Developer mode is on</strong><span>Changes are saved in this browser.</span><div class="dev-banner-actions"><button class="outline-button" type="button" data-action="edit-logo">◎ Change logo</button><button class="outline-button" type="button" data-action="theme-settings">◉ Customize colors</button></div></div>
      <div class="color-settings" id="color-settings">
        <label class="color-control">Accent <input type="color" id="gold-color" value="${escapeHtml(state.colors.gold)}"></label>
        <label class="color-control">Dark mode background <input type="color" id="background-color" value="${escapeHtml(state.colors.background)}"></label>
        <button class="color-reset" type="button" data-action="reset-colors">Reset green, blue &amp; white</button>
      </div>`;
  }

  function editorForm(page) {
    return `<form class="inline-editor" id="page-editor">
      <label for="page-title">Page title</label><input id="page-title" name="title" maxlength="60" required value="${escapeHtml(page.title)}">
      <label for="page-description">Short introduction</label><input id="page-description" name="description" maxlength="160" value="${escapeHtml(page.description || "")}">
      <label for="page-content">Page content</label><textarea id="page-content" name="content" maxlength="5000" placeholder="Write the content for this page...">${escapeHtml(page.content || "")}</textarea>
      <div class="editor-actions"><button class="outline-button" type="button" data-action="cancel-edit">Cancel</button><button class="gold-button" type="submit">Save changes</button></div>
    </form>`;
  }

  function renderHome() {
    const photos = state.photos.slice(0, 5);
    for (const samplePhoto of defaultState.photos) {
      if (photos.length === 5) break;
      if (!photos.some((photo) => photo.id === samplePhoto.id || photo.url === samplePhoto.url)) photos.push(samplePhoto);
    }
    const logo = getLogoSource();
    const contactPhone = state.contact.phone || "+27 69 150 1046";
    const contactHref = contactPhone.replace(/[^\d+]/g, "");
    const purposeCards = [
      { icon: "♡", title: "FEEDING SCHEME", tone: "blue", text: "Nourishing our communities" },
      { icon: "♧", title: "COMMUNITY DEVELOPMENT", tone: "green", text: "Growing stronger, together" },
      { icon: "🌱", title: "FARMING", tone: "earth", text: "Cultivating a brighter future" }
    ];
    const pillars = [
      { icon: "♡", title: "WE FEED", text: "Nourishing our communities" },
      { icon: "▤", title: "WE EDUCATE", text: "Empowering minds for a brighter future" },
      { icon: "✊", title: "WE EMPOWER", text: "Building skills, confidence and stronger communities" }
    ];
    return `<div class="poster-home-layout">
      <div class="poster-page">
      <details class="poster-links">
        <summary class="poster-nav-heading"><span aria-hidden="true">✦</span><span>Explore</span><span class="poster-nav-chevron" aria-hidden="true">⌄</span></summary>
        <nav class="poster-link-options" aria-label="Explore the site"><button type="button" data-scroll-to="home-community"><span class="poster-link-icon" aria-hidden="true">♡</span><span>Our community</span></button><button type="button" data-scroll-to="home-photos"><span class="poster-link-icon" aria-hidden="true">▧</span><span>More photos</span></button><button type="button" data-scroll-to="home-photos"><span class="poster-link-icon" aria-hidden="true">▧</span><span>Photos</span></button><button type="button" data-scroll-to="home-sponsors"><span class="poster-link-icon" aria-hidden="true">✧</span><span>Sponsors</span></button><button type="button" data-scroll-to="home-contact"><span class="poster-link-icon" aria-hidden="true">✉</span><span>Get in touch</span></button></nav>
      </details>
      <header class="poster-intro">
        <div class="poster-emblem">${logo ? `<img src="${escapeHtml(logo)}" alt="WE ARE OUR SISTERS KEEPERS logo">` : `<span class="emblem-ring"><span>✦</span><b>♡</b></span>`}</div>
        <div class="poster-org-name"><span>WE ARE OUR</span><strong>SISTERS KEEPERS</strong></div>
        <p class="poster-tagline">We Feed, Educate &amp; Empower</p>
        <p class="poster-mission">Building Stronger Communities. Growing a Better Future.</p>
      </header>
      <div class="poster-divider"><span>✿</span></div>
      <section class="poster-purpose-grid" aria-label="Our work">
        ${purposeCards.map((card) => `<article class="poster-purpose"><span class="purpose-icon ${card.tone}">${card.icon}</span><div><h2>${card.title}</h2><p>${card.text}</p></div></article>`).join("")}
      </section>
      <section class="poster-gallery" aria-label="Our community in action">
        ${photos.length ? photos.map((photo) => `<button class="poster-photo" type="button" data-open-photo="${escapeHtml(photo.id)}" aria-label="Open photo: ${escapeHtml(photo.caption || "Community photo")}"><img src="${escapeHtml(safePhotoSource(photo.url))}" alt="${escapeHtml(photo.caption || "Community photo")}" loading="lazy"><span>${escapeHtml(photo.caption || "")}</span></button>`).join("") : `<div class="poster-empty">Add community photos in Developer mode to share your work here.</div>`}
      </section>
      <div class="poster-ribbon"><span>From waste land to Grace land</span><i>✦</i></div>
      <section class="poster-pillars" aria-label="How we help">
        ${pillars.map((pillar) => `<article class="poster-pillar"><span class="pillar-icon">${pillar.icon}</span><div><h2>${pillar.title}</h2><p>${pillar.text}</p></div></article>`).join("")}
      </section>
      <a class="poster-contact" href="tel:${escapeHtml(contactHref)}" aria-label="Call ${escapeHtml(contactPhone)}"><span class="contact-phone-icon">☎</span><strong>CONTACT</strong><i></i><span>Jubeida: ${escapeHtml(contactPhone)}</span></a>
      ${state.contact.email ? `<a class="poster-email" href="mailto:${escapeHtml(state.contact.email)}">${escapeHtml(state.contact.email)}</a>` : ""}
      <p class="poster-closing"><span>❧</span> Together, we grow. Together, we thrive. <span>❧</span></p>
      </div>
    </div>
    <section class="home-explore-section" id="home-community" tabindex="-1" aria-label="Our community">${renderCommunity()}</section>
    <section class="home-explore-section" id="home-photos" tabindex="-1" aria-label="More photos">${renderPhotos()}</section>
    <section class="home-explore-section" id="home-description" tabindex="-1" aria-label="Our mission">${renderHomeDescription()}</section>
    <section class="home-explore-section" id="home-sponsors" tabindex="-1" aria-label="Our sponsors">${renderSponsors()}</section>
    <section class="home-explore-section" id="home-contact" tabindex="-1" aria-label="Get in touch"><div class="section-title"><h2>Get in touch</h2></div>${renderContact()}</section>`;
  }

  function renderHomeDescription() {
    return `<div class="section-title"><h2>Our mission</h2></div>
      <div class="content-card home-description">
        <h3>From waste land to Grace land</h3>
        <p>WEAREOURSISTERSKEEPER feeds, educates, and empowers our community through a feeding scheme, community development, and farming initiatives.</p>
        <p>We turn unused land into productive gardens that nourish families and create shared opportunities. Every seed planted, meal shared, and skill learned helps build stronger communities and a brighter future.</p>
        <button class="subtle-link" type="button" data-navigate="videos">Watch our stories <span>→</span></button>
      </div>`;
  }

  function renderSponsors() {
    const canEdit = document.body.classList.contains("developer-mode");
    const addButton = canEdit ? `<button class="pill-button" type="button" data-action="add-sponsor">＋ Add sponsor logo</button>` : "";
    return `<div class="section-title"><h2>Our sponsors</h2>${addButton}</div>
      ${state.sponsors.length ? `<div class="sponsor-grid">${state.sponsors.map((sponsor) => `<article class="sponsor-card"><div class="sponsor-logo-frame"><img src="${escapeHtml(safePhotoSource(sponsor.logo))}" alt="${escapeHtml(sponsor.name)} logo" loading="lazy"></div><h3>${escapeHtml(sponsor.name)}</h3>${canEdit ? `<button class="sponsor-remove" type="button" data-delete-sponsor="${escapeHtml(sponsor.id)}">Remove</button>` : ""}</article>`).join("")}</div>` :
        `<div class="sponsor-empty"><span class="sponsor-placeholder-mark" aria-hidden="true">✦</span><h3>Partner logos</h3><p>${canEdit ? "Add sponsor logos here. Uploads are saved in this browser until they are added to the site assets." : "Sponsor logos will be featured here as our community grows."}</p></div>`}`;
  }

  function renderVideos() {
    const videos = state.videos;
    const addButton = document.body.classList.contains("developer-mode") ? `<button class="pill-button" type="button" data-action="add-video">＋ Add video</button>` : "";
    return `<div class="section-title"><h2>Watch &amp; feel a little closer</h2>${addButton}</div>
      <div class="video-grid">${videos.map((video) => `<article class="video-card">
        <button class="video-thumb" type="button" data-play-video="${escapeHtml(video.id)}" aria-label="Play ${escapeHtml(video.title)}"><span class="play-button">▶</span><span class="video-duration">${escapeHtml(video.duration || "VIDEO")}</span></button>
        <div class="video-info"><h3>${escapeHtml(video.title)}</h3><p>${escapeHtml(video.description || "")}</p><div class="video-meta"><span>${escapeHtml(video.views || "WEAREOURSISTERSKEEPER")}</span>
          ${document.body.classList.contains("developer-mode") ? `<span class="video-controls"><button type="button" data-edit-video="${escapeHtml(video.id)}">Edit</button><button type="button" data-delete-video="${escapeHtml(video.id)}">Remove</button></span>` : ""}
        </div></div></article>`).join("")}</div>
      ${videos.length ? "" : `<div class="empty-state"><div class="empty-symbol">▷</div><h2>No videos yet</h2><p>${document.body.classList.contains("developer-mode") ? "Add a video to share it with your community." : "Check back soon for stories from the community."}</p></div>`}`;
  }

  function renderPhotos() {
    const photos = state.photos;
    const addButton = document.body.classList.contains("developer-mode") ? `<button class="pill-button" type="button" data-action="add-photo">＋ Add photo</button>` : "";
    return `<div class="section-title"><h2>Moments from our community</h2>${addButton}</div>
      ${photos.length ? `<div class="photo-grid">${photos.map((photo) => {
        const url = safePhotoSource(photo.url);
        return `<article class="photo-card"><button class="photo-preview-button" type="button" data-open-photo="${escapeHtml(photo.id)}" aria-label="Open photo: ${escapeHtml(photo.caption || "Community photo")}"><img src="${escapeHtml(url)}" alt="${escapeHtml(photo.caption || "A community photo")}" loading="lazy"></button><div class="photo-caption"><span>${escapeHtml(photo.caption || "")}</span>${document.body.classList.contains("developer-mode") ? `<button type="button" data-delete-photo="${escapeHtml(photo.id)}" aria-label="Remove photo">Remove</button>` : ""}</div></article>`;
      }).join("")}</div>` : `<div class="empty-state"><div class="empty-symbol">▧</div><h2>No photos yet</h2><p>${document.body.classList.contains("developer-mode") ? "Add a photo to start your community gallery." : "Check back soon for moments from the community."}</p></div>`}`;
  }

  function renderCommunity() {
    return `<div class="section-title"><h2>There’s a circle for you</h2><p>Find your people and join in</p></div><div class="community-grid">${communityCards.map((card) => `<article class="community-card"><div class="community-icon">${card.icon}</div><h3>${escapeHtml(card.title)}</h3><p>${escapeHtml(card.text)}</p>${card.actionTarget ? `<button class="subtle-link" type="button" data-navigate="${escapeHtml(card.actionTarget)}">${escapeHtml(card.actionLabel)} <span>→</span></button>` : `<button class="subtle-link" type="button" data-action="join-circle">Explore circle <span>→</span></button>`}</article>`).join("")}</div>`;
  }

  function renderEvents() {
    return `<div class="section-title"><h2>Make room for togetherness</h2><p>Gatherings are better with you</p></div>${events.map((event) => {
      const date = new Date();
      date.setDate(date.getDate() + event.daysAhead);
      const day = new Intl.DateTimeFormat(undefined, { day: "2-digit" }).format(date);
      const month = new Intl.DateTimeFormat(undefined, { month: "short" }).format(date).toUpperCase();
      return `<article class="event-full-card"><div class="event-date"><b>${day}</b><span>${month}</span></div><div><h3>${escapeHtml(event.title)}</h3><p>${escapeHtml(event.time)}</p><div class="event-note">${escapeHtml(event.note)}</div></div><button class="outline-button" type="button" data-action="rsvp">I’m interested</button></article>`;
    }).join("")}`;
  }

  function renderContact() {
    const contact = state.contact;
    const details = [
      { label: "Email", value: contact.email, href: contact.email ? `mailto:${escapeHtml(contact.email)}` : "" },
      { label: "Phone", value: contact.phone, href: contact.phone ? `tel:${escapeHtml(contact.phone)}` : "" },
      { label: "Location", value: contact.location },
      { label: "Availability", value: contact.availability }
    ].filter((detail) => detail.value);
    if (!details.length) {
      return `<div class="empty-state"><div class="empty-symbol">✉</div><h2>Contact details are coming soon</h2><p>${document.body.classList.contains("developer-mode") ? "Add the details visitors should use to reach you." : "Please check back soon for ways to get in touch."}</p></div>`;
    }
    return `<article class="contact-intro"><p>${escapeHtml(contact.message || "")}</p></article><div class="contact-grid">${details.map((detail) => `<article class="contact-card"><span class="contact-icon" aria-hidden="true">${detail.label === "Email" ? "✉" : detail.label === "Phone" ? "☎" : detail.label === "Location" ? "⌖" : "◷"}</span><div><span class="contact-label">${escapeHtml(detail.label)}</span>${detail.href ? `<a class="contact-value" href="${detail.href}">${escapeHtml(detail.value)}</a>` : `<span class="contact-value">${escapeHtml(detail.value)}</span>`}</div></article>`).join("")}</div>`;
  }

  function contactEditorForm() {
    const contact = state.contact;
    return `<form class="inline-editor" id="contact-editor">
      <label for="contact-message">Introductory message</label><textarea id="contact-message" name="message" maxlength="500" placeholder="How should visitors be welcomed?">${escapeHtml(contact.message || "")}</textarea>
      <label for="contact-email">Email address</label><input id="contact-email" name="email" type="email" maxlength="254" value="${escapeHtml(contact.email)}" placeholder="hello@example.com">
      <label for="contact-phone">Phone number</label><input id="contact-phone" name="phone" type="tel" maxlength="40" value="${escapeHtml(contact.phone)}" placeholder="+1 555 010 1234">
      <label for="contact-location">Location or service area</label><input id="contact-location" name="location" maxlength="120" value="${escapeHtml(contact.location)}" placeholder="Online, everywhere">
      <label for="contact-availability">Availability</label><input id="contact-availability" name="availability" maxlength="120" value="${escapeHtml(contact.availability)}" placeholder="Monday–Friday, 9 AM–5 PM">
      <div class="editor-actions"><button class="outline-button" type="button" data-action="cancel-contact-edit">Cancel</button><button class="gold-button" type="submit">Save contact details</button></div>
    </form>`;
  }

  function render() {
    applyAppearance();
    applyBrandLogo();
    renderNavigation();
    const page = currentPage();
    document.body.classList.toggle("poster-home", page.kind === "home");
    const body = page.kind === "home" ? renderHome() :
      page.kind === "videos" ? renderVideos() :
    page.kind === "photos" ? renderPhotos() :
      page.kind === "community" ? renderCommunity() :
      page.kind === "events" ? renderEvents() :
      page.kind === "contact" ? renderContact() :
      `<article class="content-card">${(page.content || "This page is ready for its story.").split(/\n{2,}/).map((part) => `<p>${escapeHtml(part)}</p>`).join("")}</article>`;
    const pageContent = page.content && page.kind !== "content" ? `<article class="content-card">${page.content.split(/\n{2,}/).map((part) => `<p>${escapeHtml(part)}</p>`).join("")}</article>` : "";
    main.innerHTML = `${renderPageHeading(page)}${editingPage ? editorForm(page) : ""}${editingContact ? contactEditorForm() : ""}${pageContent}${body}`;
  }

  function openPageDialog() {
    dialog.classList.remove("photo-viewer-dialog");
    dialog.innerHTML = `<button class="dialog-close" type="button" data-action="close-dialog" aria-label="Close">×</button><h2>Add a page</h2><p>Create a new page for your community. You can update its details and content any time in Developer mode.</p>
      <form id="new-page-form"><label class="field-label" for="new-page-title">Page name</label><input id="new-page-title" name="title" maxlength="60" placeholder="e.g. Resources" required>
      <label class="field-label" for="new-page-description">Short introduction</label><input id="new-page-description" name="description" maxlength="160" placeholder="What is this page about?">
      <label class="field-label" for="new-page-content">First words</label><textarea id="new-page-content" name="content" maxlength="5000" placeholder="Add a welcome or some helpful details..."></textarea>
      <div class="editor-actions"><button class="outline-button" type="button" data-action="close-dialog">Cancel</button><button class="gold-button" type="submit">Create page</button></div></form>`;
    dialog.showModal();
  }

  function openVideoDialog(video) {
    dialog.classList.remove("photo-viewer-dialog");
    const isEdit = Boolean(video);
    const item = video || { title: "", description: "", url: "", duration: "", views: "" };
    dialog.innerHTML = `<button class="dialog-close" type="button" data-action="close-dialog" aria-label="Close">×</button><h2>${isEdit ? "Edit video" : "Add a video"}</h2><p>Add a YouTube video using its share link, watch link, or embed URL.</p>
      <form id="video-form" data-video-id="${escapeHtml(item.id || "")}"><label class="field-label" for="video-title">Video title</label><input id="video-title" name="title" maxlength="100" required value="${escapeHtml(item.title)}">
      <label class="field-label" for="video-url">YouTube URL</label><input id="video-url" name="url" type="url" placeholder="https://www.youtube.com/watch?v=..." required value="${escapeHtml(item.url)}">
      <label class="field-label" for="video-description">Description</label><textarea id="video-description" name="description" maxlength="240">${escapeHtml(item.description)}</textarea>
      <label class="field-label" for="video-duration">Duration label (optional)</label><input id="video-duration" name="duration" maxlength="12" placeholder="04:12" value="${escapeHtml(item.duration)}">
      <div class="editor-actions"><button class="outline-button" type="button" data-action="close-dialog">Cancel</button><button class="gold-button" type="submit">${isEdit ? "Save video" : "Add video"}</button></div></form>`;
    dialog.showModal();
  }

  function openPhotoDialog() {
    dialog.classList.remove("photo-viewer-dialog");
    dialog.innerHTML = `<button class="dialog-close" type="button" data-action="close-dialog" aria-label="Close">×</button><h2>Add photos</h2><p>Choose pictures from this device or paste a public image URL. Device photos are resized and kept in this browser; they are not uploaded.</p>
      <form id="photo-form"><label class="field-label" for="photo-files">Pictures from this device</label><input id="photo-files" name="files" type="file" accept="image/*" multiple>
      <span class="photo-file-note" id="photo-file-count">Choose up to 8 pictures at a time.</span>
      <label class="field-label" for="photo-url">Or use an image URL</label><input id="photo-url" name="url" type="url" placeholder="https://example.com/photo.jpg">
      <label class="field-label" for="photo-caption">Caption</label><input id="photo-caption" name="caption" maxlength="160" placeholder="A moment worth remembering">
      <div class="editor-actions"><button class="outline-button" type="button" data-action="close-dialog">Cancel</button><button class="gold-button" type="submit">Add photos</button></div></form>`;
    dialog.showModal();
  }

  function openLogoDialog() {
    dialog.classList.remove("photo-viewer-dialog");
    dialog.innerHTML = `<button class="dialog-close" type="button" data-action="close-dialog" aria-label="Close">×</button><h2>Website logo</h2><p>Choose an image from this device. The logo will be automatically resized and compressed, then saved in this browser.</p>
      <div class="logo-editor-preview"><img src="${escapeHtml(getLogoSource())}" alt="Current website logo"></div>
      <form id="logo-form"><label class="field-label" for="logo-file">Logo image</label><input id="logo-file" name="file" type="file" accept="image/*" required>
      <span class="photo-file-note">PNG, JPEG, or WebP. The image is resized to fit a compact 120 KB limit.</span>
      <div class="editor-actions">${state.logo ? `<button class="subtle-button" type="button" data-action="remove-logo">Remove current logo</button>` : ""}<button class="outline-button" type="button" data-action="close-dialog">Cancel</button><button class="gold-button" type="submit">Save logo</button></div></form>`;
    dialog.showModal();
  }

  function openSponsorDialog() {
    dialog.classList.remove("photo-viewer-dialog");
    dialog.innerHTML = `<button class="dialog-close" type="button" data-action="close-dialog" aria-label="Close">×</button><h2>Add a sponsor</h2><p>Add the sponsor name and logo. Transparent PNG or WebP logos work best; uploads are compressed and saved in this browser.</p>
      <form id="sponsor-form"><label class="field-label" for="sponsor-name">Sponsor name</label><input id="sponsor-name" name="name" maxlength="80" required placeholder="Organization name">
      <label class="field-label" for="sponsor-file">Sponsor logo</label><input id="sponsor-file" name="file" type="file" accept="image/png,image/jpeg,image/webp" required>
      <span class="photo-file-note">PNG, JPEG, or WebP. Maximum source file size: 12 MB.</span>
      <div class="editor-actions"><button class="outline-button" type="button" data-action="close-dialog">Cancel</button><button class="gold-button" type="submit">Add sponsor</button></div></form>`;
    dialog.showModal();
  }

  function compressImageFile(file, options) {
    return new Promise((resolve, reject) => {
      if (!file.type.startsWith("image/")) {
        reject(new Error(`${file.name} is not an image file.`));
        return;
      }
      if (file.size > options.maxFileSize) {
        reject(new Error(`${file.name} is larger than ${Math.round(options.maxFileSize / (1024 * 1024))} MB.`));
        return;
      }
      const objectUrl = URL.createObjectURL(file);
      const image = new Image();
      image.onload = () => {
        URL.revokeObjectURL(objectUrl);
        let maxDimension = Math.min(options.maxDimension, Math.max(image.naturalWidth, image.naturalHeight));
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");
        if (!context) {
          reject(new Error(`Could not process ${file.name} in this browser.`));
          return;
        }
        const tryCompression = (qualityIndex) => {
          const scale = Math.min(1, maxDimension / Math.max(image.naturalWidth, image.naturalHeight));
          canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
          canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
          context.drawImage(image, 0, 0, canvas.width, canvas.height);
          canvas.toBlob((blob) => {
            if (!blob) {
              reject(new Error(`Could not resize ${file.name}.`));
              return;
            }
            if (blob.size > options.maxOutputSize && qualityIndex < options.qualities.length - 1) {
              tryCompression(qualityIndex + 1);
              return;
            }
            if (blob.size > options.maxOutputSize && maxDimension > options.minimumDimension) {
              maxDimension = Math.max(options.minimumDimension, Math.round(maxDimension * 0.8));
              tryCompression(0);
              return;
            }
            if (blob.size > options.maxOutputSize) {
              reject(new Error(`${file.name} could not be compressed to fit browser storage.`));
              return;
            }
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = () => reject(new Error(`Could not read ${file.name}.`));
            reader.readAsDataURL(blob);
          }, options.format, options.qualities[qualityIndex]);
        };
        tryCompression(0);
      };
      image.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error(`Could not open ${file.name} as an image.`));
      };
      image.src = objectUrl;
    });
  }

  function compressPhotoFile(file) {
    return compressImageFile(file, {
      maxFileSize: maxPhotoFileSize,
      maxOutputSize: maxCompressedPhotoSize,
      maxDimension: 1600,
      minimumDimension: 320,
      format: "image/jpeg",
      qualities: photoCompressionQualities
    });
  }

  function compressLogoFile(file) {
    return compressImageFile(file, {
      maxFileSize: maxPhotoFileSize,
      maxOutputSize: 120 * 1024,
      maxDimension: 512,
      minimumDimension: 64,
      format: "image/webp",
      qualities: [0.86, 0.76, 0.66, 0.56, 0.46, 0.36]
    });
  }

  function youtubeEmbed(url) {
    try {
      const parsed = new URL(url);
      let id = "";
      if (parsed.hostname === "youtu.be" || parsed.hostname.endsWith(".youtu.be")) id = parsed.pathname.slice(1).split("/")[0];
      else if (parsed.hostname === "youtube.com" || parsed.hostname.endsWith(".youtube.com") || parsed.hostname === "youtube-nocookie.com" || parsed.hostname.endsWith(".youtube-nocookie.com")) id = parsed.searchParams.get("v") || parsed.pathname.match(/\/(?:embed|shorts)\/([^/?]+)/)?.[1] || "";
      return /^[\w-]{11}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0` : "";
    } catch {
      return "";
    }
  }

  function openVideoPlayer(video) {
    dialog.classList.remove("photo-viewer-dialog");
    const embed = youtubeEmbed(video.url);
    dialog.innerHTML = `<button class="dialog-close" type="button" data-action="close-dialog" aria-label="Close">×</button><h2>${escapeHtml(video.title)}</h2>${embed ? `<iframe class="video-frame" src="${embed}" title="${escapeHtml(video.title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>` : `<p>This link isn’t a supported YouTube video URL. Edit the video and add a YouTube link to play it here.</p>`}<p>${escapeHtml(video.description)}</p>`;
    dialog.showModal();
  }

  function openPhotoViewer(photo) {
    const url = safePhotoSource(photo.url);
    if (!url) {
      showToast("This photo has an invalid image source.");
      return;
    }
    dialog.classList.add("photo-viewer-dialog");
    dialog.innerHTML = `<button class="dialog-close" type="button" data-action="close-dialog" aria-label="Close photo">×</button><h2 class="visually-hidden">${escapeHtml(photo.caption || "Community photo")}</h2><img class="photo-viewer-image" src="${escapeHtml(url)}" alt="${escapeHtml(photo.caption || "A community photo")}"><p class="photo-viewer-caption">${escapeHtml(photo.caption || "")}</p>`;
    dialog.showModal();
  }

  function switchPage(pageId) {
    if (!state.pages.some((page) => page.id === pageId)) return;
    activePageId = pageId;
    editingPage = false;
    editingContact = false;
    render();
    main.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.querySelector("#year").textContent = String(new Date().getFullYear());
  document.querySelector("#developer-toggle").addEventListener("click", (event) => {
    if (!privateEditorHost) return;
    const enabled = !document.body.classList.contains("developer-mode");
    document.body.classList.toggle("developer-mode", enabled);
    event.currentTarget.classList.toggle("is-active", enabled);
    event.currentTarget.setAttribute("aria-pressed", String(enabled));
    document.querySelector("#developer-label").textContent = enabled ? "Developer mode on" : "Developer mode";
    editingPage = false;
    editingContact = false;
    render();
    showToast(enabled ? "Developer tools are ready." : "Developer mode turned off.");
  });
  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    const deletePage = target.closest("[data-delete-page]");
    if (deletePage) {
      event.stopPropagation();
      const id = deletePage.dataset.deletePage;
      const page = state.pages.find((item) => item.id === id);
      if (page && window.confirm(`Remove the "${page.title}" page? This cannot be undone.`)) {
        state.pages = state.pages.filter((item) => item.id !== id);
        if (activePageId === id) activePageId = "home";
        editingPage = false;
        saveState();
        render();
        showToast("Page removed.");
      }
      return;
    }
    const scrollTarget = target.closest("[data-scroll-to]");
    if (scrollTarget) {
      const section = document.getElementById(scrollTarget.dataset.scrollTo);
      if (section) {
        const menu = scrollTarget.closest("details");
        if (menu) menu.open = false;
        section.focus({ preventScroll: true });
        section.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      return;
    }
    const nav = target.closest("[data-navigate]");
    if (nav) { event.preventDefault(); switchPage(nav.dataset.navigate); return; }
    const editVideo = target.closest("[data-edit-video]");
    if (editVideo) { openVideoDialog(state.videos.find((item) => item.id === editVideo.dataset.editVideo)); return; }
    const deleteVideo = target.closest("[data-delete-video]");
    if (deleteVideo) {
      const video = state.videos.find((item) => item.id === deleteVideo.dataset.deleteVideo);
      if (video && window.confirm(`Remove "${video.title}" from the video section?`)) {
        state.videos = state.videos.filter((item) => item.id !== video.id);
        saveState();
        render();
        showToast("Video removed.");
      }
      return;
    }
    const deletePhoto = target.closest("[data-delete-photo]");
    if (deletePhoto) {
      if (!document.body.classList.contains("developer-mode")) return;
      const photo = state.photos.find((item) => item.id === deletePhoto.dataset.deletePhoto);
      if (photo && window.confirm(`Remove "${photo.caption || "this photo"}" from the gallery?`)) {
        state.photos = state.photos.filter((item) => item.id !== photo.id);
        saveState();
        render();
        showToast("Photo removed.");
      }
      return;
    }
    const deleteSponsor = target.closest("[data-delete-sponsor]");
    if (deleteSponsor) {
      if (!document.body.classList.contains("developer-mode")) return;
      const sponsor = state.sponsors.find((item) => item.id === deleteSponsor.dataset.deleteSponsor);
      if (sponsor && window.confirm(`Remove "${sponsor.name}" from the sponsor list?`)) {
        const previousSponsors = state.sponsors;
        state.sponsors = state.sponsors.filter((item) => item.id !== sponsor.id);
        if (!saveState()) {
          state.sponsors = previousSponsors;
          return;
        }
        render();
        showToast("Sponsor removed.");
      }
      return;
    }
    const openPhoto = target.closest("[data-open-photo]");
    if (openPhoto) {
      const photo = state.photos.find((item) => item.id === openPhoto.dataset.openPhoto) || defaultState.photos.find((item) => item.id === openPhoto.dataset.openPhoto);
      if (photo) openPhotoViewer(photo);
      return;
    }
    const play = target.closest("[data-play-video]");
    if (play) { openVideoPlayer(state.videos.find((item) => item.id === play.dataset.playVideo)); return; }
    const action = target.closest("[data-action]")?.dataset.action;
    if (!action) return;
    if (action === "add-page") openPageDialog();
    if (action === "add-video") openVideoDialog();
    if (action === "add-photo") openPhotoDialog();
    if (action === "add-sponsor" && document.body.classList.contains("developer-mode")) openSponsorDialog();
    if (action === "export-site-update") exportSiteUpdate();
    if (action === "edit-logo" && document.body.classList.contains("developer-mode")) openLogoDialog();
    if (action === "remove-logo" && document.body.classList.contains("developer-mode")) {
      state.logo = "";
      saveState();
      dialog.close();
      render();
      showToast("Website logo removed.");
    }
    if (action === "edit-page") { editingPage = true; editingContact = false; render(); document.querySelector("#page-title")?.focus(); }
    if (action === "edit-contact") { editingContact = true; editingPage = false; render(); document.querySelector("#contact-message")?.focus(); }
    if (action === "cancel-edit") { editingPage = false; render(); }
    if (action === "cancel-contact-edit") { editingContact = false; render(); }
    if (action === "theme-settings") document.querySelector("#color-settings").classList.toggle("is-open");
    if (action === "reset-colors") {
      state.colors = clone(defaultState.colors);
      saveState();
      render();
      document.querySelector("#color-settings").classList.add("is-open");
      showToast("Green, blue, and white colors restored.");
    }
    if (action === "close-dialog") dialog.close();
    if (action === "like") { target.closest("button").textContent = "♥  Loved"; target.closest("button").style.color = "var(--gold)"; }
    if (action === "comment") showToast("Replies are coming soon.");
    if (action === "share") {
      if (navigator.clipboard?.writeText) navigator.clipboard.writeText(window.location.href).then(() => showToast("Page link copied.")).catch(() => showToast("Copy this page link from your browser."));
      else showToast("Copy this page link from your browser.");
    }
    if (action === "join-circle") showToast("You’re on the list. Circle details are coming soon.");
    if (action === "rsvp") { target.closest("button").textContent = "You’re interested ✓"; target.closest("button").disabled = true; }
    if (action === "new-post") showToast("Posting is coming soon. Use Developer mode to edit your page content.");
  });

  document.addEventListener("submit", async (event) => {
    if (event.target.id === "page-editor") {
      event.preventDefault();
      const form = new FormData(event.target);
      const page = currentPage();
      page.title = String(form.get("title")).trim();
      page.description = String(form.get("description")).trim();
      page.content = String(form.get("content")).trim();
      editingPage = false;
      saveState();
      render();
      showToast("Page updated.");
    }
    if (event.target.id === "contact-editor") {
      event.preventDefault();
      const form = new FormData(event.target);
      state.contact = {
        message: String(form.get("message")).trim(),
        email: String(form.get("email")).trim(),
        phone: String(form.get("phone")).trim(),
        location: String(form.get("location")).trim(),
        availability: String(form.get("availability")).trim()
      };
      editingContact = false;
      saveState();
      render();
      showToast("Contact details updated.");
    }
    if (event.target.id === "new-page-form") {
      event.preventDefault();
      const form = new FormData(event.target);
      const title = String(form.get("title")).trim();
      const page = { id: `page-${Date.now()}`, title, icon: "✦", description: String(form.get("description")).trim(), content: String(form.get("content")).trim(), kind: "content" };
      state.pages.push(page);
      activePageId = page.id;
      dialog.close();
      saveState();
      render();
      showToast("Your new page is ready.");
    }
    if (event.target.id === "video-form") {
      event.preventDefault();
      const form = new FormData(event.target);
      const videoId = event.target.dataset.videoId;
      const prior = state.videos.find((item) => item.id === videoId);
      const url = String(form.get("url")).trim();
      const embed = youtubeEmbed(url);
      if (!embed) {
        event.target.elements.url.setCustomValidity("Enter a valid YouTube watch, share, embed, or Shorts URL.");
        event.target.elements.url.reportValidity();
        return;
      }
      const video = { id: videoId || `video-${Date.now()}`, title: String(form.get("title")).trim(), description: String(form.get("description")).trim(), url, duration: String(form.get("duration")).trim() || "VIDEO", views: prior?.views || "WEAREOURSISTERSKEEPER" };
      if (prior) state.videos = state.videos.map((item) => item.id === videoId ? video : item);
      else state.videos.unshift(video);
      dialog.close();
      saveState();
      render();
      showToast(prior ? "Video updated." : "Video added.");
    }
    if (event.target.id === "sponsor-form") {
      event.preventDefault();
      if (!document.body.classList.contains("developer-mode")) {
        showToast("Turn on Developer mode to add sponsor logos.");
        return;
      }
      const sponsorName = String(new FormData(event.target).get("name")).trim();
      const file = event.target.querySelector("#sponsor-file").files[0];
      if (!file) {
        event.target.querySelector("#sponsor-file").reportValidity();
        return;
      }
      if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
        showToast("Choose a PNG, JPEG, or WebP logo.");
        return;
      }
      if (state.sponsors.length >= maxSponsorCount) {
        showToast(`The sponsor list can hold up to ${maxSponsorCount} logos.`);
        return;
      }
      const submitButton = event.target.querySelector('button[type="submit"]');
      submitButton.disabled = true;
      try {
        const logo = await compressLogoFile(file);
        const sponsor = { id: `sponsor-${Date.now()}`, name: sponsorName, logo };
        const previousSponsors = state.sponsors;
        state.sponsors = [sponsor, ...state.sponsors];
        if (!saveState()) {
          state.sponsors = previousSponsors;
          submitButton.disabled = false;
          return;
        }
        dialog.close();
        render();
        showToast("Sponsor logo added.");
      } catch (error) {
        submitButton.disabled = false;
        showToast(error instanceof Error ? error.message : "Could not process the sponsor logo.");
      }
    }
    if (event.target.id === "photo-form") {
      event.preventDefault();
      if (!document.body.classList.contains("developer-mode")) {
        showToast("Turn on Developer mode to add photos.");
        return;
      }
      const form = new FormData(event.target);
      const files = Array.from(event.target.querySelector("#photo-files").files);
      const urlText = String(form.get("url")).trim();
      const url = urlText ? safeImageUrl(urlText) : "";
      if (urlText && !url) {
        event.target.elements.url.setCustomValidity("Enter an image URL that begins with http:// or https://.");
        event.target.elements.url.reportValidity();
        return;
      }
      if (!files.length && !url) {
        showToast("Choose a picture from this device or enter an image URL.");
        return;
      }
      if (files.length > 8) {
        showToast("Choose no more than 8 pictures at a time.");
        return;
      }
      const customPhotoCount = state.photos.filter((photo) => !bundledAssetPaths.has(photo.url)).length;
      if (customPhotoCount + files.length + (url ? 1 : 0) > maxPhotoCount) {
        showToast(`The gallery can hold up to ${maxPhotoCount} photos.`);
        return;
      }
      const submitButton = event.target.querySelector('button[type="submit"]');
      submitButton.disabled = true;
      const caption = String(form.get("caption")).trim();
      const photosToAdd = [];
      try {
        for (const [index, file] of files.entries()) {
          photosToAdd.push({
            id: `photo-${Date.now()}-${index}`,
            url: await compressPhotoFile(file),
            caption: caption || file.name.replace(/\.[^.]+$/, "")
          });
        }
      } catch (error) {
        submitButton.disabled = false;
        showToast(error instanceof Error ? error.message : "Could not process the selected picture.");
        return;
      }
      if (url) photosToAdd.unshift({ id: `photo-${Date.now()}-url`, url, caption: caption || "A moment worth remembering" });
      const previousPhotos = state.photos;
      state.photos = [...photosToAdd, ...previousPhotos];
      if (!saveState()) {
        state.photos = previousPhotos;
        submitButton.disabled = false;
        return;
      }
      dialog.close();
      render();
      showToast(`${photosToAdd.length} ${photosToAdd.length === 1 ? "photo" : "photos"} added to the gallery.`);
    }
    if (event.target.id === "logo-form") {
      event.preventDefault();
      if (!document.body.classList.contains("developer-mode")) {
        showToast("Turn on Developer mode to change the website logo.");
        return;
      }
      const file = event.target.querySelector("#logo-file").files[0];
      if (!file) {
        event.target.querySelector("#logo-file").reportValidity();
        return;
      }
      const submitButton = event.target.querySelector('button[type="submit"]');
      submitButton.disabled = true;
      try {
        const logo = await compressLogoFile(file);
        const previousLogo = state.logo;
        state.logo = logo;
        if (!saveState()) {
          state.logo = previousLogo;
          submitButton.disabled = false;
          return;
        }
        dialog.close();
        render();
        showToast("Website logo updated.");
      } catch (error) {
        submitButton.disabled = false;
        showToast(error instanceof Error ? error.message : "Could not process the logo image.");
      }
    }
  });

  document.addEventListener("input", (event) => {
    if (event.target.id === "gold-color") {
      state.colors.gold = event.target.value;
      document.body.style.setProperty("--gold", event.target.value);
      document.body.style.setProperty("--gold-strong", event.target.value);
      document.body.style.setProperty("--gold-wash", `color-mix(in srgb, ${event.target.value} 12%, transparent)`);
      saveState();
    }
    if (event.target.id === "background-color") {
      state.colors.background = event.target.value;
      if (activeAppearance() === "dark") document.documentElement.style.setProperty("--page-bg", event.target.value);
      saveState();
    }
    if (event.target.matches("#video-form input[name='url']")) event.target.setCustomValidity("");
    if (event.target.matches("#photo-form input[name='url']")) event.target.setCustomValidity("");
  });

  document.addEventListener("change", (event) => {
    if (event.target.id === "photo-files") {
      const count = event.target.files.length;
      document.querySelector("#photo-file-count").textContent = count
        ? `${count} ${count === 1 ? "picture" : "pictures"} selected.`
        : "Choose up to 8 pictures at a time.";
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.target.matches("[data-delete-page]") && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      event.target.click();
    }
  });

  document.body.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  updateSidebarEventDates();
  applyAppearance();
  render();
})();
