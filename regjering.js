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
      if (!card.hidden) visible++;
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
    try { const url = new URL(value); return url.protocol === "https:" ? url.href : null; }
    catch { return null; }
  }
  function validDate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(value + "T00:00:00Z");
    if (!Number.isFinite(date.getTime())) return false;
    return date.toISOString().slice(0,10) === value && value <= new Intl.DateTimeFormat("sv-SE", {timeZone:"Europe/Oslo",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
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
        source && typeof source.label === "string" && source.label.trim() && sourceUrl(source.url));
  }
  function externalLink(label, url) {
    const link = element("a", label);
    link.href = sourceUrl(url);
    link.rel = "noopener noreferrer";
    return link;
  }
  function render(profile) {
    const node = element("div");
    node.className = "minister-profile";
    if (profile.photo && typeof profile.photo.path === "string" &&
        /^assets\/kandidater\/[a-z0-9_-]+\.(?:webp|jpg|jpeg|png)$/i.test(profile.photo.path) &&
        typeof profile.photo.credit === "string" && profile.photo.credit.trim()) {
      const photo = element("img");
      photo.src = profile.photo.path;
      photo.alt = "Portrett av " + profile.name;
      photo.loading = "lazy";
      photo.width = 88;
      photo.height = 110;
      node.append(photo, element("small", "Foto: " + profile.photo.credit));
    }
    node.append(element("h4", profile.name), element("p", profile.background), element("p", profile.biography));
    const date = element("p", "Kandidatur bekreftet: " + profile.confirmedOn + " · ");
    date.append(externalLink("Dokumentasjon", profile.confirmationUrl));
    node.append(date);
    const list = element("ul");
    for (const source of profile.sources) {
      const item = element("li");
      item.append(externalLink(source.label, source.url));
      list.append(item);
    }
    node.append(element("strong", "Kilder"), list);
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
      summary.textContent = profiles.length ? profiles.length + " bekreftede kandidatprofiler. Profilene vises under de aktuelle ministerpostene." : "Ingen bekreftede kandidater er registrert ennå.";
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
