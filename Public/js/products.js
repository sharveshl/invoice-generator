const API_BASE = "http://localhost:5000/api";
let currentToken = null;
let productsList = [];
let currentView = "grid";
let currentImageUrl = ""; // Tracks the resolved image URL (from paste or upload)

// ========== Auth Guard ==========
auth.onAuthStateChanged(async (user) => {
    if (!user) { window.location.href = "/login.html"; return; }

    const stored = JSON.parse(localStorage.getItem("user") || "{}");
    const name = stored.name || user.displayName || "User";
    const email = stored.email || user.email || "";
    document.getElementById("userName").textContent = name;
    document.getElementById("userEmail").textContent = email;
    document.getElementById("userAvatar").textContent = name.charAt(0).toUpperCase();

    currentToken = await user.getIdToken();
    loadProducts();
});

// ========== Logout ==========
document.getElementById("logoutBtn").addEventListener("click", async () => {
    await auth.signOut();
    localStorage.removeItem("user");
    window.location.href = "/login.html";
});

// ========== Load ==========
async function loadProducts() {
    try {
        const res = await fetch(`${API_BASE}/products`, { headers: { Authorization: `Bearer ${currentToken}` } });
        productsList = await res.json();
        if (!Array.isArray(productsList)) productsList = [];
        updateStats();
        renderProducts();
    } catch (err) { console.error("Load products error:", err); }
}

// ========== Stats ==========
function updateStats() {
    const total = productsList.length;
    const inStock = productsList.filter(p => p.stock > 10).length;
    const lowStock = productsList.filter(p => p.stock > 0 && p.stock <= 10).length;
    const outOfStock = productsList.filter(p => p.stock <= 0).length;

    document.getElementById("statProducts").textContent = total;
    document.getElementById("statInStock").textContent = inStock;
    document.getElementById("statLowStock").textContent = lowStock;
    document.getElementById("statOutOfStock").textContent = outOfStock;
}

// ========== View Toggle ==========
function setView(view) {
    currentView = view;
    document.getElementById("btnGridView").classList.toggle("active", view === "grid");
    document.getElementById("btnTableView").classList.toggle("active", view === "table");
    document.getElementById("gridView").style.display = view === "grid" ? "grid" : "none";
    document.getElementById("tableView").style.display = view === "table" ? "block" : "none";
    renderProducts();
}

// ========== Render ==========
function renderProducts() {
    const emptyState = document.getElementById("emptyState");

    if (productsList.length === 0) {
        document.getElementById("gridView").innerHTML = "";
        document.getElementById("productsTableBody").innerHTML = "";
        emptyState.style.display = "block";
        return;
    }
    emptyState.style.display = "none";

    if (currentView === "grid") renderGrid();
    else renderTable();
}

function getStockBadge(stock) {
    if (stock <= 0) return `<span class="stock-badge stock-out">Out of Stock</span>`;
    if (stock <= 10) return `<span class="stock-badge stock-low">Low: ${stock}</span>`;
    return `<span class="stock-badge stock-in">In Stock: ${stock}</span>`;
}

// ========== Grid View ==========
function renderGrid() {
    const container = document.getElementById("gridView");
    container.innerHTML = productsList.map(p => {
        const imgHtml = p.image
            ? `<div class="product-image"><img src="${p.image}" alt="${p.name}" onerror="this.parentElement.innerHTML='📷'" /></div>`
            : `<div class="product-image">📷</div>`;

        return `
      <div class="product-card">
        ${imgHtml}
        <div class="product-body">
          <div class="product-name">${p.name}</div>
          <div class="product-pn">${p.productNo ? `P/N: ${p.productNo}` : ""} ${p.unit ? `· ${p.unit}` : ""}</div>
          ${p.description ? `<div class="product-desc">${p.description}</div>` : ""}
          <div class="product-meta-row">
            <div class="product-rate">₹${(p.rate || 0).toFixed(2)}</div>
            ${getStockBadge(p.stock || 0)}
          </div>
          <div class="stock-control">
            <label>Stock:</label>
            <input type="number" class="stock-input" id="stock-${p.id}" value="${p.stock || 0}" min="0" />
            <button class="btn-stock-update" onclick="updateStock('${p.id}')">Update</button>
          </div>
          <div class="product-actions">
            <button class="btn-view" onclick="editProduct('${p.id}')" style="flex:1;">✏️ Edit</button>
            <button class="btn-view" onclick="confirmDelete('${p.id}')" style="flex:1;border-color:rgba(255,255,255,0.1);color:#6b7280;">🗑 Delete</button>
          </div>
        </div>
      </div>
    `;
    }).join("");
}

