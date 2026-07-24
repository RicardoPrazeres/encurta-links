// Add the values from your Firebase project's web app here after creating it.
// Firebase is deliberately loaded from the official CDN so GitHub Pages needs no build step.
const firebaseConfig = null;
const $ = (selector) => document.querySelector(selector);
const domain = `${location.host}${location.pathname.replace(/index.html$/, "")}`.replace(/\/$/, "");
$("#domain").textContent = `${domain}/`;

function setMetrics(links) {
  const clicks = links.reduce((total, link) => total + (link.clicks || 0), 0);
  $("#total-clicks").textContent = clicks.toLocaleString("pt-BR");
  $("#active-links").textContent = links.filter((link) => link.active).length;
  $("#average-clicks").textContent = links.length ? Math.round(clicks / links.length) : 0;
  $("#links-count").textContent = `${links.length} ${links.length === 1 ? "link" : "links"}`;
}

function renderLinks(links) {
  setMetrics(links);
  const target = $("#links");
  if (!links.length) { target.innerHTML = '<p class="empty">Seu primeiro link aparecerá aqui.</p>'; return; }
  target.innerHTML = links.map((link) => `<article class="link-row"><div><strong>${link.title}</strong><a target="_blank" href="#/${link.slug}">${domain}/#/${link.slug} ↗</a><small>${link.destination}</small></div><div><strong>${link.clicks || 0}</strong><small>cliques</small></div><div class="row-actions"><button data-copy="${link.slug}">Copiar</button><button data-edit="${link.id}">Editar</button></div></article>`).join("");
  target.querySelectorAll("[data-copy]").forEach((button) => button.onclick = () => navigator.clipboard.writeText(`${domain}/#/${button.dataset.copy}`));
}

function setupDemo() {
  const links = JSON.parse(localStorage.getItem("encurta-demo-links") || "[]");
  renderLinks(links);
  $("#create-form").onsubmit = (event) => {
    event.preventDefault();
    const slug = $("#slug").value.toLowerCase().replace(/[^a-z0-9_-]/g, "");
    if (links.some((link) => link.slug === slug)) return $("#notice").textContent = "Esse final já está em uso.";
    links.unshift({ id: crypto.randomUUID(), title: $("#title").value, destination: $("#destination").value, slug, active: true, clicks: 0 });
    localStorage.setItem("encurta-demo-links", JSON.stringify(links)); renderLinks(links); event.target.reset();
    $("#notice").textContent = "Link salvo neste navegador. Conecte o Firebase para compartilhá-lo de verdade.";
  };
}

// GitHub Pages is static. The Firebase integration will replace setupDemo with
// Firestore reads/writes and a Cloud Function for real redirects and click tracking.
setupDemo();
