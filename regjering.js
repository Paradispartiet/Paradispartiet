/* Regjering – visning av dokumenterte, bekreftede kandidater. */
(() => {
  "use strict";
  const cards = [...document.querySelectorAll("[data-minister-role]")];
  if (!cards.length) return;
  const tools = document.getElementById("minister-tools");
  const input = document.getElementById("minister-search");
  const results = document.getElementById("minister-results");
  const summary = document.getElementById("candidate-summary");
  const error = document.getElementById("candidate-load-error");
  const byRole = new Map(cards.map(card => [card.dataset.ministerRole, card]));
  const normalize = value => value.normalize("NFC").toLocaleLowerCase("nb-NO");
  const evidenceCategories = new Map([
    ["values", "Offentlige standpunkter og handlinger"],
    ["expertise", "Fagkompetanse"],
    ["leadership", "Ledererfaring"],
    ["delivery", "Praktiske resultater"],
    ["communication", "Formidling"],
    ["initiative", "Initiativ og problemløsning"]
  ]);
  const nonempty = value => typeof value === "string" && value.trim().length > 0;
  const element = (tag, value) => {
    const node = document.createElement(tag);
    if (value) node.textContent = value;
    return node;
  };
  function filter() {
    const query = normalize(input.value.trim());
    let visible = 0;
    for (const card of cards) {
      card.hidden = !normalize(card.textContent).includes(query);
      if (!card.hidden) {
        visible++;
        if (query) {
          for (const detail of card.querySelectorAll(".profile-details")) {
            if (normalize(detail.textContent).includes(query)) detail.open = true;
          }
        }
      }
    }
    for (const group of document.querySelectorAll(".minister-group")) {
      const members = [...group.querySelectorAll("[data-minister-role]")];
      if (members.length) group.hidden = members.every(card => card.hidden);
    }
    results.textContent = visible + " av " + cards.length + " ministerposter";
  }
  tools.hidden = false;
  input.addEventListener("input", filter);
  document.querySelectorAll(".minister-index a").forEach(link => {
    link.addEventListener("click", () => { input.value = ""; filter(); });
  });
  filter();
  function sourceUrl(value) {
    if (!nonempty(value)) return null;
    try { const url = new URL(value); return url.protocol === "https:" && !url.username && !url.password ? url.href : null; }
    catch { return null; }
  }
  function validDate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(value + "T00:00:00Z");
    if (!Number.isFinite(date.getTime())) return false;
    return date.toISOString().slice(0,10) === value && value <= new Intl.DateTimeFormat("sv-SE", {timeZone:"Europe/Oslo",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
  }
  function validEvidence(profile) {
    if (!Object.hasOwn(profile, "evidence")) return true;
    return Array.isArray(profile.evidence) && profile.evidence.every(entry =>
      entry && evidenceCategories.has(entry.category) && nonempty(entry.text) &&
      Array.isArray(entry.sourceIndexes) && entry.sourceIndexes.length > 0 &&
      new Set(entry.sourceIndexes).size === entry.sourceIndexes.length &&
      entry.sourceIndexes.every(index => Number.isInteger(index) && index >= 1 && index <= profile.sources.length));
  }
  function valid(profile) {
    return profile && typeof profile.id === "string" && profile.id.trim() &&
      byRole.has(profile.role) && profile.status === "confirmed" &&
      typeof profile.name === "string" && profile.name.trim() &&
      typeof profile.biography === "string" && profile.biography.trim() &&
      typeof profile.background === "string" && profile.background.trim() &&
      validDate(profile.confirmedOn) && profile.publicationApproved === true &&
      sourceUrl(profile.confirmationUrl) && Array.isArray(profile.sources) &&
      profile.sources.length > 0 && profile.sources.every(source =>
        source && nonempty(source.label) && sourceUrl(source.url)) && validEvidence(profile);
  }
  function externalLink(label, url) {
    const link = element("a", label);
    link.href = sourceUrl(url);
    link.rel = "noopener noreferrer";
    return link;
  }
  function render(profile) {
    const node = element("article");
    node.className = "minister-profile";
    const header = element("div");
    header.className = "profile-header";
    const identity = element("div");
    identity.className = "profile-identity";
    identity.append(element("span", "Bekreftet kandidat"), element("h4", profile.name), element("p", profile.background));
    const date = element("p", "Kandidatur bekreftet: " + profile.confirmedOn + " · ");
    date.className = "profile-confirmation";
    date.append(externalLink("Dokumentasjon", profile.confirmationUrl));
    identity.append(date);
    const portrait = profile.photo;
    if (portrait && typeof portrait.path === "string" &&
        /^assets\\/kandidater\\/[a-z0-9_-]+\\.(?:webp|jpg|jpeg|png)$/i.test(portrait.path) &&
        nonempty(portrait.credit)) {
      const figure = element("figure");
      figure.className = "profile-portrait";
      const photo = element("img");
      photo.alt = "Portrett av " + profile.name;
      photo.loading = "lazy";
      photo.width = 112;
      photo.height = 140;
      const caption = element("figcaption", "Foto: " + portrait.credit);
      if (nonempty(portrait.license)) {
        caption.append(document.createTextNode(" · "));
        caption.append(sourceUrl(portrait.licenseUrl) ?
          externalLink(portrait.license, portrait.licenseUrl) : document.createTextNode(portrait.license));
      }
      photo.addEventListener("error", () => figure.remove(), {once:true});
      figure.append(photo, caption);
      header.append(figure);
      photo.src = portrait.path;
    }
    header.append(identity);
    node.append(header);
    const biography = element("div");
    biography.className = "profile-biography";
    biography.append(element("h5", "Biografi"), element("p", profile.biography));
    node.append(biography);
    if (profile.evidence?.length) {
      const details = element("details");
      details.className = "profile-details profile-evidence";
      details.append(element("summary", "Erfaring og dokumenterte resultater"));
      for (const [category, label] of evidenceCategories) {
        const entries = profile.evidence.filter(entry => entry.category === category);
        if (!entries.length) continue;
        const section = element("div");
        section.className = "profile-evidence-group";
        section.dataset.evidenceCategory = category;
        section.append(element("h5", label));
        const list = element("ul");
        for (const entry of entries) {
          const item = element("li", entry.text);
          const references = element("span", " Kilder: ");
          references.className = "profile-references";
          entry.sourceIndexes.forEach((index, i) => {
            if (i) references.append(document.createTextNode(", "));
            references.append(externalLink(profile.sources[index-1].label, profile.sources[index-1].url));
          });
          item.append(references);
          list.append(item);
        }
        section.append(list);
        details.append(section);
      }
      node.append(details);
    }
    const sources = element("details");
    sources.className = "profile-details profile-sources";
    sources.append(element("summary", "Kilder (" + profile.sources.length + ")"));
    const list = element("ol");
    for (const source of profile.sources) {
      const item = element("li");
      item.append(externalLink(source.label, source.url));
      list.append(item);
    }
    sources.append(list);
    node.append(sources);
    return node;
  }
  async function load() {
    try {
      const response = await fetch("regjering-kandidater.json", {cache: "no-cache"});
      if (!response.ok) throw Error("HTTP " + response.status);
      const data = await response.json();
      if (data.version !== 1 || !Array.isArray(data.profiles) || !data.profiles.every(valid)) throw Error("Invalid registry");
      const ids = new Set(data.profiles.map(profile => profile.id));
      if (ids.size !== data.profiles.length) throw Error("Duplicate profiles");
      for (const card of cards) card.querySelector(".minister-status").textContent = "Ingen bekreftet kandidat";
      const profiles = [...data.profiles].sort((a,b) => a.name.localeCompare(b.name, "nb-NO"));
      for (const profile of profiles) {
        const card = byRole.get(profile.role);
        card.querySelector(".minister-status").textContent = "Bekreftet kandidatur";
        card.append(render(profile));
      }
      summary.textContent = profiles.length ? (profiles.length === 1 ? "1 bekreftet kandidatprofil" : profiles.length + " bekreftede kandidatprofiler") + ". Profilene vises under de aktuelle ministerpostene." : "Ingen bekreftede kandidater er registrert ennå.";
      filter();
    } catch {
      error.hidden = false;
      summary.textContent = "Kandidatstatus er utilgjengelig.";
      for (const card of cards) card.querySelector(".minister-status").textContent = "Kandidatstatus utilgjengelig";
      filter();
    }
  }
  load();
})();