// ========== Table View ==========
function renderTable() {
    const tbody = document.getElementById("productsTableBody");
    tbody.innerHTML = productsList.map(p => {
        const imgHtml = p.image
            ? `<img src="${p.image}" alt="${p.name}" style="width:40px;height:40px;border-radius:6px;object-fit:cover;" onerror="this.outerHTML='📷'" />`
            : `<span style="font-size:24px;">📷</span>`;

        return `
      <tr>
        <td>${imgHtml}</td>
        <td><strong>${p.name}</strong>${p.description ? `<br/><span style="font-size:11px;color:#6b7280;">${p.description}</span>` : ""}</td>
        <td>${p.productNo || "—"}</td>
        <td>₹${(p.rate || 0).toFixed(2)}</td>
        <td>
          <div style="display:flex;align-items:center;gap:6px;">
            <input type="number" class="stock-input" id="stock-table-${p.id}" value="${p.stock || 0}" min="0" style="width:60px;" />
            <button class="btn-stock-update" onclick="updateStock('${p.id}', 'table')">✓</button>
          </div>
        </td>
        <td>${getStockBadge(p.stock || 0)}</td>
        <td>
          <div style="display:flex;gap:8px;">
            <button class="btn-view" onclick="editProduct('${p.id}')">✏️ Edit</button>
            <button class="btn-view" onclick="confirmDelete('${p.id}')" style="border-color:rgba(255,255,255,0.1);color:#6b7280;">🗑</button>
          </div>
        </td>
      </tr>
    `;
    }).join("");
}

