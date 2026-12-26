// Génère le site statique : accueil EN (/) et FR (/fr/), une page par jeu (/games/<id>/ et /fr/jeux/<id>/),
// sitemap.xml et robots.txt. L'adresse du site se règle dans data/site.json.
// Usage : node build.mjs   (aucune dépendance ; cwebp est utilisé s'il est installé)
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { execFileSync } from "node:child_process";

const ROOT = path.dirname(new URL(import.meta.url).pathname);
const CONFIG = JSON.parse(fs.readFileSync(path.join(ROOT, "data/site.json"), "utf8"));
const SITE = (process.env.SITE_URL || CONFIG.url).replace(/\/?$/, "/");
const REPO = CONFIG.repo;
const UPDATED = new Date().toISOString().slice(0, 10);

const read = (file) => fs.readFileSync(path.join(ROOT, file), "utf8");
const readJson = (file, fallback) => (fs.existsSync(path.join(ROOT, file)) ? JSON.parse(read(file)) : fallback);

const sandbox = { window: {} };
vm.runInNewContext(read("data/games.js"), sandbox);
const GAMES = sandbox.window.GAMES;
const EN = readJson("data/en.json", {});
const LANGS = readJson("data/languages.json", {});
const ICONS = readJson("data/icons.json", {});
// Date d'ajout de chaque jeu (UTC). L'accueil affiche les plus récents d'abord ; à date égale, l'ordre de data/games.js est gardé.
const ADDED = readJson("data/added.json", {});
const NEWEST_FIRST = [...GAMES].sort((a, b) => (Date.parse(ADDED[b.id]) || 0) - (Date.parse(ADDED[a.id]) || 0));
// Vidéos : data/videos.json associe un id de jeu au post X de son créateur ({ "post": "https://x.com/…/status/…" }).
// Un aperçu muet en boucle est pris dans videos/<id>.mp4 quand le fichier existe, la vidéo complète dans videos/<id>-full.mp4.
const VIDEOS = readJson("data/videos.json", {});
const hasFile = (file) => fs.existsSync(path.join(ROOT, file));

// ---------- Vignettes : conversion WebP si possible ----------
function thumbnail(id) {
  const jpg = path.join(ROOT, "captures", id + ".jpg");
  const webp = path.join(ROOT, "captures", id + ".webp");
  if (!fs.existsSync(jpg)) return fs.existsSync(webp) ? `captures/${id}.webp` : null;
  if (!fs.existsSync(webp) || fs.statSync(webp).mtimeMs < fs.statSync(jpg).mtimeMs) {
    try {
      execFileSync("cwebp", ["-quiet", "-q", "78", "-resize", "960", "540", jpg, "-o", webp]);
    } catch {
      return `captures/${id}.jpg`;
    }
  }
  return `captures/${id}.webp`;
}

// ---------- Textes ----------
const TAGS_EN = {
  "Course": "Racing", "Multijoueur": "Multiplayer", "Exploration": "Exploration", "Monde ouvert": "Open world",
  "Conduite": "Driving", "Sport": "Sports", "Détente": "Relaxing", "Action": "Action", "Arcade": "Arcade",
  "Bac à sable": "Sandbox", "Stratégie": "Strategy", "Combat": "Fighting", "Aventure": "Adventure", "Simulation": "Simulation",
};

const techEn = (tech) =>
  tech.replace("(présumé)", "(presumed)").replace("(déduit du bundle)", "(inferred from the bundle)").replace("(moteur non identifié)", "(engine not identified)");
const aiEn = (ai) => ai.replace(/^avec /, "built with ");

