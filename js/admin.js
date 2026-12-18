import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import { getDatabase, ref, push, set, update, remove, onValue } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-database.js";
import { firebaseConfig } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);

let activeTab = "brands";
let brands = {};
let devices = {};

const brandForm = document.querySelector("#brandForm");
const deviceForm = document.querySelector("#deviceForm");
const modal = document.querySelector("#formModal");

onAuthStateChanged(auth, user => {
  if (!user) window.location.replace("login.html");
});

function escapeHtml(value = "") {
  return String(value).replace(/[&<>'"]/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;"
  })[char]);
}

function renderBrands() {
  const list = document.querySelector("#brandsList");
  const entries = Object.entries(brands);
  if (!entries.length) {
    list.innerHTML = `<div class="empty-state"><h3>No brands yet</h3><p>Add your first brand to begin.</p></div>`;
    return;
  }

  list.innerHTML = entries.map(([id, brand]) => `<article class="admin-card">
    <div class="admin-card-image">
      ${brand.picture ? `<img src="${escapeHtml(brand.picture)}" alt="${escapeHtml(brand.name)}">` : `<span>${escapeHtml(brand.name?.[0] || "B")}</span>`}
    </div>
    <div class="admin-card-body">
      <h3>${escapeHtml(brand.name)}</h3>
      ${brand.url ? `<a href="${escapeHtml(brand.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(brand.url)}</a>` : `<span class="muted">No website</span>`}
      <div class="card-actions">
        <button class="btn btn-small btn-secondary" data-edit-brand="${escapeHtml(id)}">Edit</button>
        <button class="btn btn-small btn-danger" data-delete-brand="${escapeHtml(id)}">Delete</button>
      </div>
    </div>
  </article>`).join("");
}

function renderDevices() {
  const list = document.querySelector("#devicesList");
  const entries = Object.entries(devices);
  if (!entries.length) {
    list.innerHTML = `<div class="empty-state"><h3>No devices yet</h3><p>Add a device and connect it to a brand.</p></div>`;
    return;
  }

  list.innerHTML = entries.map(([id, device]) => {
    const brand = brands[device.brand_id];
    return `<article class="admin-card">
      <div class="admin-card-image">
        ${device.picture ? `<img src="${escapeHtml(device.picture)}" alt="${escapeHtml(device.name)}">` : `<span>${escapeHtml(device.name?.[0] || "D")}</span>`}
      </div>
      <div class="admin-card-body">
        <p class="device-brand">${escapeHtml(brand?.name || "Unknown brand")}</p>
        <h3>${escapeHtml(device.name)}</h3>
        <span class="muted">Released ${escapeHtml(device.releaseYear || "—")}</span>
        <div class="card-actions">
          <button class="btn btn-small btn-secondary" data-edit-device="${escapeHtml(id)}">Edit</button>
          <button class="btn btn-small btn-danger" data-delete-device="${escapeHtml(id)}">Delete</button>
        </div>
      </div>
    </article>`;
  }).join("");
}

function populateBrandSelect() {
  const select = document.querySelector("#deviceBrand");
  select.innerHTML = `<option value="">Select a brand</option>` + Object.entries(brands)
    .map(([id, brand]) => `<option value="${escapeHtml(id)}">${escapeHtml(brand.name)}</option>`).join("");
}

function openModal(type, recordId = null) {
  modal.classList.add("open");
  document.body.classList.add("modal-open");
  const isBrand = type === "brand";
  brandForm.hidden = !isBrand;
  deviceForm.hidden = isBrand;
  brandForm.querySelectorAll("input, select").forEach(field => { field.disabled = isBrand ? false : true; });
  deviceForm.querySelectorAll("input, select").forEach(field => { field.disabled = isBrand ? true : false; });
  document.querySelector("#modalEyebrow").textContent = recordId ? "Edit" : "Create";
  document.querySelector("#modalTitle").textContent = `${recordId ? "Edit" : "Add"} ${type}`;

  if (isBrand) {
    const brand = recordId ? brands[recordId] : {};
    document.querySelector("#brandId").value = recordId || "";
    document.querySelector("#brandName").value = brand.name || "";
    document.querySelector("#brandPicture").value = brand.picture || "";
    document.querySelector("#brandUrl").value = brand.url || "";
  } else {
    populateBrandSelect();
    const device = recordId ? devices[recordId] : {};
    document.querySelector("#deviceId").value = recordId || "";
    document.querySelector("#deviceName").value = device.name || "";
    document.querySelector("#deviceBrand").value = device.brand_id || "";
    document.querySelector("#deviceYear").value = device.releaseYear || "";
    document.querySelector("#devicePicture").value = device.picture || "";
    document.querySelector("#deviceUrl").value = device.url || "";
  }
}

function closeModal() {
  modal.classList.remove("open");
  document.body.classList.remove("modal-open");
  brandForm.reset();
  deviceForm.reset();
  document.querySelector("#brandError").textContent = "";
  document.querySelector("#deviceError").textContent = "";
}

brandForm.addEventListener("submit", async event => {
  event.preventDefault();
  const id = document.querySelector("#brandId").value;
  const data = {
    name: document.querySelector("#brandName").value.trim(),
    picture: document.querySelector("#brandPicture").value.trim(),
    url: document.querySelector("#brandUrl").value.trim()
  };
  try {
    if (id) await update(ref(db, `brands/${id}`), data);
    else await set(push(ref(db, "brands")), data);
    closeModal();
  } catch (error) {
    document.querySelector("#brandError").textContent = error.message;
  }
});

deviceForm.addEventListener("submit", async event => {
  event.preventDefault();
  const id = document.querySelector("#deviceId").value;
  const data = {
    name: document.querySelector("#deviceName").value.trim(),
    brand_id: document.querySelector("#deviceBrand").value,
    releaseYear: document.querySelector("#deviceYear").value,
    picture: document.querySelector("#devicePicture").value.trim(),
    url: document.querySelector("#deviceUrl").value.trim()
  };
  try {
    if (id) await update(ref(db, `devices/${id}`), data);
    else await set(push(ref(db, "devices")), data);
    closeModal();
  } catch (error) {
    document.querySelector("#deviceError").textContent = error.message;
  }
});

onValue(ref(db, "brands"), snapshot => {
  brands = snapshot.val() || {};
  renderBrands();
  renderDevices();
  populateBrandSelect();
});

onValue(ref(db, "devices"), snapshot => {
  devices = snapshot.val() || {};
  renderDevices();
});

document.querySelectorAll(".nav-tab").forEach(button => button.addEventListener("click", () => {
  activeTab = button.dataset.tab;
  document.querySelectorAll(".nav-tab").forEach(tab => tab.classList.toggle("active", tab === button));
  document.querySelectorAll(".admin-panel").forEach(panel => panel.classList.remove("active"));
  document.querySelector(`#${activeTab}Panel`).classList.add("active");
  document.querySelector("#adminTitle").textContent = activeTab === "brands" ? "Brands" : "Devices";
  document.querySelector("#openFormButton").innerHTML = activeTab === "brands" ? "<span>＋</span> Add brand" : "<span>＋</span> Add device";
}));

document.querySelector("#openFormButton").addEventListener("click", () => openModal(activeTab === "brands" ? "brand" : "device"));

document.querySelectorAll("[data-close-modal]").forEach(element => element.addEventListener("click", closeModal));

document.addEventListener("click", async event => {
  const editBrand = event.target.closest("[data-edit-brand]");
  const editDevice = event.target.closest("[data-edit-device]");
  const deleteBrand = event.target.closest("[data-delete-brand]");
  const deleteDevice = event.target.closest("[data-delete-device]");

  if (editBrand) openModal("brand", editBrand.dataset.editBrand);
  if (editDevice) openModal("device", editDevice.dataset.editDevice);
  if (deleteBrand && confirm("Delete this brand? Its devices will remain in the catalog.")) {
    await remove(ref(db, `brands/${deleteBrand.dataset.deleteBrand}`));
  }
  if (deleteDevice && confirm("Delete this device?")) {
    await remove(ref(db, `devices/${deleteDevice.dataset.deleteDevice}`));
  }
});

document.querySelector("#logoutButton").addEventListener("click", async () => {
  await signOut(auth);
  window.location.replace("login.html");
});
