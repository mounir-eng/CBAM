const STORAGE_KEY = "cbam_trace_state_v1";

const DEFAULT_STATE = {
  view: "dashboard",
  company: {
    name: "Mon entreprise",
    site: "Usine Fertilisants",
    country: "Algérie",
    reportingPeriod: "2026-Q4",
    contact: ""
  },
  products: [],
  industrialData: [],
  evidence: [],
  auditChecks: {
    boundaries: false,
    factors: false,
    invoices: false,
    calibration: false
  }
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    return { ...structuredClone(DEFAULT_STATE), ...JSON.parse(raw) };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

let state = loadState();

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  const el = document.getElementById("workspace-company");
  if (el) el.textContent = state.company.name || "Mon entreprise";
}

function escapeHtml(str = "") {
  return String(str).replace(/[&<>"']/g, (m) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[m]));
}

function computeMetrics() {
  const evidenceIds = new Set(state.evidence.map((e) => e.id));
  const dataWithoutEvidence = state.industrialData.filter((d) => !evidenceIds.has(d.evidenceId));
  const totalEmissions = state.industrialData.reduce((sum, d) => {
    const qty = Number(d.quantity) || 0;
    const factor = Number(d.factor) || 0;
    return sum + qty * factor;
  }, 0);
  const coveredCount = state.industrialData.length - dataWithoutEvidence.length;
  const coveragePct = state.industrialData.length
    ? Math.round((coveredCount / state.industrialData.length) * 100)
    : 0;

  return { totalEmissions, dataWithoutEvidenceCount: dataWithoutEvidence.length, coveragePct };
}

function setActiveNav(view) {
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === view);
  });
}

