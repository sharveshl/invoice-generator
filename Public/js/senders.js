const API_BASE = "http://localhost:5000/api";
let currentToken = null;
let sendersList = [];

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
    loadSenders();
});

// ========== Logout ==========
document.getElementById("logoutBtn").addEventListener("click", async () => {
    await auth.signOut();
    localStorage.removeItem("user");
    window.location.href = "/login.html";
});

// ========== Load ==========
async function loadSenders() {
    try {
        const res = await fetch(`${API_BASE}/senders`, { headers: { Authorization: `Bearer ${currentToken}` } });
        sendersList = await res.json();
        renderTable();
    } catch (err) { console.error("Load senders error:", err); }
}

// ========== Render ==========
function renderTable() {
    const tbody = document.getElementById("sendersTableBody");
    const emptyState = document.getElementById("emptyState");

    if (!Array.isArray(sendersList) || sendersList.length === 0) {
        tbody.innerHTML = "";
        emptyState.style.display = "block";
        return;
    }
    emptyState.style.display = "none";

    tbody.innerHTML = sendersList.map(s => `
    <tr>
      <td><strong>${s.name || "—"}</strong></td>
      <td>${s.address || "—"}</td>
      <td>${s.city || "—"}</td>
      <td>${s.phone || "—"}</td>
      <td>${s.email || "—"}</td>
      <td>
        <div style="display:flex;gap:8px;">
          <button class="btn-view" onclick="editSender('${s.id}')">✏️ Edit</button>
          <button class="btn-view" onclick="confirmDelete('${s.id}')" style="border-color:rgba(255,255,255,0.1);color:#6b7280;">🗑 Delete</button>
        </div>
      </td>
    </tr>
  `).join("");
}

// ========== Modal ==========
function openModal(data = null) {
    document.getElementById("senderModal").classList.add("active");
    if (data) {
        document.getElementById("modalTitle").textContent = "Edit Sender";
        document.getElementById("editId").value = data.id;
        document.getElementById("senderName").value = data.name || "";
        document.getElementById("senderAddress").value = data.address || "";
        document.getElementById("senderCity").value = data.city || "";
        document.getElementById("senderPhone").value = data.phone || "";
        document.getElementById("senderEmail").value = data.email || "";
    } else {
        document.getElementById("modalTitle").textContent = "Add Sender";
        document.getElementById("editId").value = "";
        clearForm();
    }
}

function closeModal() {
    document.getElementById("senderModal").classList.remove("active");
    clearForm();
}

function clearForm() {
    ["senderName", "senderAddress", "senderCity", "senderPhone", "senderEmail"].forEach(id => document.getElementById(id).value = "");
    document.getElementById("editId").value = "";
}

document.getElementById("btnAddSender").addEventListener("click", () => openModal());

// ========== Save ==========
document.getElementById("btnSaveSender").addEventListener("click", async () => {
    const name = document.getElementById("senderName").value.trim();
    if (!name) return alert("Company name is required.");

    const editId = document.getElementById("editId").value;
    const body = {
        name,
        address: document.getElementById("senderAddress").value.trim(),
        city: document.getElementById("senderCity").value.trim(),
        phone: document.getElementById("senderPhone").value.trim(),
        email: document.getElementById("senderEmail").value.trim(),
    };

    try {
        const res = editId
            ? await fetch(`${API_BASE}/senders/${editId}`, { method: "PUT", headers: { "Content-Type": "application/json", Authorization: `Bearer ${currentToken}` }, body: JSON.stringify(body) })
            : await fetch(`${API_BASE}/senders/add`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${currentToken}` }, body: JSON.stringify(body) });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        closeModal();
        loadSenders();
    } catch (err) { alert(err.message); }
});

// ========== Edit ==========
function editSender(id) {
    const s = sendersList.find(x => x.id === id);
    if (s) openModal(s);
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
        const res = await fetch(`${API_BASE}/senders/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${currentToken}` } });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        closeDeleteModal();
        loadSenders();
    } catch (err) { alert(err.message); }
});
