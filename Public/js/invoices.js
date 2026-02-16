const API_BASE = "http://localhost:5000/api";
let currentToken = null;
let allInvoices = [];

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
    await loadInvoices();
    populateCustomerFilter();
});

// ========== Logout ==========
document.getElementById("logoutBtn").addEventListener("click", async () => {
    await auth.signOut();
    localStorage.removeItem("user");
    window.location.href = "/login.html";
});

// ========== Load All Invoices ==========
async function loadInvoices() {
    try {
        const res = await fetch(`${API_BASE}/invoices`, {
            headers: { Authorization: `Bearer ${currentToken}` },
        });
        allInvoices = await res.json();
        if (!Array.isArray(allInvoices)) allInvoices = [];
        applyFilters();
    } catch (err) {
        console.error("Load invoices error:", err);
    }
}

// ========== Populate Customer Filter ==========
function populateCustomerFilter() {
    const select = document.getElementById("filterCustomer");
    const customerNames = new Set();

    allInvoices.forEach((inv) => {
        const name = inv.to?.name || inv.to?.company;
        if (name) customerNames.add(name);
    });

    select.innerHTML = '<option value="">All Customers</option>';
    [...customerNames].sort().forEach((name) => {
        select.innerHTML += `<option value="${name}">${name}</option>`;
    });
}

// ========== Apply Filters & Sort ==========
function applyFilters() {
    let filtered = [...allInvoices];

    // Date range filter
    const dateFrom = document.getElementById("filterDateFrom").value;
    const dateTo = document.getElementById("filterDateTo").value;
    if (dateFrom) {
        filtered = filtered.filter((inv) => (inv.date || "") >= dateFrom);
    }
    if (dateTo) {
        filtered = filtered.filter((inv) => (inv.date || "") <= dateTo);
    }

    // Customer filter
    const customerFilter = document.getElementById("filterCustomer").value;
    if (customerFilter) {
        filtered = filtered.filter((inv) => {
            const name = inv.to?.name || inv.to?.company || "";
            return name === customerFilter;
        });
    }

    // Amount range filter
    const amountMin = parseFloat(document.getElementById("filterAmountMin").value);
    const amountMax = parseFloat(document.getElementById("filterAmountMax").value);
    if (!isNaN(amountMin)) {
        filtered = filtered.filter((inv) => (inv.balanceDue || 0) >= amountMin);
    }
    if (!isNaN(amountMax)) {
        filtered = filtered.filter((inv) => (inv.balanceDue || 0) <= amountMax);
    }

    // Sort
    const sortBy = document.getElementById("sortBy").value;
    const sortOrder = document.getElementById("sortOrder").value;

    filtered.sort((a, b) => {
        let valA, valB;

        switch (sortBy) {
            case "date":
                valA = a.date || "";
                valB = b.date || "";
                break;
            case "amount":
                valA = a.balanceDue || 0;
                valB = b.balanceDue || 0;
                break;
            case "customer":
                valA = (a.to?.name || a.to?.company || "").toLowerCase();
                valB = (b.to?.name || b.to?.company || "").toLowerCase();
                break;
            case "invoiceNumber":
                valA = (a.invoiceNumber || "").toLowerCase();
                valB = (b.invoiceNumber || "").toLowerCase();
                break;
            default:
                valA = a.date || "";
                valB = b.date || "";
        }

        if (valA < valB) return sortOrder === "asc" ? -1 : 1;
        if (valA > valB) return sortOrder === "asc" ? 1 : -1;
        return 0;
    });

    renderTable(filtered);
}

// ========== Render Table ==========
function renderTable(invoices) {
    const tbody = document.getElementById("invoicesTableBody");
    const emptyState = document.getElementById("emptyState");
    const resultsInfo = document.getElementById("resultsInfo");

    if (invoices.length === 0) {
        tbody.innerHTML = "";
        emptyState.style.display = "block";
        resultsInfo.textContent = `Showing 0 of ${allInvoices.length} invoices`;
        return;
    }

    emptyState.style.display = "none";
    resultsInfo.textContent = `Showing ${invoices.length} of ${allInvoices.length} invoices`;

    tbody.innerHTML = invoices
        .map((inv) => {
            const customerName = inv.to?.name || inv.to?.company || "—";
            const badgeClass =
                inv.status === "paid"
                    ? "badge-paid"
                    : inv.status === "pending"
                        ? "badge-pending"
                        : "badge-created";

            return `
        <tr>
          <td><strong>${inv.invoiceNumber || "—"}</strong></td>
          <td>${customerName}</td>
          <td>${inv.date || "—"}</td>
          <td>${inv.dueDate || "—"}</td>
          <td>₹${(inv.balanceDue || 0).toFixed(2)}</td>
          <td><span class="badge ${badgeClass}">${inv.status || "created"}</span></td>
          <td>
            <div style="display:flex;gap:8px;">
              <a href="/preview-invoice.html?id=${inv.id}" class="btn-view">👁 View</a>
              <button class="btn-view" onclick="deleteInvoice('${inv.id}')" style="border-color:rgba(255,255,255,0.1);color:#6b7280;">🗑 Delete</button>
            </div>
          </td>
        </tr>
      `;
        })
        .join("");
}

// ========== Delete Invoice ==========
async function deleteInvoice(id) {
    if (!confirm("Are you sure you want to delete this invoice? This cannot be undone.")) return;

    try {
        const res = await fetch(`${API_BASE}/invoices/${id}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${currentToken}` },
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        await loadInvoices();
    } catch (err) {
        alert("Error deleting invoice: " + err.message);
    }
}

// ========== Event Listeners ==========
document.getElementById("btnApplyFilters").addEventListener("click", applyFilters);

document.getElementById("btnClearFilters").addEventListener("click", () => {
    document.getElementById("filterDateFrom").value = "";
    document.getElementById("filterDateTo").value = "";
    document.getElementById("filterCustomer").value = "";
    document.getElementById("filterAmountMin").value = "";
    document.getElementById("filterAmountMax").value = "";
    document.getElementById("sortBy").value = "date";
    document.getElementById("sortOrder").value = "desc";
    applyFilters();
});