const T = {
  en: {
    lang: "en", htmlLang: "en-US", ogLocale: "en_US", dir: "", brand: "VC Games",
    title: "Free Browser Games: No Ads, No Download | VC Games",
    description: `${GAMES.length} free browser games you can play right now: racing, arcade, exploration, multiplayer. No ads, no download, no sign-up. Each one made by indie creators.`,
    ogTitle: "Free browser games, no ads and no download",
    navGames: "Games", navAbout: "About", navLabel: "Main navigation", switchLabel: "Language",
    h1a: "Small online games,", h1b: "free and ad-free",
    lead: "A hand-picked selection of games you can play right in your browser, made by passionate creators.",
    badges: ["100% free", "No ads", "In your browser"],
    heroAlt: "Pixel art landscape: violet mountains, pine trees and a lake under the moon",
    selection: "The selection", games: (n) => (n === 1 ? "1 game" : `${n} games`),
    searchLabel: "Search games", searchPlaceholder: "Search a game, a creator…",
    genreLabel: "Filter by genre", langFilterLabel: "Filter by game language", all: "All", anyLang: "Any language",
    empty: "No game matches these filters.", reset: "Reset filters",
    play: "Play", playLabel: (name) => `Play ${name} (opens in a new tab)`, by: "by",
    thumbAlt: (name) => `Screenshot of ${name}`, sourceCode: "Source code",
    aboutTitle: "About this selection",
    about: [
      `VC Games is a curated list of small games that run directly in a web browser: no install, no account, no ads on this page. Most of them are built with <a href="https://threejs.org" target="_blank" rel="noopener">Three.js</a>, WebGL or WebGPU by solo developers and tiny studios, and many were made in a few days.`,
      `Every card lists the technology behind the game, its creator, the languages the game is available in and, when it is public, the GitHub repository. Use the filters to narrow the list by genre or by language.`,
      `The games are hosted by their authors: the "Play" button opens their site in a new tab. Something missing or wrong? The <a href="${REPO}" target="_blank" rel="noopener">repository of this site</a> is open to corrections.`,
    ],
    faqTitle: "Frequently asked questions",
    faq: [
      ["Are these games really free?", "Yes. Every game listed here can be played for free in the browser, without creating an account. Some creators accept donations on their own site."],
      ["Do I need to download anything?", "No. The games run in a modern browser such as Chrome, Edge, Firefox or Safari. A few of them need WebGPU, which works best in a recent Chrome or Edge on a computer."],
      ["Can I play on a phone?", "Many of them work on mobile, but small 3D games are often designed for a keyboard and a mouse. When a game is desktop only, its description says so."],
    ],
    footer: "selection updated on", dateFmt: "en-US", gameDir: "games/",
    gameTitle: (g) => `${g.name}: play free in your browser | VC Games`,
    gameDesc: (g) => `Play ${g.name} for free in your browser, no download. ${g.desc}`,
    gameIntro: (g, genres, langs) => `${g.name} is a free ${genres} game that runs right in your web browser${g.creator ? `, made by ${g.creator}` : ""}. There is nothing to download or install: press Play and it opens on its creator's site. It is available in ${langs}.`,
    home: "All games", facts: "About this game", fTech: "Technology", fCreator: "Creator", fLangs: "Languages", fRepo: "Source code", fAi: "AI", fGenres: "Genres",
    playNow: (name) => `Play ${name}`, similar: "More games like this", opens: "Opens the game on its creator's site, in a new tab.",
    and: " and ",
    video: "Video", videoFrom: (who) => `The creator's own presentation${who ? `, posted by ${who}` : ""} on X.`,
    videoLoad: "Show the video from X", videoNote: `If you click, X receives your IP address, browser details and the page you are on, and may use cookies (<a href="https://x.com/privacy" target="_blank" rel="noopener">privacy</a>, <a href="https://help.x.com/en/rules-and-policies/x-cookies" target="_blank" rel="noopener">cookies</a>). Nothing is sent to X if you don't click.`, videoLink: "Open the post on X", videoAlt: (name) => `Gameplay video of ${name}`,
  },
  fr: {
    lang: "fr", htmlLang: "fr", ogLocale: "fr_FR", dir: "fr/", brand: "VC Games",
    title: "Jeux gratuits en ligne, sans pub ni téléchargement | VC Games",
    description: `${GAMES.length} jeux gratuits jouables tout de suite dans le navigateur : course, arcade, exploration, multijoueur. Sans publicité, sans téléchargement, sans inscription.`,
    ogTitle: "Petits jeux en ligne gratuits et sans publicité",
    navGames: "Jeux", navAbout: "À propos", navLabel: "Navigation principale", switchLabel: "Langue",
    h1a: "Petits jeux en ligne", h1b: "gratuits et sans publicité",
    lead: "Une sélection de jeux jouables directement dans ton navigateur, faits par des passionné·es.",
    badges: ["100 % gratuit", "Sans publicité", "Dans le navigateur"],
    heroAlt: "Paysage en pixel art : montagnes violettes, sapins et lac sous la lune",
    selection: "La sélection", games: (n) => (n > 1 ? `${n} jeux` : `${n} jeu`),
    searchLabel: "Rechercher un jeu", searchPlaceholder: "Rechercher un jeu, un créateur…",
    genreLabel: "Filtrer par genre", langFilterLabel: "Filtrer par langue du jeu", all: "Tous", anyLang: "Toutes les langues",
    empty: "Aucun jeu ne correspond à ces filtres.", reset: "Réinitialiser les filtres",
    play: "Jouer", playLabel: (name) => `Jouer à ${name} (nouvel onglet)`, by: "par",
    thumbAlt: (name) => `Capture d'écran de ${name}`, sourceCode: "Code source",
    aboutTitle: "À propos de cette sélection",
    about: [
      `VC Games est une sélection de petits jeux qui tournent directement dans un navigateur web : sans installation, sans compte, sans publicité sur cette page. La plupart sont faits avec <a href="https://threejs.org" target="_blank" rel="noopener">Three.js</a>, WebGL ou WebGPU par des développeurs indépendants et de tout petits studios, parfois en quelques jours.`,
      `Chaque fiche indique la technologie du jeu, son créateur ou sa créatrice, les langues dans lesquelles le jeu est disponible et, quand il est public, le dépôt GitHub. Les filtres permettent de trier par genre ou par langue.`,
      `Les jeux sont hébergés par leurs auteurs : le bouton « Jouer » ouvre leur site dans un nouvel onglet. Une information manque ou est fausse ? Le <a href="${REPO}" target="_blank" rel="noopener">dépôt de ce site</a> est ouvert aux corrections.`,
    ],
    faqTitle: "Questions fréquentes",
    faq: [
      ["Ces jeux sont-ils vraiment gratuits ?", "Oui. Tous les jeux listés ici sont jouables gratuitement dans le navigateur, sans créer de compte. Certains créateurs acceptent des dons sur leur propre site."],
      ["Faut-il télécharger quelque chose ?", "Non. Les jeux tournent dans un navigateur récent comme Chrome, Edge, Firefox ou Safari. Quelques-uns demandent WebGPU, qui fonctionne mieux dans un Chrome ou un Edge récent sur ordinateur."],
      ["Peut-on jouer sur téléphone ?", "Beaucoup fonctionnent sur mobile, mais les petits jeux 3D sont souvent pensés pour le clavier et la souris. Quand un jeu est réservé à l'ordinateur, sa description le précise."],
    ],
    footer: "sélection mise à jour le", dateFmt: "fr-FR", gameDir: "fr/jeux/",
    gameTitle: (g) => `${g.name} : jouer gratuitement en ligne | VC Games`,
    gameDesc: (g) => `Joue à ${g.name} gratuitement dans ton navigateur, sans téléchargement. ${g.desc}`,
    gameIntro: (g, genres, langs) => `${g.name} est un jeu gratuit (${genres}) qui tourne directement dans le navigateur${g.creator ? `, créé par ${g.creator}` : ""}. Rien à télécharger ni à installer : le bouton Jouer l'ouvre sur le site de son créateur. Langues disponibles : ${langs}.`,
    home: "Tous les jeux", facts: "À propos de ce jeu", fTech: "Technologie", fCreator: "Création", fLangs: "Langues", fRepo: "Code source", fAi: "IA", fGenres: "Genres",
    playNow: (name) => `Jouer à ${name}`, similar: "D'autres jeux du même genre", opens: "Ouvre le jeu sur le site de son créateur, dans un nouvel onglet.",
    and: " et ",
    video: "Vidéo", videoFrom: (who) => `La présentation du jeu par son créateur${who ? `, publiée par ${who}` : ""} sur X.`,
    videoLoad: "Afficher la vidéo depuis X", videoNote: `Si tu cliques, X reçoit ton adresse IP, des informations sur ton navigateur et la page consultée, et peut utiliser des cookies (<a href="https://x.com/privacy" target="_blank" rel="noopener">confidentialité</a>, <a href="https://help.x.com/en/rules-and-policies/x-cookies" target="_blank" rel="noopener">cookies</a>). Sans clic, rien n'est envoyé à X.`, videoLink: "Ouvrir le post sur X", videoAlt: (name) => `Vidéo de gameplay de ${name}`,
  },
};

