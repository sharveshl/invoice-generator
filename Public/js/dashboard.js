const API_BASE = "http://localhost:5000/api";

// ========== Auth Guard ==========
auth.onAuthStateChanged(async (user) => {
    if (!user) {
        window.location.href = "/login.html";
        return;
    }

    // Show user info in sidebar
    const stored = JSON.parse(localStorage.getItem("user") || "{}");
    const name = stored.name || user.displayName || "User";
    const email = stored.email || user.email || "";

    document.getElementById("userName").textContent = name;
    document.getElementById("userEmail").textContent = email;
    document.getElementById("userAvatar").textContent = name.charAt(0).toUpperCase();

    // Load dashboard data
    const token = await user.getIdToken();
    loadDashboard(token);
});

// ========== Logout ==========
document.getElementById("logoutBtn").addEventListener("click", async () => {
    await auth.signOut();
    localStorage.removeItem("user");
    window.location.href = "/login.html";
});

// ========== Load Dashboard ==========
async function loadDashboard(token) {
    try {
        // Fetch invoices and customers in parallel
        const [invoicesRes, customersRes] = await Promise.all([
            fetch(`${API_BASE}/invoices`, {
                headers: { Authorization: `Bearer ${token}` },
            }),
            fetch(`${API_BASE}/customers`, {
                headers: { Authorization: `Bearer ${token}` },
            }),
        ]);

        const invoices = await invoicesRes.json();
        const customers = await customersRes.json();

        // Stats
        const totalInvoices = Array.isArray(invoices) ? invoices.length : 0;
        const totalRevenue = Array.isArray(invoices)
            ? invoices.reduce((sum, inv) => sum + (inv.balanceDue || 0), 0)
            : 0;
        const totalCustomers = Array.isArray(customers) ? customers.length : 0;

        document.getElementById("statTotal").textContent = totalInvoices;
        document.getElementById("statRevenue").textContent = `₹${totalRevenue.toFixed(2)}`;
        document.getElementById("statCustomers").textContent = totalCustomers;

        // Render table
        renderInvoicesTable(invoices);
    } catch (error) {
        console.error("Dashboard load error:", error);
    }
}

// ========== Render Invoices Table ==========
function renderInvoicesTable(invoices) {
    const tbody = document.getElementById("invoicesTableBody");
    const emptyState = document.getElementById("emptyState");

    if (!Array.isArray(invoices) || invoices.length === 0) {
        tbody.innerHTML = "";
        emptyState.style.display = "block";
        return;
    }

    emptyState.style.display = "none";

    tbody.innerHTML = invoices
        .map((inv) => {
            const customerName = inv.to?.name || inv.to?.company || "—";
            const badgeClass = inv.status === "paid" ? "badge-paid" : inv.status === "pending" ? "badge-pending" : "badge-created";

            return `
        <tr>
          <td>${inv.invoiceNumber || "—"}</td>
          <td>${customerName}</td>
          <td>${inv.date || "—"}</td>
          <td>₹${(inv.balanceDue || 0).toFixed(2)}</td>
          <td><span class="badge ${badgeClass}">${inv.status || "created"}</span></td>
          <td>
            <a href="/preview-invoice.html?id=${inv.id}" class="btn-view">View</a>
          </td>
        </tr>
      `;
        })
        .join("");
}
