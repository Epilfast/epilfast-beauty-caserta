const BUSINESS = {
  phoneDisplay: "351 995 4908",
  phone: "393519954908",
  address: "Via Ferrarecce 189, 81100 Caserta CE",
  bookingUrl: "https://www.bewelly.it/epilfast-beauty-caserta-4290#services-panel",
  instagram: "https://www.instagram.com/epilfastbeautycaserta/",
  whatsappIntro: "Ciao Epilfast Beauty, vorrei ricevere informazioni."
};

const SERVICES = globalThis.EPILFAST_SERVICES || [];
const PACKAGES = globalThis.EPILFAST_PACKAGES || [];

const navItems = [
  ["index.html","Home"],["chi-siamo.html","Chi siamo"],["listino.html","Listino"],["/offerte/","Offerte"],["contatti.html","Contatti"],["legal.html","Privacy"]
];

const CONSENT_KEY = "epilfast_consent_v1";
const CONSENT_MAX_AGE = 180 * 24 * 60 * 60 * 1000;

function setElementInert(element, inert) {
  if (!element) return;
  element.inert = inert;
  if (inert) {
    element.setAttribute("inert", "");
    element.setAttribute("aria-hidden", "true");
  } else {
    element.removeAttribute("inert");
    element.removeAttribute("aria-hidden");
  }
}