// ---------- Aides ----------
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const icon = (name, cls = "") =>
  `<svg class="icon${cls ? " " + cls : ""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;
const ext = (url, label) => `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(label)}${icon("arrow-up-right", "ext")}</a>`;
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

function localize(game, locale) {
  const en = EN[game.id] || {};
  const langs = (LANGS[game.id] && LANGS[game.id].langs) || LANGS[game.id] || ["en"];
  return {
    ...game,
    name: locale === "en" ? en.name || game.name : game.name,
    desc: locale === "en" ? en.desc || game.desc : game.desc,
    tags: game.tags.map((t) => ({ key: t, label: locale === "en" ? TAGS_EN[t] || t : t })),
    tech: locale === "en" ? techEn(game.tech) : game.tech,
    ai: game.ai ? (locale === "en" ? aiEn(game.ai) : game.ai) : null,
    langs: Array.isArray(langs) ? langs : ["en"],
    img: thumbnail(game.id),
    preview: hasFile(`videos/${game.id}.mp4`) ? `videos/${game.id}.mp4` : null,
    full: hasFile(`videos/${game.id}-full.mp4`) ? `videos/${game.id}-full.mp4` : null,
    post: (VIDEOS[game.id] && VIDEOS[game.id].post) || null,
  };
}

const gameUrl = (t, id) => SITE + t.gameDir + id + "/";
const gamePath = (t, id) => "/" + t.gameDir + id + "/";

function card(game, t, base, names, index) {
  const media = game.img
    ? `<img src="${base}${game.img}" alt="${esc(t.thumbAlt(game.name))}" width="960" height="540" ${index < 3 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`
    : `<span class="placeholder" aria-hidden="true">${esc(game.name.charAt(0))}</span>`;
  const meta = [`<li>${icon("box")}<span>${esc(game.tech)}</span></li>`];
  if (game.creator) meta.push(`<li>${icon("user-round")}<span>${t.by} ${game.creatorUrl ? ext(game.creatorUrl, game.creator) : esc(game.creator)}</span></li>`);
  meta.push(`<li>${icon("languages")}<span>${game.langs.map((l) => esc(names(l))).join(", ")}</span></li>`);
  if (game.repo) meta.push(`<li>${icon("code-xml")}<span>${ext(game.repo, game.repo.replace("https://github.com/", ""))}</span></li>`);
  if (game.ai) meta.push(`<li>${icon("sparkles")}<span>${esc(game.ai)}</span></li>`);
  const search = [game.name, game.desc, game.creator || "", game.tech, game.tags.map((x) => x.label).join(" ")].join(" ").toLowerCase();
  return `<li class="card" data-tags="${esc(game.tags.map((x) => x.key).join("|"))}" data-langs="${game.langs.join(" ")}" data-search="${esc(search)}">
  <article>
    <a class="card-media" href="${gamePath(t, game.id)}" tabindex="-1" aria-hidden="true"${game.preview ? ` data-preview="/${game.preview}"` : ""}>${media}</a>
    <div class="card-body">
      <div class="card-title">
        <h3><a href="${gamePath(t, game.id)}">${esc(game.name)}</a></h3>
        <a class="play" href="${esc(game.url)}" target="_blank" rel="noopener" aria-label="${esc(t.playLabel(game.name))}">${icon("play")}${t.play}</a>
      </div>
      <p class="desc">${esc(game.desc)}</p>
      <ul class="tags">${game.tags.map((x) => `<li>${esc(x.label)}</li>`).join("")}</ul>
      <ul class="meta">${meta.join("")}</ul>
    </div>
  </article>
</li>`;
}

function head(t, other, meta) {
  return `<!DOCTYPE html>
<html lang="${t.htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(meta.title)}</title>
<meta name="description" content="${esc(meta.description)}">
<meta name="robots" content="index, follow, max-image-preview:large">
<link rel="canonical" href="${meta.url}">
<link rel="alternate" hreflang="en" href="${meta.en}">
<link rel="alternate" hreflang="fr" href="${meta.fr}">
<link rel="alternate" hreflang="x-default" href="${meta.en}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(t.brand)}">
<meta property="og:title" content="${esc(meta.ogTitle)}">
<meta property="og:description" content="${esc(meta.description)}">
<meta property="og:url" content="${meta.url}">
<meta property="og:locale" content="${t.ogLocale}">
<meta property="og:locale:alternate" content="${other.ogLocale}">
<meta property="og:image" content="${meta.image}">
<meta property="og:image:width" content="${meta.imageW}">
<meta property="og:image:height" content="${meta.imageH}">
<meta property="og:image:alt" content="${esc(meta.ogTitle)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(meta.ogTitle)}">
<meta name="twitter:description" content="${esc(meta.description)}">
<meta name="twitter:image" content="${meta.image}">
<meta name="theme-color" content="#f8f5f2">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/fonts/outfit-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/styles.css">
<script type="application/ld+json">${JSON.stringify(meta.jsonLd).replace(/</g, "\\u003c")}</script>
</head>
<body>`;
}

function header(t, meta, isHome) {
  const home = "/" + t.dir;
  return `<a class="skip" href="#main">${t.navGames}</a>
<header class="site-header wrap">
  <a class="brand" href="${home}" aria-label="${esc(t.brand)}">
    <img src="/logo/manette.svg" alt="" width="69" height="42">
    <span>Games</span>
  </a>
  <nav aria-label="${esc(t.navLabel)}">
    <a href="${isHome ? "" : home}#selection"${isHome ? ' class="is-active"' : ""}>${t.navGames}</a>
    <a href="${isHome ? "" : home}#about">${t.navAbout}</a>
    <span class="lang-switch" role="group" aria-label="${esc(t.switchLabel)}">
      ${icon("globe")}
      <a href="${meta.en.replace(SITE, "/")}" hreflang="en" lang="en"${t.lang === "en" ? ' aria-current="true"' : ""}>EN</a>
      <a href="${meta.fr.replace(SITE, "/")}" hreflang="fr" lang="fr"${t.lang === "fr" ? ' aria-current="true"' : ""}>FR</a>
    </span>
  </nav>
</header>`;
}

function footer(t, other, meta) {
  const date = new Date(UPDATED + "T12:00:00Z").toLocaleDateString(t.dateFmt, { day: "numeric", month: "long", year: "numeric" });
  return `<footer class="wrap site-footer">
  <span>${esc(t.brand)} · ${t.footer} <time datetime="${UPDATED}">${date}</time></span>
  <a href="${meta[other.lang].replace(SITE, "/")}" hreflang="${other.lang}" lang="${other.lang}">${other.lang === "en" ? "English" : "Français"}</a>
</footer>`;
}

function videoGame(g, t) {
  return {
    "@type": "VideoGame", "@id": gameUrl(t, g.id) + "#game", name: g.name, url: gameUrl(t, g.id), sameAs: g.url, description: g.desc,
    genre: g.tags.map((x) => x.label), gamePlatform: "Web browser", applicationCategory: "Game", operatingSystem: "Any",
    inLanguage: g.langs,
    ...(g.img ? { image: SITE + g.img } : {}),
    ...(g.creator ? { author: { "@type": g.creator.startsWith("@") ? "Person" : "Organization", name: g.creator, ...(g.creatorUrl ? { url: g.creatorUrl } : {}) } } : {}),
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD", availability: "https://schema.org/InStock" },
  };
}

function page(locale) {
  const t = T[locale];
  const other = locale === "en" ? T.fr : T.en;
  const base = "/";
  const url = SITE + t.dir;
  const display = new Intl.DisplayNames([t.htmlLang], { type: "language" });
  const names = (code) => cap(display.of(code) || code);
  const games = NEWEST_FIRST.map((g) => localize(g, locale));

  const tagCount = new Map();
  const langCount = new Map();
  games.forEach((g) => {
    g.tags.forEach((x) => tagCount.set(x.key, { label: x.label, n: (tagCount.get(x.key)?.n || 0) + 1 }));
    g.langs.forEach((l) => langCount.set(l, (langCount.get(l) || 0) + 1));
  });
  const tags = [...tagCount.entries()].sort((a, b) => b[1].n - a[1].n || a[1].label.localeCompare(b[1].label, locale));
  const langs = [...langCount.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", "@id": SITE + "#website", url: SITE, name: T.en.brand, inLanguage: ["en-US", "fr"] },
      {
        "@type": "CollectionPage", "@id": url + "#page", url, name: t.title, description: t.description, inLanguage: t.htmlLang,
        isPartOf: { "@id": SITE + "#website" }, dateModified: UPDATED, primaryImageOfPage: SITE + "og.png",
        mainEntity: {
          "@type": "ItemList", numberOfItems: games.length,
          itemListElement: games.map((g, i) => ({ "@type": "ListItem", position: i + 1, url: gameUrl(t, g.id), name: g.name })),
        },
      },
      {
        "@type": "FAQPage", "@id": url + "#faq", inLanguage: t.htmlLang,
        mainEntity: t.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
      },
    ],
  };
  const meta = { title: t.title, description: t.description, ogTitle: t.ogTitle, url, en: SITE, fr: SITE + "fr/", image: SITE + "og.png", imageW: 1200, imageH: 630, jsonLd };

  return `${head(t, other, meta)}
${header(t, meta, true)}

<main id="main">
  <section class="hero wrap">
    <div class="hero-text">
      <h1><span class="h1-line">${esc(t.h1a)}<svg class="sparks" viewBox="0 0 54 50" aria-hidden="true"><path d="M6 6l3 16M30 8 20 26M50 34l-18 6" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/></svg></span> <mark>${esc(t.h1b)}</mark></h1>
      <p class="lead">${esc(t.lead)}</p>
      <ul class="badges">
        <li>${icon("zap")}${t.badges[0]}</li>
        <li>${icon("ban")}${t.badges[1]}</li>
        <li>${icon("app-window")}${t.badges[2]}</li>
      </ul>
    </div>
    <div class="hero-art" data-hero-art>
      <img src="/hero/paysage-pixel-art.png" alt="${esc(t.heroAlt)}" width="751" height="317" fetchpriority="high">
    </div>
  </section>

  <section id="selection" class="wrap selection" aria-labelledby="selection-title">
    <div class="selection-head">
      <h2 id="selection-title">${t.selection} <span id="count" class="count" aria-live="polite">${t.games(games.length)}</span></h2>
      <label class="search">
        <span class="sr-only">${t.searchLabel}</span>
        ${icon("search")}
        <input id="search" type="search" placeholder="${esc(t.searchPlaceholder)}" autocomplete="off">
      </label>
    </div>
    <div class="filter-row">
      <div id="genres" class="filters" role="group" aria-label="${esc(t.genreLabel)}">
        <button type="button" data-tag="" aria-pressed="true">${t.all}</button>
        ${tags.map(([key, v]) => `<button type="button" data-tag="${esc(key)}" aria-pressed="false">${esc(v.label)} <span>${v.n}</span></button>`).join("\n        ")}
      </div>
      <div id="langs" class="filters filters-lang" role="group" aria-label="${esc(t.langFilterLabel)}">
        <span class="filters-title">${icon("languages")}${t.langFilterLabel}</span>
        ${langs.map(([code, n]) => `<button type="button" data-lang="${code}" aria-pressed="false">${esc(names(code))} <span>${n}</span></button>`).join("\n        ")}
      </div>
    </div>
    <ul id="grid" class="grid">
${games.map((g, i) => card(g, t, base, names, i)).join("\n")}
    </ul>
    <p id="empty" class="empty" hidden>${t.empty} <button type="button" id="reset">${t.reset}</button></p>
  </section>

  <section id="about" class="wrap about" aria-labelledby="about-title">
    <h2 id="about-title">${t.aboutTitle}</h2>
    ${t.about.map((p) => `<p>${p}</p>`).join("\n    ")}
    <h2 class="faq-title">${t.faqTitle}</h2>
    <dl class="faq">
      ${t.faq.map(([q, a]) => `<div><dt>${esc(q)}</dt><dd>${esc(a)}</dd></div>`).join("\n      ")}
    </dl>
  </section>
</main>

${footer(t, other, meta)}

<script>window.I18N=${JSON.stringify({ one: t.games(1), many: t.games(2).replace("2", "{n}") })};</script>
<script src="/app.js" defer></script>
<script src="/hero/hero-art.js" defer></script>
</body>
</html>
`;
}

function gamePage(locale, raw) {
  const t = T[locale];
  const other = locale === "en" ? T.fr : T.en;
  const display = new Intl.DisplayNames([t.htmlLang], { type: "language" });
  const names = (code) => cap(display.of(code) || code);
  const g = localize(raw, locale);
  const url = gameUrl(t, g.id);
  const list = (items) => (items.length > 1 ? items.slice(0, -1).join(", ") + t.and + items[items.length - 1] : items[0]);
  const genres = g.tags.map((x) => x.label.toLowerCase());
  const langNames = g.langs.map((l) => (locale === "en" ? names(l) : names(l).toLowerCase()));
  const intro = t.gameIntro(g, locale === "en" ? genres.join(" and ") : genres.join(", "), list(langNames));

  const tagKeys = raw.tags;
  const similar = GAMES.filter((o) => o.id !== raw.id)
    .map((o) => ({ o, score: o.tags.filter((x) => tagKeys.includes(x)).length }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((x) => localize(x.o, locale));

  const facts = [[t.fGenres, esc(g.tags.map((x) => x.label).join(", "))], [t.fTech, esc(g.tech)]];
  if (g.creator) facts.push([t.fCreator, g.creatorUrl ? ext(g.creatorUrl, g.creator) : esc(g.creator)]);
  facts.push([t.fLangs, esc(g.langs.map(names).join(", "))]);
  if (g.repo) facts.push([t.fRepo, ext(g.repo, g.repo.replace("https://github.com/", ""))]);
  if (g.ai) facts.push([t.fAi, esc(cap(g.ai))]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        ...videoGame(g, t),
        ...(g.repo ? { isBasedOn: g.repo } : {}),
        ...(g.full || g.preview
          ? { trailer: { "@type": "VideoObject", name: t.videoAlt(g.name), description: g.desc, contentUrl: SITE + (g.full || g.preview), thumbnailUrl: g.img ? SITE + g.img : SITE + "og.png", uploadDate: UPDATED } }
          : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: t.brand, item: SITE + t.dir },
          { "@type": "ListItem", position: 2, name: g.name, item: url },
        ],
      },
    ],
  };
  const meta = {
    title: t.gameTitle(g), description: t.gameDesc(g), ogTitle: t.gameTitle(g).split(" | ")[0], url,
    en: gameUrl(T.en, g.id), fr: gameUrl(T.fr, g.id),
    image: g.img ? SITE + g.img : SITE + "og.png", imageW: g.img ? 960 : 1200, imageH: g.img ? 540 : 630, jsonLd,
  };

  return `${head(t, other, meta)}
${header(t, meta, false)}

<main id="main" class="wrap game">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="/${t.dir}">${t.home}</a><span aria-hidden="true">/</span><span aria-current="page">${esc(g.name)}</span></nav>
  <article class="game-main">
    <div class="game-side">
      <div class="game-media">${
        g.full || g.preview
          ? `<video src="/${g.full || g.preview}"${g.img ? ` poster="/${g.img}"` : ""} ${g.full ? "controls" : "autoplay loop"} muted playsinline preload="metadata" width="960" height="540" aria-label="${esc(t.videoAlt(g.name))}"></video>`
          : g.img
            ? `<img src="/${g.img}" alt="${esc(t.thumbAlt(g.name))}" width="960" height="540" fetchpriority="high">`
            : `<span class="placeholder" aria-hidden="true">${esc(g.name.charAt(0))}</span>`
      }</div>
      ${g.post ? `<section class="game-video" aria-labelledby="video-title">
        <h2 id="video-title">${t.video}</h2>
        <p>${esc(t.videoFrom(g.creator && g.creator.startsWith("@") ? g.creator : ""))}</p>
        <div class="x-embed" data-post="${esc(g.post)}" data-lang="${t.lang}">
          <button type="button" class="x-load">${icon("play")}${t.videoLoad}</button>
          <span class="x-note">${t.videoNote} <a href="${esc(g.post)}" target="_blank" rel="noopener">${t.videoLink}${icon("arrow-up-right", "ext")}</a></span>
        </div>
      </section>` : ""}
    </div>
    <div class="game-info">
      <h1>${esc(g.name)}</h1>
      <ul class="tags">${g.tags.map((x) => `<li>${esc(x.label)}</li>`).join("")}</ul>
      <p class="game-desc">${esc(g.desc)}</p>
      <p class="game-intro">${esc(intro)}</p>
      <a class="play play-big" href="${esc(g.url)}" target="_blank" rel="noopener">${icon("play")}${esc(t.playNow(g.name))}</a>
      <p class="game-note">${t.opens}</p>
      <h2>${t.facts}</h2>
      <dl class="facts">
        ${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("\n        ")}
      </dl>
    </div>
  </article>
  ${similar.length ? `<section class="similar" aria-labelledby="similar-title">
    <h2 id="similar-title">${t.similar}</h2>
    <ul class="grid">
${similar.map((x) => card(x, t, "/", names, 9)).join("\n")}
    </ul>
  </section>` : ""}
</main>

${footer(t, other, meta)}
<script src="/app.js" defer></script>
</body>
</html>
`;
}

fs.writeFileSync(path.join(ROOT, "index.html"), page("en"));
fs.mkdirSync(path.join(ROOT, "fr"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "fr/index.html"), page("fr"));

for (const dir of ["games", "fr/jeux"]) fs.rmSync(path.join(ROOT, dir), { recursive: true, force: true });
for (const locale of ["en", "fr"]) {
  for (const game of GAMES) {
    const dir = path.join(ROOT, T[locale].gameDir, game.id);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "index.html"), gamePage(locale, game));
  }
}

const entry = (en, fr) => {
  const alt = `<xhtml:link rel="alternate" hreflang="en" href="${en}"/><xhtml:link rel="alternate" hreflang="fr" href="${fr}"/><xhtml:link rel="alternate" hreflang="x-default" href="${en}"/>`;
  return `  <url><loc>${en}</loc><lastmod>${UPDATED}</lastmod>${alt}</url>\n  <url><loc>${fr}</loc><lastmod>${UPDATED}</lastmod>${alt}</url>`;
};
fs.writeFileSync(
  path.join(ROOT, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${[entry(SITE, SITE + "fr/"), ...GAMES.map((g) => entry(gameUrl(T.en, g.id), gameUrl(T.fr, g.id)))].join("\n")}
</urlset>
`
);
fs.writeFileSync(path.join(ROOT, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`);

const noThumb = GAMES.filter((g) => !thumbnail(g.id)).map((g) => g.id);
const withVideo = GAMES.filter((g) => hasFile(`videos/${g.id}.mp4`)).length;
const noLang = GAMES.filter((g) => !LANGS[g.id]).map((g) => g.id);
const noDate = GAMES.filter((g) => !Date.parse(ADDED[g.id])).map((g) => g.id);
console.log(`${GAMES.length} jeux · sans vignette : ${noThumb.length} · sans langue renseignée : ${noLang.length} · sans date d'ajout : ${noDate.length} · aperçus vidéo : ${withVideo} · posts X : ${Object.keys(VIDEOS).length}`);
