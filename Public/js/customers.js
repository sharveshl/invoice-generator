const API_BASE = "http://localhost:5000/api";
let currentToken = null;
let customersList = [];

// ========== Auth Guard ==========
auth.onAuthStateChanged(async (user) => {
    if (!user) {
        window.location.href = "/login.html";
        return;
    }

    const stored = JSON.parse(localStorage.getItem("user") || "{}");
    const name = stored.name || user.displayName || "User";
    const email = stored.email || user.email || "";
    document.getElementById("userName").textContent = name;
    document.getElementById("userEmail").textContent = email;
    document.getElementById("userAvatar").textContent = name.charAt(0).toUpperCase();

    currentToken = await user.getIdToken();
    loadCustomers();
});

// ========== Logout ==========
document.getElementById("logoutBtn").addEventListener("click", async () => {
    await auth.signOut();
    localStorage.removeItem("user");
    window.location.href = "/login.html";
});

// ========== Load Customers ==========
async function loadCustomers() {
    try {
        const res = await fetch(`${API_BASE}/customers`, {
            headers: { Authorization: `Bearer ${currentToken}` },
        });
        customersList = await res.json();
        renderTable();
    } catch (err) {
        console.error("Load customers error:", err);
    }
}

// ========== Render Table ==========
function renderTable() {
    const tbody = document.getElementById("customersTableBody");
    const emptyState = document.getElementById("emptyState");

    if (!Array.isArray(customersList) || customersList.length === 0) {
        tbody.innerHTML = "";
        emptyState.style.display = "block";
        return;
    }

    emptyState.style.display = "none";

    tbody.innerHTML = customersList
        .map(
            (c) => `
      <tr>
        <td><strong>${c.name || "—"}</strong></td>
        <td>${c.company || "—"}</td>
        <td>${c.phone || "—"}</td>
        <td>${c.email || "—"}</td>
        <td>${c.city || "—"}</td>
        <td>
          <div style="display:flex;gap:8px;">
            <button class="btn-view" onclick="editCustomer('${c.id}')">✏️ Edit</button>
            <button class="btn-view" onclick="confirmDelete('${c.id}')" style="border-color:rgba(255,255,255,0.1);color:#6b7280;">🗑 Delete</button>
          </div>
        </td>
      </tr>
    `
        )
        .join("");
}

// ========== Modal ==========
function openModal(editData = null) {
    document.getElementById("customerModal").classList.add("active");

    if (editData) {
        document.getElementById("modalTitle").textContent = "Edit Customer";
        document.getElementById("editId").value = editData.id;
        document.getElementById("custName").value = editData.name || "";
        document.getElementById("custCompany").value = editData.company || "";
        document.getElementById("custAddress").value = editData.address || "";
        document.getElementById("custCity").value = editData.city || "";
        document.getElementById("custPhone").value = editData.phone || "";
        document.getElementById("custEmail").value = editData.email || "";
    } else {
        document.getElementById("modalTitle").textContent = "Add Customer";
        document.getElementById("editId").value = "";
        clearForm();
    }
}

function closeModal() {
    document.getElementById("customerModal").classList.remove("active");
    clearForm();
}

function clearForm() {
    ["custName", "custCompany", "custAddress", "custCity", "custPhone", "custEmail"].forEach(
        (id) => (document.getElementById(id).value = "")
    );
    document.getElementById("editId").value = "";
}

// ========== Add Button ==========
document.getElementById("btnAddCustomer").addEventListener("click", () => openModal());

// ========== Save (Add or Edit) ==========
document.getElementById("btnSaveCustomer").addEventListener("click", async () => {
    const name = document.getElementById("custName").value.trim();
    if (!name) return alert("Customer name is required.");

    const editId = document.getElementById("editId").value;
    const body = {
        name,
        company: document.getElementById("custCompany").value.trim(),
        address: document.getElementById("custAddress").value.trim(),
        city: document.getElementById("custCity").value.trim(),
        phone: document.getElementById("custPhone").value.trim(),
        email: document.getElementById("custEmail").value.trim(),
    };

    try {
        let res;
        if (editId) {
            // Update
            res = await fetch(`${API_BASE}/customers/${editId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${currentToken}`,
                },
                body: JSON.stringify(body),
            });
        } else {
            // Add
            res = await fetch(`${API_BASE}/customers/add`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${currentToken}`,
                },
                body: JSON.stringify(body),
            });
        }

        const data = await res.json();
        if (!res.ok) throw new Error(data.error);

        closeModal();
        loadCustomers();
    } catch (err) {
        alert(err.message);
    }
});

// ========== Edit ==========
function editCustomer(id) {
    const customer = customersList.find((c) => c.id === id);
    if (customer) openModal(customer);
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
        const res = await fetch(`${API_BASE}/customers/${id}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${currentToken}` },
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error);

        closeDeleteModal();
        loadCustomers();
    } catch (err) {
        alert(err.message);
    }
});
