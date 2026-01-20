const API_BASE = "http://localhost:5000/api";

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

    const token = await user.getIdToken();

    // Check if preview from session or load from API
    const params = new URLSearchParams(window.location.search);

    if (params.get("preview") === "true") {
        // Load from sessionStorage (preview before saving)
        const data = JSON.parse(sessionStorage.getItem("previewInvoice") || "{}");
        renderInvoice(data);
    } else if (params.get("id")) {
        // Load from API by ID
        try {
            const res = await fetch(`${API_BASE}/invoices/${params.get("id")}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);
            renderInvoice(data);
        } catch (err) {
            alert("Error loading invoice: " + err.message);
        }
    }
});

// ========== Logout ==========
document.getElementById("logoutBtn").addEventListener("click", async () => {
    await auth.signOut();
    localStorage.removeItem("user");
    window.location.href = "/login.html";
});

// ========== Render Invoice ==========
function renderInvoice(data) {
    if (!data || !data.from) return;

    // From
    document.getElementById("pvFromName").textContent = data.from.name || "[Company Name]";
    let fromDetails = "";
    if (data.from.address) fromDetails += data.from.address + "<br/>";
    if (data.from.city) fromDetails += data.from.city + "<br/>";
    if (data.from.phone) fromDetails += "Phone: " + data.from.phone + "<br/>";
    if (data.from.email) fromDetails += "Email: " + data.from.email;
    document.getElementById("pvFromDetails").innerHTML = fromDetails || "—";

    // Meta
    document.getElementById("pvInvNum").textContent = data.invoiceNumber || "—";
    document.getElementById("pvDate").textContent = data.date || "—";
    document.getElementById("pvCustId").textContent = data.customerId || "—";
    document.getElementById("pvTerms").textContent = data.dueDate ? `DUE ON ${data.dueDate}` : "—";

    // Bill To
    let billTo = "";
    if (data.to.name) billTo += data.to.name + "<br/>";
    if (data.to.company) billTo += data.to.company + "<br/>";
    if (data.to.address) billTo += data.to.address + "<br/>";
    if (data.to.city) billTo += data.to.city + "<br/>";
    if (data.to.phone) billTo += "Phone: " + data.to.phone + "<br/>";
    if (data.to.email) billTo += "Email: " + data.to.email;
    document.getElementById("pvBillTo").innerHTML = billTo || "—";
    document.getElementById("pvShipTo").innerHTML = billTo || "—"; // Same as Bill To

    // Items
    const tbody = document.getElementById("pvItemsBody");
    if (data.items && data.items.length > 0) {
        tbody.innerHTML = data.items
            .map(
                (item) => `
        <tr>
          <td>${item.description || ""}</td>
          <td>${item.partNumber || ""}</td>
          <td style="text-align:right">${item.qty || 0}</td>
          <td style="text-align:right">₹${(item.unitPrice || 0).toFixed(2)}</td>
          <td style="text-align:right">₹${(item.amount || 0).toFixed(2)}</td>
        </tr>
      `
            )
            .join("");

        // Add empty rows to match template look (at least 10 rows total)
        const remaining = Math.max(0, 10 - data.items.length);
        for (let i = 0; i < remaining; i++) {
            tbody.innerHTML += `<tr><td>&nbsp;</td><td></td><td></td><td style="text-align:right">₹</td><td style="text-align:right">₹</td></tr>`;
        }
    }

    // Totals
    const subtotal = data.subtotal || 0;
    const discount = data.discount || 0;
    const taxRate = data.taxRate || 0;
    const taxAmount = data.taxAmount || 0;
    const shipping = data.shipping || 0;
    const balanceDue = data.balanceDue || 0;

    document.getElementById("pvSubtotal").textContent = `₹${subtotal.toFixed(2)}`;
    document.getElementById("pvDiscount").textContent = `₹${discount.toFixed(2)}`;
    document.getElementById("pvSubLessDisc").textContent = `₹${(subtotal - discount).toFixed(2)}`;
    document.getElementById("pvTaxRate").textContent = `${taxRate}%`;
    document.getElementById("pvTaxAmount").textContent = `₹${taxAmount.toFixed(2)}`;
    document.getElementById("pvShipping").textContent = `₹${shipping.toFixed(2)}`;
    document.getElementById("pvBalanceDue").textContent = `₹${balanceDue.toFixed(2)}`;

    // Notes
    document.getElementById("pvNotes").textContent = data.notes || "—";
}

// ========== Download PDF ==========
document.getElementById("btnDownloadPDF").addEventListener("click", () => {
    const element = document.getElementById("invoicePaper");
    const invoiceNum = document.getElementById("pvInvNum").textContent || "invoice";

    const opt = {
        margin: 0.3,
        filename: `${invoiceNum}.pdf`,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: "in", format: "a4", orientation: "portrait" },
    };

    html2pdf().set(opt).from(element).save();
});