// ========== Stock Update ==========
async function updateStock(id, prefix = "") {
    const inputId = prefix ? `stock-${prefix}-${id}` : `stock-${id}`;
    const input = document.getElementById(inputId);
    const stock = parseInt(input.value);

    if (isNaN(stock) || stock < 0) return alert("Enter a valid stock value.");

    try {
        const res = await fetch(`${API_BASE}/products/${id}/stock`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${currentToken}` },
            body: JSON.stringify({ stock }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);

        const p = productsList.find(x => x.id === id);
        if (p) p.stock = stock;
        updateStats();
        renderProducts();
    } catch (err) { alert(err.message); }
}

// ========== Image Mode Toggle ==========
function setImageMode(mode) {
    const btnUrl = document.getElementById("btnImgUrl");
    const btnUpload = document.getElementById("btnImgUpload");
    const urlSection = document.getElementById("imageUrlSection");
    const uploadSection = document.getElementById("imageUploadSection");

    if (mode === "url") {
        btnUrl.classList.add("active");
        btnUpload.classList.remove("active");
        urlSection.style.display = "block";
        uploadSection.style.display = "none";
    } else {
        btnUrl.classList.remove("active");
        btnUpload.classList.add("active");
        urlSection.style.display = "none";
        uploadSection.style.display = "block";
    }
}

// ========== Image Preview ==========
function previewImage() {
    const url = document.getElementById("prodImage").value.trim();
    const preview = document.getElementById("imagePreview");
    const img = document.getElementById("previewImg");

    if (url) {
        img.src = url;
        preview.style.display = "block";
        currentImageUrl = url;
    } else {
        preview.style.display = "none";
        currentImageUrl = "";
    }
}

function showImagePreview(url) {
    const preview = document.getElementById("imagePreview");
    const img = document.getElementById("previewImg");
    img.src = url;
    preview.style.display = "block";
    currentImageUrl = url;
}

function clearImage() {
    document.getElementById("prodImage").value = "";
    document.getElementById("imagePreview").style.display = "none";
    const fileInput = document.getElementById("prodImageFile");
    if (fileInput) fileInput.value = "";
    currentImageUrl = "";
    // Reset upload progress
    document.getElementById("uploadProgress").style.display = "none";
}

// ========== File Upload Handler ==========
async function handleFileSelect(event) {
    const file = event.target.files[0];
    if (!file) return;

    // Validate
    if (!file.type.startsWith("image/")) {
        alert("Please select an image file.");
        return;
    }
    if (file.size > 5 * 1024 * 1024) {
        alert("Image must be under 5MB.");
        return;
    }

    // Show progress
    const progressDiv = document.getElementById("uploadProgress");
    const fillBar = document.getElementById("uploadFill");
    const statusText = document.getElementById("uploadStatus");

    progressDiv.style.display = "block";
    fillBar.style.width = "30%";
    statusText.textContent = "Uploading...";

    const formData = new FormData();
    formData.append("image", file);

    try {
        fillBar.style.width = "60%";

        const res = await fetch(`${API_BASE}/upload`, {
            method: "POST",
            headers: { Authorization: `Bearer ${currentToken}` },
            body: formData,
        });

        fillBar.style.width = "90%";

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Upload failed");

        fillBar.style.width = "100%";
        statusText.textContent = "✓ Uploaded successfully!";
        statusText.style.color = "#d1d5db";

        // Store the uploaded URL and set it in the hidden URL field
        currentImageUrl = data.imageUrl;
        document.getElementById("prodImage").value = data.imageUrl;

        // Show preview
        showImagePreview(data.imageUrl);

        // Fade out progress after a delay
        setTimeout(() => {
            progressDiv.style.display = "none";
            fillBar.style.width = "0%";
            statusText.textContent = "Uploading...";
            statusText.style.color = "#6b7280";
        }, 2000);
    } catch (err) {
        fillBar.style.width = "100%";
        fillBar.style.background = "linear-gradient(90deg, #6b7280, #4b5563)";
        statusText.textContent = "✕ Upload failed: " + err.message;
        statusText.style.color = "#6b7280";

        setTimeout(() => {
            progressDiv.style.display = "none";
            fillBar.style.width = "0%";
            fillBar.style.background = "linear-gradient(90deg, #ffffff, #9ca3af)";
            statusText.textContent = "Uploading...";
            statusText.style.color = "#6b7280";
        }, 3000);
    }
}

// ========== Drag & Drop ==========
document.addEventListener("DOMContentLoaded", () => {
    const dropzone = document.getElementById("uploadDropzone");
    if (!dropzone) return;

    dropzone.addEventListener("dragover", (e) => {
        e.preventDefault();
        dropzone.classList.add("dragover");
    });

    dropzone.addEventListener("dragleave", () => {
        dropzone.classList.remove("dragover");
    });

    dropzone.addEventListener("drop", (e) => {
        e.preventDefault();
        dropzone.classList.remove("dragover");
        const file = e.dataTransfer.files[0];
        if (file) {
            const fileInput = document.getElementById("prodImageFile");
            const dt = new DataTransfer();
            dt.items.add(file);
            fileInput.files = dt.files;
            handleFileSelect({ target: fileInput });
        }
    });
});

// ========== Modal ==========
function openModal(data = null) {
    document.getElementById("productModal").classList.add("active");

    // Reset image mode to URL
    setImageMode("url");
    clearImage();

    if (data) {
        document.getElementById("modalTitle").textContent = "Edit Product";
        document.getElementById("editId").value = data.id;
        document.getElementById("prodName").value = data.name || "";
        document.getElementById("prodDesc").value = data.description || "";
        document.getElementById("prodNo").value = data.productNo || "";
        document.getElementById("prodUnit").value = data.unit || "pcs";
        document.getElementById("prodRate").value = data.rate || 0;
        document.getElementById("prodStock").value = data.stock || 0;
        document.getElementById("prodImage").value = data.image || "";
        currentImageUrl = data.image || "";

        // Show preview if image exists
        if (data.image) {
            showImagePreview(data.image);
            // Auto-detect if it's an uploaded file vs URL
            if (data.image.startsWith("/uploads/")) {
                setImageMode("upload");
            }
        }
    } else {
        document.getElementById("modalTitle").textContent = "Add Product";
        document.getElementById("editId").value = "";
        clearForm();
    }
}

function closeModal() {
    document.getElementById("productModal").classList.remove("active");
    clearForm();
}

function clearForm() {
    ["prodName", "prodDesc", "prodNo", "prodRate", "prodStock", "prodImage"].forEach(id => document.getElementById(id).value = "");
    document.getElementById("prodUnit").value = "pcs";
    document.getElementById("editId").value = "";
    currentImageUrl = "";
    clearImage();
    setImageMode("url");
}

document.getElementById("btnAddProduct").addEventListener("click", () => openModal());

// ========== Save ==========
document.getElementById("btnSaveProduct").addEventListener("click", async () => {
    const name = document.getElementById("prodName").value.trim();
    if (!name) return alert("Product name is required.");

    const editId = document.getElementById("editId").value;
    const body = {
        name,
        description: document.getElementById("prodDesc").value.trim(),
        productNo: document.getElementById("prodNo").value.trim(),
        unit: document.getElementById("prodUnit").value,
        rate: parseFloat(document.getElementById("prodRate").value) || 0,
        stock: parseInt(document.getElementById("prodStock").value) || 0,
        image: currentImageUrl || document.getElementById("prodImage").value.trim(),
    };

    try {
        const res = editId
            ? await fetch(`${API_BASE}/products/${editId}`, { method: "PUT", headers: { "Content-Type": "application/json", Authorization: `Bearer ${currentToken}` }, body: JSON.stringify(body) })
            : await fetch(`${API_BASE}/products/add`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${currentToken}` }, body: JSON.stringify(body) });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        closeModal();
        loadProducts();
    } catch (err) { alert(err.message); }
});

// ========== Edit ==========
function editProduct(id) {
    const p = productsList.find(x => x.id === id);
    if (p) openModal(p);
}

// ========== Delete ==========
function confirmDelete(id) {
    document.getElementById("deleteId").value = id;
    document.getElementById("deleteModal").classList.add("active");
}

function closeDeleteModal() {
    document.getElementById("deleteModal").classList.remove("active");
    document.getElementById("deleteId").value = "";
}

document.getElementById("btnConfirmDelete").addEventListener("click", async () => {
    const id = document.getElementById("deleteId").value;
    if (!id) return;
    try {
        const res = await fetch(`${API_BASE}/products/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${currentToken}` } });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        closeDeleteModal();
        loadProducts();
    } catch (err) { alert(err.message); }
});
