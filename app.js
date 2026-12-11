// Filtres de la sélection : genre (un seul), langues (une ou plusieurs), recherche texte.
// Les fiches sont déjà dans le HTML ; ce script ne fait que les masquer ou les afficher.
(function () {
  var cards = Array.prototype.slice.call(document.querySelectorAll("#grid .card"));
  var genres = document.getElementById("genres");
  var langs = document.getElementById("langs");
  var search = document.getElementById("search");
  var count = document.getElementById("count");
  var empty = document.getElementById("empty");
  var reset = document.getElementById("reset");
  var i18n = window.I18N || { one: "1", many: "{n}" };
  if (!cards.length || !genres) return;

  var state = { tag: "", langs: [], query: "" };

  function readUrl() {
    var params = new URLSearchParams(location.search);
    state.tag = params.get("genre") || "";
    state.langs = (params.get("lang") || "").split(",").filter(Boolean);
    state.query = params.get("q") || "";
    search.value = state.query;
  }

  function writeUrl() {
    var params = new URLSearchParams();
    if (state.tag) params.set("genre", state.tag);
    if (state.langs.length) params.set("lang", state.langs.join(","));
    if (state.query) params.set("q", state.query);
    var qs = params.toString();
    history.replaceState(null, "", location.pathname + (qs ? "?" + qs : "") + location.hash);
  }

  function render() {
    var query = state.query.trim().toLowerCase();
    var shown = 0;
    cards.forEach(function (card) {
      var tags = card.dataset.tags.split("|");
      var cardLangs = card.dataset.langs.split(" ");
      var ok =
        (!state.tag || tags.indexOf(state.tag) !== -1) &&
        (!state.langs.length || state.langs.some(function (l) { return cardLangs.indexOf(l) !== -1; })) &&
        (!query || card.dataset.search.indexOf(query) !== -1);
      card.hidden = !ok;
      if (ok) shown++;
    });
    genres.querySelectorAll("button").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.tag === state.tag));
    });
    langs.querySelectorAll("button").forEach(function (b) {
      b.setAttribute("aria-pressed", String(state.langs.indexOf(b.dataset.lang) !== -1));
    });
    count.textContent = shown === 1 ? i18n.one : i18n.many.replace("{n}", shown);
    empty.hidden = shown > 0;
  }

  function update() {
    writeUrl();
    render();
  }

  genres.addEventListener("click", function (event) {
    var button = event.target.closest("button");
    if (!button) return;
    state.tag = button.dataset.tag;
    update();
  });

  langs.addEventListener("click", function (event) {
    var button = event.target.closest("button");
    if (!button) return;
    var lang = button.dataset.lang;
    var index = state.langs.indexOf(lang);
    if (index === -1) state.langs.push(lang);
    else state.langs.splice(index, 1);
    update();
  });

  search.addEventListener("input", function () {
    state.query = search.value;
    update();
  });

  reset.addEventListener("click", function () {
    state = { tag: "", langs: [], query: "" };
    search.value = "";
    update();
  });

  readUrl();
  render();
})();

// Aperçus vidéo des fiches : lecture muette en boucle au survol (souris) ou quand la fiche
// passe au centre de l'écran (tactile). La vidéo n'est téléchargée qu'à ce moment-là.
(function () {
  var medias = Array.prototype.slice.call(document.querySelectorAll(".card-media[data-preview]"));
  if (!medias.length) return;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var saveData = navigator.connection && navigator.connection.saveData;
  if (reduce || saveData) return;

  var current = null;

  function start(media) {
    if (current === media) return;
    if (current) stop(current);
    current = media;
    var video = media.querySelector("video");
    if (!video) {
      video = document.createElement("video");
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.setAttribute("playsinline", "");
      video.preload = "auto";
      video.src = media.dataset.preview;
      video.addEventListener("playing", function () { media.classList.add("is-playing"); });
      media.appendChild(video);
    }
    var attempt = video.play();
    if (attempt && attempt.catch) attempt.catch(function () {});
  }

  function stop(media) {
    var video = media.querySelector("video");
    if (video) video.pause();
    media.classList.remove("is-playing");
    if (current === media) current = null;
  }

  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    medias.forEach(function (media) {
      var card = media.closest(".card");
      card.addEventListener("pointerenter", function () { start(media); });
      card.addEventListener("pointerleave", function () { stop(media); });
      card.addEventListener("focusin", function () { start(media); });
      card.addEventListener("focusout", function () { stop(media); });
    });
  } else if ("IntersectionObserver" in window) {
    // Bande horizontale au milieu de l'écran : une seule fiche à la fois s'y trouve.
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) start(entry.target);
        else stop(entry.target);
      });
    }, { rootMargin: "-45% 0px -45% 0px", threshold: 0 });
    medias.forEach(function (media) { observer.observe(media); });
  }
})();

// Vidéo du créateur sur la page d'un jeu : le lecteur de X n'est chargé qu'après un clic.
(function () {
  var box = document.querySelector(".x-embed");
  if (!box) return;
  box.querySelector(".x-load").addEventListener("click", function () {
    var quote = document.createElement("blockquote");
    quote.className = "twitter-tweet";
    quote.setAttribute("data-media-max-width", "720");
    quote.setAttribute("data-dnt", "true");
    quote.setAttribute("data-lang", box.dataset.lang);
    var link = document.createElement("a");
    link.href = box.dataset.post.replace("https://x.com/", "https://twitter.com/");
    quote.appendChild(link);
    box.replaceChildren(quote);
    var script = document.createElement("script");
    script.src = "https://platform.twitter.com/widgets.js";
    script.async = true;
    document.body.appendChild(script);
  });
})();