function visibleFocusable(container) {
  return [...container.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
    .filter(element => element.getClientRects().length > 0 && getComputedStyle(element).visibility !== "hidden");
}

function currentPage() {
  const page = location.pathname.replace(/\/+$/, "").split("/").pop().replace(/\.html$/, "") || "index";
  if (page === "listino-epilazione-laser") return "listino.html";
  if (page === "promo" || page === "offerte") return "/offerte/";
  if (["privacy", "privacy-policy", "cookie-policy"].includes(page)) return "legal.html";
  return `${page}.html`;
}

function headerTemplate() {
  const current = currentPage();
  const links = navItems.map(([href,label]) => `<a href="${href.startsWith("/") ? href : "/" + href}" ${current === href ? 'aria-current="page"' : ""}>${label}</a>`).join("");
  return `<a class="skip-link" href="#main">Vai al contenuto</a>
    <div class="topline"><div class="container topline__inner"><span>Centro di estetica avanzata · Caserta</span><a href="tel:+${BUSINESS.phone}">${BUSINESS.phoneDisplay}</a></div></div>
    <div class="site-header"><nav class="nav" aria-label="Navigazione principale">
      <a class="brand" href="/" aria-label="Epilfast Beauty, home"><img src="/assets/epilfast-logo.webp" width="190" height="74" alt="Epilfast Beauty Caserta"></a>
      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="nav-links" aria-label="Apri il menu">Menu</button>
      <div class="nav__links" id="nav-links">${links}<a class="btn btn--small" href="/listino.html">Scegli e prenota</a></div>
    </nav></div>`;
}

function footerTemplate() {
  return `<footer class="site-footer"><div class="container">
    <div class="footer-grid">
      <div class="footer-intro"><img class="footer-brand" src="/assets/epilfast-logo.webp" width="230" height="90" alt="Epilfast Beauty Caserta"><p>Centro di estetica avanzata a Caserta.</p></div>
      <div><h3>Il centro</h3><div class="footer-links"><a href="/chi-siamo.html">Chi siamo</a><a href="/listino.html">Listino e prenotazioni</a><a href="/offerte/">Offerte</a><button class="footer-cookie-button" type="button" data-open-guide>Guida ai trattamenti</button><a href="/contatti.html">Contatti</a></div></div>
      <div><h3>Come trovarci</h3><div class="footer-links"><a href="tel:+${BUSINESS.phone}">${BUSINESS.phoneDisplay}</a><a href="https://maps.google.com/?q=Via+Ferrarecce+189+Caserta" target="_blank" rel="noopener">${BUSINESS.address}</a><a href="${BUSINESS.instagram}" target="_blank" rel="noopener">Instagram</a></div></div>
      <div><h3>Privacy e cookie</h3><div class="footer-links"><a href="/legal.html#privacy">Privacy Policy</a><a href="/legal.html#cookie">Cookie Policy</a><button class="footer-cookie-button" type="button" data-cookie-settings>Preferenze cookie</button></div></div>
    </div>
    <div class="footer-legal" aria-label="Dati legali dell'impresa"><strong>Francesco De Tito · impresa individuale</strong><span>P. IVA 04366440610 · C.F. DTTFNC69H30F839E · REA CE-333349</span><span>Sede legale: Via Ferrarecce 189, 81100 Caserta (CE)</span><a href="mailto:francesco.detito@legalmail.it">PEC: francesco.detito@legalmail.it</a></div>
    <div class="footer-bottom"><span>© ${new Date().getFullYear()} Epilfast Beauty Caserta</span><span class="coreone-credit">Creato per <a href="https://coreone.it/" target="_blank" rel="noopener">coreone.it</a></span></div>
  </div></footer>`;
}

function injectChrome() {
  const header = document.querySelector("#site-header");
  const footer = document.querySelector("#site-footer");
  if (header) {
    header.innerHTML = headerTemplate();
    header.querySelector(".skip-link").href = `${location.pathname}${location.search}#main`;
  }
  if (footer) footer.outerHTML = footerTemplate();
  const toggle = document.querySelector(".menu-toggle");
  const menuBackground = () => [document.querySelector("#main"), document.querySelector(".site-footer"), document.querySelector(".topline"), document.querySelector(".brand"), document.querySelector(".whatsapp-signature"), document.querySelector(".consent-banner")];
  const setMenu = open => {
    document.body.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Chiudi il menu" : "Apri il menu");
    toggle.textContent = open ? "Chiudi" : "Menu";
    menuBackground().forEach(element => setElementInert(element, open));
  };
  toggle?.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
  document.querySelectorAll(".nav__links a").forEach(link => link.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", event => {
    if (!document.body.classList.contains("menu-open")) return;
    if (event.key === "Escape") {
      event.preventDefault();
      setMenu(false);
      toggle.focus();
      return;
    }
    if (event.key !== "Tab") return;
    const focusable = [toggle, ...visibleFocusable(document.querySelector(".nav__links"))];
    const first = focusable[0];
    const last = focusable.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
  window.addEventListener("resize", () => {
    if (innerWidth > 980 && document.body.classList.contains("menu-open")) setMenu(false);
  });
}

function whatsappUrl(message) {
  return `https://wa.me/${BUSINESS.phone}?text=${encodeURIComponent(message)}`;
}

function setPromoInquiryLinks(container = document) {
  container.querySelectorAll("a[data-promo-inquiry]").forEach(link => {
    link.href = whatsappUrl(`Ciao Epilfast Beauty, vorrei informazioni sulla promozione ${link.dataset.promoInquiry}.`);
  });
}

function setupOfferPosters() {
  const dialog = document.querySelector(".offer-poster-dialog");
  if (!dialog?.showModal) return;
  const title = dialog.querySelector("h2");
  const image = dialog.querySelector("img");
  document.querySelectorAll("a[data-offer-poster]").forEach(link => {
    link.addEventListener("click", event => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      title.textContent = link.dataset.offerPoster;
      image.alt = link.querySelector("img").alt;
      image.src = link.href;
      dialog.showModal();
    });
  });
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function injectWhatsAppSignature() {
  if (document.querySelector(".whatsapp-signature")) return;
  const signature = document.createElement("a");
  signature.className = "whatsapp-signature";
  signature.href = whatsappUrl(BUSINESS.whatsappIntro);
  signature.target = "_blank";
  signature.rel = "noopener";
  signature.setAttribute("aria-label", "Parla con Epilfast Beauty su WhatsApp");
  signature.innerHTML = `<span class="whatsapp-signature__monogram" aria-hidden="true"></span>
    <span class="whatsapp-signature__copy"><small>Parla con noi</small><strong>WhatsApp</strong></span>`;
  document.body.append(signature);

  let pendingFrame = 0;
  let settleTimer = 0;
  const positionSignature = () => {
    signature.style.setProperty("--whatsapp-lift", "0px");
    const signatureRect = signature.getBoundingClientRect();
    const blockers = [];
    document.querySelectorAll(".cta-band, .site-footer, [data-cookie-banner], .cookie-banner, #cookie-banner").forEach(blocker => {
      if (blocker.hidden || getComputedStyle(blocker).display === "none") return;
      const blockerRect = blocker.getBoundingClientRect();
      const horizontalOverlap = signatureRect.left < blockerRect.right && signatureRect.right > blockerRect.left;
      if (horizontalOverlap) blockers.push(blockerRect);
    });
    let candidateBottom = signatureRect.bottom;
    for (let index = 0; index <= blockers.length; index += 1) {
      const candidateTop = candidateBottom - signatureRect.height;
      const collision = blockers.find(rect => candidateTop < rect.bottom + 14 && candidateBottom > rect.top - 14);
      if (!collision) break;
      candidateBottom = Math.min(candidateBottom, collision.top - 14);
    }
    const lift = Math.max(0, Math.ceil(signatureRect.bottom - candidateBottom));
    signature.style.setProperty("--whatsapp-lift", `${lift}px`);
  };
  const updatePosition = () => {
    cancelAnimationFrame(pendingFrame);
    clearTimeout(settleTimer);
    pendingFrame = requestAnimationFrame(positionSignature);
    settleTimer = setTimeout(positionSignature, 120);
  };

  window.addEventListener("scroll", updatePosition, { passive: true });
  window.addEventListener("resize", updatePosition);
  new MutationObserver(updatePosition).observe(document.body, {
    childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"]
  });
  updatePosition();
}

function renderMapPlaceholder(container) {
  container.innerHTML = `<div class="map-placeholder"><p class="eyebrow">Contenuto esterno facoltativo</p><h2>Mappa disattivata</h2><p>Google Maps viene caricato soltanto dopo il consenso ai contenuti funzionali.</p><div class="btn-row"><button class="btn" type="button" data-cookie-settings>Gestisci preferenze</button><a class="btn btn--outline" href="https://maps.google.com/?q=Via+Ferrarecce+189+Caserta" target="_blank" rel="noopener">Apri Google Maps</a></div></div>`;
}

function applyConsentPreferences(preferences) {
  document.documentElement.dataset.functionalConsent = String(Boolean(preferences.functional));
  document.querySelectorAll('[data-consent-service="google-maps"]').forEach(container => {
    if (preferences.functional) {
      if (container.querySelector("iframe")) return;
      const iframe = document.createElement("iframe");
      iframe.className = "map-frame";
      iframe.title = container.dataset.mapTitle || "Mappa Epilfast Beauty Caserta";
      iframe.loading = "lazy";
      iframe.referrerPolicy = "no-referrer-when-downgrade";
      iframe.src = container.dataset.mapSrc;
      container.replaceChildren(iframe);
    } else if (container.querySelector("iframe") || !container.querySelector(".map-placeholder")) {
      renderMapPlaceholder(container);
    }
  });
}

function readConsentPreferences() {
  try {
    const stored = JSON.parse(localStorage.getItem(CONSENT_KEY));
    if (!stored || stored.version !== 1 || Number(stored.expiresAt) <= Date.now()) {
      localStorage.removeItem(CONSENT_KEY);
      return null;
    }
    return { necessary: true, functional: Boolean(stored.functional) };
  } catch {
    return null;
  }
}

function setupConsentManager() {
  if (!document.querySelector(".consent-banner")) {
    document.body.insertAdjacentHTML("beforeend", `<section class="consent-banner" data-cookie-banner role="dialog" aria-modal="false" aria-labelledby="consent-title" hidden>
      <div class="consent-banner__content"><div><p class="eyebrow">Privacy e preferenze</p><h2 id="consent-title">Scegli cosa attivare</h2><p>Usiamo solo la memoria tecnica della tua scelta. Google Maps resta disattivato finché non accetti i contenuti funzionali. Nessun analytics o profilazione.</p><a href="/legal.html#cookie">Leggi la Cookie Policy</a></div>
      <div class="consent-banner__actions"><button class="btn btn--outline" type="button" data-consent-reject>Rifiuta</button><button class="btn btn--outline" type="button" data-consent-manage aria-expanded="false">Gestisci</button><button class="btn" type="button" data-consent-accept>Accetta</button></div>
      <div class="consent-preferences" data-consent-preferences hidden><div class="consent-choice"><span><strong>Necessari</strong><small>Memorizzano la scelta per 180 giorni.</small></span><input type="checkbox" checked disabled aria-label="Strumenti necessari sempre attivi"></div><label class="consent-choice"><span><strong>Funzionali</strong><small>Caricano Google Maps nella pagina Contatti.</small></span><input type="checkbox" data-consent-functional></label><button class="btn" type="button" data-consent-save>Salva preferenze</button></div></div>
    </section>`);
  }

  const banner = document.querySelector(".consent-banner");
  const preferencesPanel = banner.querySelector("[data-consent-preferences]");
  const functionalInput = banner.querySelector("[data-consent-functional]");
  const manageButton = banner.querySelector("[data-consent-manage]");
  const save = functional => {
    const now = Date.now();
    const preferences = { version: 1, necessary: true, functional: Boolean(functional), updatedAt: new Date(now).toISOString(), expiresAt: now + CONSENT_MAX_AGE };
    try { localStorage.setItem(CONSENT_KEY, JSON.stringify(preferences)); } catch { /* Il sito resta utilizzabile anche se lo storage è bloccato. */ }
    applyConsentPreferences(preferences);
    banner.hidden = true;
    preferencesPanel.hidden = true;
    manageButton.setAttribute("aria-expanded", "false");
  };
  const openSettings = () => {
    const stored = readConsentPreferences();
    functionalInput.checked = Boolean(stored?.functional);
    banner.hidden = false;
    preferencesPanel.hidden = false;
    manageButton.setAttribute("aria-expanded", "true");
    banner.querySelector("#consent-title").focus({ preventScroll: true });
  };

  banner.querySelector("#consent-title").setAttribute("tabindex", "-1");
  banner.querySelector("[data-consent-reject]").addEventListener("click", () => save(false));
  banner.querySelector("[data-consent-accept]").addEventListener("click", () => save(true));
  banner.querySelector("[data-consent-save]").addEventListener("click", () => save(functionalInput.checked));
  manageButton.addEventListener("click", () => {
    preferencesPanel.hidden = !preferencesPanel.hidden;
    manageButton.setAttribute("aria-expanded", String(!preferencesPanel.hidden));
    if (!preferencesPanel.hidden) functionalInput.focus();
  });
  document.addEventListener("click", event => {
    const settingsButton = event.target.closest("[data-cookie-settings]");
    if (!settingsButton || banner.contains(settingsButton)) return;
    event.preventDefault();
    openSettings();
  });

  const stored = readConsentPreferences();
  applyConsentPreferences(stored || { necessary: true, functional: false });
  banner.hidden = Boolean(stored);
}

function serviceCategory(service) {
  if (service.category === "Depilazione") {
    return /\blaser\b|\bmantenimento total body\b/i.test(service.name) ? "Laser" : "Cera";
  }
  if (/^(?:massaggio\b|bodyslimming.*\b(?:massaggio|massage)\b)/i.test(service.name)) return "Massaggio";
  if (service.category === "Massaggio") return "Corpo";
  if (service.category === "T.Modella" || /\bviso\b/i.test(service.name)) return "Viso";
  return service.category;
}

function isTechnology(service) {
  return /\b(?:carbossiterapia|criolipolisi|endomassaggio|endosphere|exentia|infrasonic|pressoterapia|radiofrequenza|sculpture|ultrasuoni|vacum)\b/i.test(service.name);
}

function isLaserCombination(service) {
  return serviceCategory(service) === "Laser" && service.name.includes("+");
}

function categoryLabel(category) {
  return { Laser: "Epilazione laser", Cera: "Depilazione con cera", "T.Modella": "Tecnologie", Combo: "Pacchetti", Massaggio: "Massaggi" }[category] || category;
}

function displayPrice(service) {
  const amount = service.price.trim().replace(/^da\s+/i, "");
  return /^0[,.]00\s*€$/.test(amount) ? "Chiedi il prezzo" : amount;
}

function serviceBookingUrl(service) {
  const text = encodeURIComponent(service.name).replaceAll("-", "%2D");
  return `${BUSINESS.bookingUrl}:~:text=${text}`;
}

function serviceBookingLinkAttributes(service) {
  const name = escapeHtml(service.name);
  return `href="${escapeHtml(serviceBookingUrl(service))}" data-bewelly-treatment="${name}" aria-label="Copia e apri BeWelly per ${name}"`;
}

function setupBewellyHandoff() {
  if (!document.querySelector("#price-grid, #laser-combinations")) return;
  document.addEventListener("click", async event => {
    const link = event.target.closest("a[data-bewelly-treatment]");
    if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

    event.preventDefault();
    const treatment = link.dataset.bewellyTreatment;
    try {
      await navigator.clipboard.writeText(treatment);
    } catch {
      const notice = link.closest("article, li").querySelector("[data-booking-copy-status]");
      const label = link.querySelector("[data-booking-label]");
      if (label) label.textContent = "Apri BeWelly";
      link.setAttribute("aria-label", `Apri BeWelly per ${treatment}`);
      link.removeAttribute("data-bewelly-treatment");
      notice.hidden = false;
      notice.textContent = `Copia manualmente “${treatment}”, poi apri BeWelly.`;
      return;
    }
    location.assign(link.href);
  });
}

function normalizedText(text) {
  return String(text || "").toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "").replace(/[^a-z0-9]+/g, " ").trim();
}

function setupPriceList() {
  const grid = document.querySelector("#price-grid");
  if (!grid) return;
  const search = document.querySelector("#service-search");
  const meta = document.querySelector("#results-meta");
  const chips = [...document.querySelectorAll("[data-category]")];
  const requested = new URLSearchParams(location.search).get("categoria");
  let active = requested === "Depilazione" || chips.some(chip => chip.dataset.category === requested) ? requested : "Tutti";
  search.value = (new URLSearchParams(location.search).get("cerca") || "").slice(0, 100);
  const updateChips = () => chips.forEach(chip => chip.setAttribute("aria-pressed", String(chip.dataset.category === active)));
  updateChips();

  function render() {
    const term = normalizedText(search.value);
    const filtered = SERVICES.filter(item => {
      const category = serviceCategory(item);
      const inCategory = active === "Tutti" || category === active ||
        (active === "Depilazione" && item.category === active) ||
        (active === "T.Modella" && isTechnology(item)) ||
        (active === "Combo" && isLaserCombination(item));
      return inCategory && normalizedText(`${item.name} ${categoryLabel(category)} ${item.description || ""}`).includes(term);
    });
    const packages = active === "Combo" ? PACKAGES.filter(item =>
      item.category !== "Buoni e prepagate" && normalizedText(`${item.name} ${item.detail}`).includes(term)) : [];
    meta.textContent = active === "Combo"
      ? `${filtered.length} combinazioni su BeWelly · ${packages.length} percorsi e abbonamenti`
      : `${filtered.length} trattament${filtered.length === 1 ? "o visibile" : "i visibili"}`;
    const servicesMarkup = filtered.map(item => `<article class="price-card">
      <div><div class="price-card__category">${escapeHtml(categoryLabel(serviceCategory(item)))}</div><h3>${escapeHtml(item.name)}</h3>${item.duration ? `<p class="price-card__duration">Durata: ${escapeHtml(item.duration)}</p>` : ""}${item.description ? `<p class="price-card__description">${escapeHtml(item.description)}</p>` : ""}</div>
      <div class="price-card__bottom"><span class="price-card__price">${escapeHtml(displayPrice(item))}</span><div class="price-card__actions"><button class="btn btn--outline btn--small" type="button" data-whatsapp-service="${item.bewellyId}" aria-label="Chiedi informazioni su ${escapeHtml(item.name)} via WhatsApp">WhatsApp</button><a class="btn btn--small" ${serviceBookingLinkAttributes(item)} aria-describedby="bewelly-search-hint booking-category-${item.bewellyId}"><span data-booking-label>Copia e apri BeWelly</span></a></div><p class="price-card__booking-category" id="booking-category-${item.bewellyId}">Su BeWelly · ${escapeHtml(item.category)}</p><p class="booking-copy-status" role="status" data-booking-copy-status hidden></p></div>
    </article>`).join("");
    const packagesMarkup = packages.length
      ? `<h3 class="price-grid__heading">Abbonamenti e percorsi</h3>${packages.map(packageCard).join("")}`
      : "";
    grid.innerHTML = servicesMarkup + packagesMarkup ||
      `<div class="empty-state"><h3>Nessun trattamento trovato</h3><p>Prova un'altra parola o torna a tutte le categorie.</p></div>`;
    setPromoInquiryLinks(grid);
  }
  search.addEventListener("input", render);
  chips.forEach(chip => chip.addEventListener("click", () => {
    active = chip.dataset.category;
    updateChips();
    render();
  }));
  grid.addEventListener("click", event => {
    const whatsappButton = event.target.closest("[data-whatsapp-service]");
    if (!whatsappButton) return;
    const service = SERVICES.find(item => item.bewellyId === Number(whatsappButton.dataset.whatsappService));
    if (!service) return;
    const details = [displayPrice(service), service.duration].filter(Boolean).join(" · ");
    const text = `Ciao Epilfast Beauty, vorrei informazioni sul trattamento “${service.name}” (${details}).`;
    window.open(whatsappUrl(text), "_blank", "noopener");
  });
  render();
}

function renderLaserCombinations() {
  const list = document.querySelector("#laser-combinations");
  if (!list) return;
  const combinations = SERVICES.filter(isLaserCombination);
  list.innerHTML = combinations.map(item => `<li><a class="offers-price-link" ${serviceBookingLinkAttributes(item)} aria-describedby="bewelly-laser-hint">
    <span>${escapeHtml(item.name.replace(/^Epilazione laser\s*/i, ""))}</span><strong>${escapeHtml(displayPrice(item))}</strong>
  </a><p class="booking-copy-status" role="status" data-booking-copy-status hidden></p></li>`).join("");
}

function packageCard(item) {
  const inquiry = [item.name, item.detail, item.price].filter(Boolean).join(" · ");
  return `<article class="offers-card">
      <h3>${escapeHtml(item.name)}</h3>
      ${item.detail ? `<p>${escapeHtml(item.detail)}</p>` : ""}
      <strong class="offers-price">${escapeHtml(item.price)}</strong>
      <a class="btn btn--outline btn--small" href="https://wa.me/${BUSINESS.phone}" data-promo-inquiry="${escapeHtml(inquiry)}" target="_blank" rel="noopener" aria-label="Chiedi su WhatsApp: ${escapeHtml(item.name)}, ${escapeHtml(item.price)}">Chiedi su WhatsApp</a>
    </article>`;
}

function renderPackages() {
  document.querySelectorAll("[data-package-category]").forEach(section => {
    const packages = PACKAGES.filter(item => item.category === section.dataset.packageCategory && item.name !== "Armonia Corporea");
    section.innerHTML = packages.map(packageCard).join("");
  });
}

const guideStopWords = new Set("a ai al che chi ci con costa costano cosa da del della di dimmi dove e fa fare funziona il in la le lo mi nel per posso quanto quante quale quali sedute seduta trattamento trattamenti un una vorrei sapere informazioni info sul sulla dura durata prezzo prezzi pacchetto pacchetti abbonamento abbonamenti offerta offerte promozione promozioni promo avete fate sua richiedere si".split(" "));
const guideWordForms = new Map([
  ["pressoterapie", "pressoterapia"],
  ["radiofrequenze", "radiofrequenza"],
  ["ceretta", "cera"], ["cerette", "cera"],
  ["epilazione", "laser"], ["baffetti", "baffetto"]
]);

function guideWords(text) {
  return normalizedText(text).split(" ").filter(word => word && !guideStopWords.has(word))
    .map(word => guideWordForms.get(word) || word);
}

function guideAnswer(question) {
  const term = normalizedText(question);
  const fallback = '<p>Non ho trovato una risposta nel listino. Prova con il nome del servizio o chiedi al centro.</p>';
  if (/\b(gravidanza|incinta|farmaci|allergia|patologia|diabete|controindicazion\w*|rischi|sintomi|diagnosi)\b/.test(term)) {
    return "<p>Per capire se un trattamento è adatto alla tua situazione, parla con il centro prima di prenotare.</p>";
  }
  if (/\b(differenza|differenze)\b/.test(term) && /\b(laser|cera|ceretta|epilazione|depilazione)\b/.test(term)) {
    return '<p>Il centro propone due servizi distinti. L’<a href="/listino.html?categoria=Laser">epilazione laser diodo 808</a> usa la tecnologia laser. La <a href="/listino.html?categoria=Cera">depilazione con cera</a> comprende le cerette per le diverse zone.</p>';
  }
  if (/\b(natale|natalizie|natalizia)\b/.test(term)) return '<p>Le proposte disponibili si trovano nella pagina <a href="/offerte/">Offerte</a>.</p>';
  if (/\b(orari|prenotare|prenotazione|prenoto|disponibilita|appuntamento)\b/.test(term)) {
    return `<p>Consulta gli orari e prenota sul <a href="${BUSINESS.bookingUrl}">portale BeWelly del centro</a>.</p>`;
  }
  const words = [...new Set(guideWords(question))];
  const isPackage = /\b(abbonamenti?|pacchett[oi]|offert[ae]|promo|prepagat\w*|buon[oi]|sedute)\b/.test(term) || /^\d+\b/.test(term);
  if (!words.length) {
    return isPackage ? '<p>Trovi prezzi e condizioni nella pagina <a href="/offerte/#percorsi">Offerte e percorsi</a>.</p>' : fallback;
  }
  const services = SERVICES.map(item => ({
    ...item, price: displayPrice(item), detail: item.duration, category: categoryLabel(serviceCategory(item)),
    href: `/listino.html?cerca=${encodeURIComponent(item.name)}#catalogue-search-title`
  }));
  const packages = PACKAGES.map(item => ({ ...item, href: item.category === "Buoni e prepagate" ? "/offerte/#buoni" : "/offerte/#percorsi", isPackage: true }));
  const featuredOffers = [
    { name: "Carbossiterapia viso senza aghi", price: "39,90 €", detail: "Una seduta viso di 40 minuti", category: "Viso" },
    { name: "LPG corpo", price: "99,90 €", detail: "3 sedute", category: "Corpo" },
    { name: "LPG viso", price: "99,90 €", detail: "3 sedute", category: "Viso" },
    { name: "Slimsphere", price: "259,99 €", detail: "10 trattamenti da 50 minuti", category: "Corpo" }
  ].map(item => ({ ...item, href: "/offerte/#viso-corpo", isPackage: true }));
  const candidates = [...(isPackage ? [] : services), ...packages, ...featuredOffers];
  const matches = candidates.flatMap(item => {
    const nameWords = guideWords(item.name);
    const detailWords = item.isPackage ? (item.detail.match(/^\d+/) || []) : [];
    const labelWords = guideWords(item.category);
    const searchable = new Set([...nameWords, ...detailWords, ...labelWords]);
    if (!words.every(word => searchable.has(word))) return [];
    const exactName = nameWords.join(" ") === words.join(" ");
    const score = (exactName ? 100 : 0) + words.filter(word => nameWords.includes(word)).length * 5 - nameWords.length;
    return [{ item, score }];
  }).sort((a, b) => b.score - a.score);
  if (!matches.length) return fallback;
  const exact = matches.filter(match => match.score >= 100);
  const exactServices = exact.filter(match => !match.item.isPackage);
  const list = (exactServices.length ? exactServices : exact.length ? exact : matches).slice(0, 3);
  return `<ul>${list.map(({ item }) => `<li><a href="${item.href}">${escapeHtml(item.name)}</a> · ${escapeHtml(item.price)}${item.detail ? ` · ${escapeHtml(item.detail)}` : ""}${item.description ? `<p>${escapeHtml(item.description)}</p>` : ""}</li>`).join("")}</ul>`;
}

function setupGuide() {
  const triggers = document.querySelectorAll("[data-open-guide]");
  if (!triggers.length) return;
  const guide = document.createElement("dialog");
  guide.className = "catalogue-guide";
  guide.setAttribute("aria-labelledby", "guide-title");
  guide.innerHTML = `
    <div class="catalogue-guide__header">
      <h2 id="guide-title">Guida ai trattamenti</h2>
      <form method="dialog"><button class="btn btn--outline btn--small" type="submit">Chiudi</button></form>
    </div>
    <p>Chiedi un prezzo, una durata o quali sedute comprende un pacchetto. La guida consulta il listino del centro.</p>
    <form class="catalogue-guide__form">
      <label for="guide-question">La tua domanda</label>
      <div>
        <input id="guide-question" type="search" maxlength="160" placeholder="Es. Quanto costa la ceretta ascelle?" autocomplete="off" required autofocus>
        <button class="btn btn--small" type="submit">Cerca</button>
      </div>
    </form>
    <div class="catalogue-guide__suggestions" role="group" aria-label="Domande di esempio">
      <button class="chip" type="button" data-guide-example="Quanto dura la radiofrequenza viso?">Radiofrequenza viso</button>
      <button class="chip" type="button" data-guide-example="Quanto costa il pacchetto da 8 sedute di pressoterapia?">8 sedute di pressoterapia</button>
    </div>
    <div class="catalogue-guide__answer" aria-live="polite"></div>
    <a class="btn btn--outline btn--small" href="${whatsappUrl(BUSINESS.whatsappIntro)}" target="_blank" rel="noopener">Parla con il centro su WhatsApp</a>`;
  document.body.append(guide);
  const form = guide.querySelector(".catalogue-guide__form");
  const input = guide.querySelector("#guide-question");
  const answer = guide.querySelector(".catalogue-guide__answer");
  triggers.forEach(button => button.addEventListener("click", () => guide.showModal()));
  form.addEventListener("submit", event => {
    event.preventDefault();
    const question = input.value.trim();
    if (question) answer.innerHTML = guideAnswer(question);
  });
  guide.querySelectorAll("[data-guide-example]").forEach(button => button.addEventListener("click", () => {
    input.value = button.dataset.guideExample;
    form.requestSubmit();
  }));
}

document.addEventListener("DOMContentLoaded", () => {
  injectChrome();
  injectWhatsAppSignature();
  renderPackages();
  renderLaserCombinations();
  setupBewellyHandoff();
  setPromoInquiryLinks();
  setupOfferPosters();
  setupConsentManager();
  setupPriceList();
  setupGuide();
});