function render() {
  state.view = state.view || "dashboard";
  setActiveNav(state.view);
  saveState();

  const main = document.getElementById("app-main");
  const { totalEmissions, dataWithoutEvidenceCount, coveragePct } = computeMetrics();

  if (state.view === "dashboard") {
    main.innerHTML = `
      <div class="eyebrow">VUE GÉNÉRALE</div>
      <div class="page-head">
        <div>
          <h1>Tableau de bord</h1>
          <p>Suivez vos données, justificatifs et contrôles de préparation.</p>
        </div>
        <span class="badge-local">Données stockées localement</span>
      </div>

      <section class="kpi-grid">
        <div class="card">
          <div class="kpi-label">Produits suivis</div>
          <div class="kpi-value">${state.products.length}</div>
          <div class="kpi-sub">Produits enregistrés</div>
        </div>
        <div class="card">
          <div class="kpi-label">Données industrielles</div>
          <div class="kpi-value">${state.industrialData.length}</div>
          <div class="kpi-sub">Mesures et déclarations</div>
        </div>
        <div class="card">
          <div class="kpi-label">Preuves déposées</div>
          <div class="kpi-value">${state.evidence.length}</div>
          <div class="kpi-sub">Documents associés</div>
        </div>
        <div class="card">
          <div class="kpi-label">Données sans preuve</div>
          <div class="kpi-value">${dataWithoutEvidenceCount}</div>
          <div class="kpi-sub">À régulariser</div>
        </div>
      </section>

      <section class="two-col">
        <div class="card">
          <div class="card-head"><h2>Émissions calculées</h2><span class="pill-muted">Estimations</span></div>
          <div class="kpi-value">${totalEmissions.toFixed(2).replace(".", ",")} <small>tCO₂e</small></div>
          <div class="kpi-sub">Somme des calculs enregistrés dans cet espace.</div>
        </div>
        <div class="card">
          <div class="card-head"><h2>État de préparation</h2><span class="pill-muted">Indicateur interne</span></div>
          <div class="progress-track"><div class="progress-fill" style="width:${coveragePct}%"></div></div>
          <div class="card-head" style="margin-bottom:4px">
            <strong>${coveragePct} %</strong>
            <span class="kpi-sub">Couverture documentaire des données</span>
          </div>
          <div class="kpi-sub">Ajoutez des données et leurs justificatifs.</div>
        </div>
      </section>
    `;
    return;
  }

  if (state.view === "company") {
    const c = state.company;
    main.innerHTML = `
      <div class="page-head"><div><h1>Entreprise &amp; site</h1><p>Paramètres de l'installation déclarante.</p></div></div>
      <form id="company-form" class="card form-grid">
        <label>Nom de l'entreprise<input name="name" value="${escapeHtml(c.name)}" required /></label>
        <label>Site / Usine<input name="site" value="${escapeHtml(c.site)}" required /></label>
        <label>Pays<input name="country" value="${escapeHtml(c.country)}" required /></label>
        <label>Période de déclaration<input name="reportingPeriod" value="${escapeHtml(c.reportingPeriod)}" required /></label>
        <label style="grid-column:1/-1">Contact référent<input name="contact" value="${escapeHtml(c.contact)}" /></label>
        <div style="grid-column:1/-1"><button class="btn btn-primary" type="submit">Enregistrer</button></div>
      </form>
    `;
    document.getElementById("company-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      state.company = Object.fromEntries(fd.entries());
      saveState();
      alert("Informations enregistrées.");
    });
    return;
  }

  if (state.view === "products") {
    main.innerHTML = `
      <div class="page-head"><div><h1>Produits &amp; procédés</h1><p>Codes NC fertilisants et voies de production.</p></div></div>
      <form id="product-form" class="card form-grid">
        <label>Produit<input name="name" placeholder="Ex. Ammonitrate" required /></label>
        <label>Code NC<input name="cnCode" placeholder="Ex. 3102 30" required /></label>
        <label>Procédé<input name="route" placeholder="Ex. Haber-Bosch / Acide nitrique" required /></label>
        <label>Unité<select name="unit"><option value="t">Tonnes (t)</option><option value="kg">Kilogrammes (kg)</option></select></label>
        <div style="grid-column:1/-1"><button class="btn btn-primary" type="submit">Ajouter le produit</button></div>
      </form>
      <div class="card" style="margin-top:16px">
        <h2>Catalogue (${state.products.length})</h2>
        <table class="table">
          <thead><tr><th>Produit</th><th>Code NC</th><th>Procédé</th><th>Unité</th><th></th></tr></thead>
          <tbody>
            ${state.products.map((p) => `
              <tr>
                <td>${escapeHtml(p.name)}</td><td>${escapeHtml(p.cnCode)}</td>
                <td>${escapeHtml(p.route)}</td><td>${escapeHtml(p.unit)}</td>
                <td><button class="btn btn-sm" data-del-product="${p.id}">Supprimer</button></td>
              </tr>
            `).join("") || `<tr><td colspan="5">Aucun produit enregistré.</td></tr>`}
          </tbody>
        </table>
      </div>
    `;
    document.getElementById("product-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      state.products.push({ id: crypto.randomUUID(), ...Object.fromEntries(fd.entries()) });
      render();
    });
    main.querySelectorAll("[data-del-product]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.products = state.products.filter((p) => p.id !== btn.dataset.delProduct);
        render();
      });
    });
    return;
  }

  if (state.view === "data") {
    main.innerHTML = `
      <div class="page-head"><div><h1>Données industrielles</h1><p>Activités, intrants et facteurs d'émission associés.</p></div></div>
      <form id="data-form" class="card form-grid">
        <label>Libellé<input name="label" placeholder="Ex. Gaz naturel procédé" required /></label>
        <label>Quantité<input name="quantity" type="number" step="0.01" required /></label>
        <label>Facteur (tCO₂e / unité)<input name="factor" type="number" step="0.001" value="2.0" required /></label>
        <label>Preuve associée
          <select name="evidenceId">
            <option value="">— Aucune preuve —</option>
            ${state.evidence.map((ev) => `<option value="${ev.id}">${escapeHtml(ev.title)}</option>`).join("")}
          </select>
        </label>
        <div style="grid-column:1/-1"><button class="btn btn-primary" type="submit">Enregistrer la mesure</button></div>
      </form>
      <div class="card" style="margin-top:16px">
        <h2>Mesures (${state.industrialData.length})</h2>
        <table class="table">
          <thead><tr><th>Libellé</th><th>Quantité</th><th>Facteur</th><th>Émissions</th><th>Preuve</th></tr></thead>
          <tbody>
            ${state.industrialData.map((d) => {
              const ev = state.evidence.find((x) => x.id === d.evidenceId);
              const em = (Number(d.quantity) || 0) * (Number(d.factor) || 0);
              return `<tr>
                <td>${escapeHtml(d.label)}</td><td>${d.quantity}</td><td>${d.factor}</td>
                <td>${em.toFixed(2)} tCO₂e</td><td>${ev ? escapeHtml(ev.title) : "Manquante"}</td>
              </tr>`;
            }).join("") || `<tr><td colspan="5">Aucune donnée enregistrée.</td></tr>`}
          </tbody>
        </table>
      </div>
    `;
    document.getElementById("data-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      state.industrialData.push({ id: crypto.randomUUID(), ...Object.fromEntries(fd.entries()) });
      render();
    });
    return;
  }

  if (state.view === "evidence") {
    main.innerHTML = `
      <div class="page-head"><div><h1>Preuves documentaires</h1><p>Références de factures, certificats et relevés.</p></div></div>
      <form id="ev-form" class="card form-grid">
        <label>Titre / Référence<input name="title" placeholder="Ex. Facture gaz Q4" required /></label>
        <label>Type<select name="type"><option>Facture</option><option>Certificat</option><option>Rapport labo</option></select></label>
        <div style="grid-column:1/-1"><button class="btn btn-primary" type="submit">Ajouter la preuve</button></div>
      </form>
      <div class="card" style="margin-top:16px">
        <h2>Documents (${state.evidence.length})</h2>
        <table class="table">
          <thead><tr><th>Référence</th><th>Type</th></tr></thead>
          <tbody>
            ${state.evidence.map((ev) => `<tr><td>${escapeHtml(ev.title)}</td><td>${escapeHtml(ev.type)}</td></tr>`).join("")
              || `<tr><td colspan="2">Aucune preuve déposée.</td></tr>`}
          </tbody>
        </table>
      </div>
    `;
    document.getElementById("ev-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      state.evidence.push({ id: crypto.randomUUID(), ...Object.fromEntries(fd.entries()) });
      render();
    });
    return;
  }

  if (state.view === "calc") {
    main.innerHTML = `
      <div class="page-head"><div><h1>Calcul carbone</h1><p>Synthèse des émissions calculées à partir des données industrielles.</p></div></div>
      <div class="card">
        <div class="kpi-label">Total estimé</div>
        <div class="kpi-value">${totalEmissions.toFixed(2)} tCO₂e</div>
        <p class="kpi-sub">Couverture documentaire : ${coveragePct} % (${state.industrialData.length - dataWithoutEvidenceCount}/${state.industrialData.length} lignes justifiées).</p>
      </div>
    `;
    return;
  }

  if (state.view === "audit") {
    const items = [
      ["boundaries", "Périmètre installation et flux CBAM vérifiés"],
      ["factors", "Facteurs d'émission et pouvoirs calorifiques documentés"],
      ["invoices", "Factures et compteurs reliés aux données industrielles"],
      ["calibration", "Certificats d'étalonnage des instruments à jour"]
    ];
    main.innerHTML = `
      <div class="page-head"><div><h1>Audit blanc</h1><p>Contrôles internes avant vérification tierce.</p></div></div>
      <div class="card">
        <ul class="checklist">
          ${items.map(([k, label]) => `
            <li>
              <input type="checkbox" data-audit="${k}" ${state.auditChecks[k] ? "checked" : ""} />
              <span>${label}</span>
            </li>
          `).join("")}
        </ul>
      </div>
    `;
    main.querySelectorAll("[data-audit]").forEach((cb) => {
      cb.addEventListener("change", () => {
        state.auditChecks[cb.dataset.audit] = cb.checked;
        saveState();
      });
    });
    return;
  }

  // dossier
  main.innerHTML = `
    <div class="page-head"><div><h1>Dossier vérificateur</h1><p>Export JSON de l'espace de travail pour revue ou archivage.</p></div></div>
    <div class="card">
      <button id="btn-export-json" class="btn btn-primary" type="button">Télécharger le dossier JSON</button>
      <pre id="dossier-preview" style="margin-top:16px;background:#f8fafc;padding:14px;border-radius:8px;overflow:auto;max-height:360px">${escapeHtml(JSON.stringify(state, null, 2))}</pre>
    </div>
  `;
  document.getElementById("btn-export-json").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cbam-dossier-${state.company.reportingPeriod || "export"}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });
}

document.getElementById("nav-list").addEventListener("click", (e) => {
  const btn = e.target.closest(".nav-item");
  if (!btn) return;
  state.view = btn.dataset.view;
  render();
});

document.getElementById("btn-reset-demo").addEventListener("click", () => {
  if (!confirm("Réinitialiser toutes les données locales ?")) return;
  state = structuredClone(DEFAULT_STATE);
  localStorage.removeItem(STORAGE_KEY);
  render();
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    const statusEl = document.getElementById("sw-status");
    try {
      await navigator.serviceWorker.register("./sw.js");
      statusEl.textContent = "• PWA prête";
    } catch {
      statusEl.textContent = "• Mode local";
    }
  });
}

render();