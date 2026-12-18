import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getDatabase, ref, onValue } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-database.js";
import { firebaseConfig } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

const grid = document.querySelector("#catalogGrid");
const count = document.querySelector("#deviceCount");
const search = document.querySelector("#catalogSearch");
const filter = document.querySelector("#brandFilter");

let brands = {};
let devices = {};

function escapeHtml(value = "") {
  return String(value).replace(/[&<>'"]/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;"
  })[char]);
}

function renderCatalog() {
  const term = search.value.trim().toLowerCase();
  const brandId = filter.value;
  const entries = Object.entries(devices).filter(([, device]) => {
    const matchesSearch = !term || [device.name, device.releaseYear, brands[device.brand_id]?.name]
      .join(" ").toLowerCase().includes(term);
    const matchesBrand = brandId === "all" || device.brand_id === brandId;
    return matchesSearch && matchesBrand;
  });

  count.textContent = `${entries.length}`;
  if (!entries.length) {
    grid.innerHTML = `<div class="empty-state"><span>⌕</span><h3>No devices found</h3><p>Try another search or brand filter.</p></div>`;
    return;
  }

  grid.innerHTML = entries.map(([id, device]) => {
    const brand = brands[device.brand_id] || {};
    const picture = device.picture || "https://placehold.co/800x600/17181c/aeb4c0?text=Device";
    const productUrl = device.url ? `href="${escapeHtml(device.url)}" target="_blank" rel="noopener noreferrer"` : "";
    return `<article class="device-card">
      <a class="device-image" ${productUrl} aria-label="View ${escapeHtml(device.name)}">
        <img src="${escapeHtml(picture)}" alt="${escapeHtml(device.name)}" loading="lazy">
      </a>
      <div class="device-info">
        <div>
          <p class="device-brand">${escapeHtml(brand.name || "Unknown brand")}</p>
          <h3>${escapeHtml(device.name)}</h3>
        </div>
        <div class="device-meta">
          <span>${escapeHtml(device.releaseYear || "—")}</span>
          ${device.url ? `<a href="${escapeHtml(device.url)}" target="_blank" rel="noopener noreferrer" aria-label="Visit product website">↗</a>` : ""}
        </div>
      </div>
    </article>`;
  }).join("");
}

onValue(ref(db, "brands"), snapshot => {
  brands = snapshot.val() || {};
  filter.innerHTML = `<option value="all">All brands</option>` + Object.entries(brands)
    .map(([id, brand]) => `<option value="${escapeHtml(id)}">${escapeHtml(brand.name)}</option>`).join("");
  renderCatalog();
}, error => {
  grid.innerHTML = `<div class="empty-state"><h3>Unable to load catalog</h3><p>${escapeHtml(error.message)}</p></div>`;
});

onValue(ref(db, "devices"), snapshot => {
  devices = snapshot.val() || {};
  renderCatalog();
});

search.addEventListener("input", renderCatalog);
filter.addEventListener("change", renderCatalog);
