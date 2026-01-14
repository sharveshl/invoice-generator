const API_BASE = "http://localhost:5000/api";
let currentToken = null;
let sendersList = [];
let customersList = [];
let productsList = [];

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

    // Set default date
    document.getElementById("invoiceDate").value = new Date().toISOString().split("T")[0];

    // Load data
    await Promise.all([loadSenders(), loadCustomers(), loadProducts()]);
    await generateInvoiceNumber();
    addItemRow(); // Start with one empty row
});

// ========== Logout ==========
document.getElementById("logoutBtn").addEventListener("click", async () => {
    await auth.signOut();
    localStorage.removeItem("user");
    window.location.href = "/login.html";
});

// ========== Auto-Increment Invoice Number ==========
async function generateInvoiceNumber() {
    try {
        const res = await fetch(`${API_BASE}/invoices`, {
            headers: { Authorization: `Bearer ${currentToken}` },
        });
        const invoices = await res.json();
        if (!Array.isArray(invoices) || invoices.length === 0) {
            document.getElementById("invoiceNumber").value = "INV-001";
            return;
        }

        // Find highest number
        let maxNum = 0;
        invoices.forEach((inv) => {
            const match = (inv.invoiceNumber || "").match(/(\d+)$/);
            if (match) {
                const n = parseInt(match[1]);
                if (n > maxNum) maxNum = n;
            }
        });

        const next = maxNum + 1;
        const padded = String(next).padStart(3, "0");
        document.getElementById("invoiceNumber").value = `INV-${padded}`;
    } catch (err) {
        console.error("Auto-increment error:", err);
        document.getElementById("invoiceNumber").value = "INV-001";
    }
}

// ========== Load Senders ==========
async function loadSenders() {
    try {
        const res = await fetch(`${API_BASE}/senders`, {
            headers: { Authorization: `Bearer ${currentToken}` },
        });
        sendersList = await res.json();
        const select = document.getElementById("senderSelect");
        select.innerHTML = '<option value="">— Select —</option>';
        sendersList.forEach((s) => {
            select.innerHTML += `<option value="${s.id}">${s.name}</option>`;
        });
    } catch (err) {
        console.error("Load senders error:", err);
    }
}

// ========== Load Customers ==========
async function loadCustomers() {
    try {
        const res = await fetch(`${API_BASE}/customers`, {
            headers: { Authorization: `Bearer ${currentToken}` },
        });
        customersList = await res.json();
        const select = document.getElementById("customerSelect");
        select.innerHTML = '<option value="">— Select —</option>';
        customersList.forEach((c) => {
            const label = c.company ? `${c.name} (${c.company})` : c.name;
            select.innerHTML += `<option value="${c.id}">${label}</option>`;
        });
    } catch (err) {
        console.error("Load customers error:", err);
    }
}

// ========== Load Products ==========
async function loadProducts() {
    try {
        const res = await fetch(`${API_BASE}/products`, {
            headers: { Authorization: `Bearer ${currentToken}` },
        });
        productsList = await res.json();
        if (!Array.isArray(productsList)) productsList = [];
    } catch (err) {
        console.error("Load products error:", err);
    }
}

// ========== Sender Select Change ==========
document.getElementById("senderSelect").addEventListener("change", (e) => {
    const sender = sendersList.find((s) => s.id === e.target.value);
    const preview = document.getElementById("senderPreview");
    if (sender) {
        preview.innerHTML = `
      <strong>${sender.name}</strong><br/>
      ${sender.address ? sender.address + "<br/>" : ""}
      ${sender.city ? sender.city + "<br/>" : ""}
      ${sender.phone ? "Phone: " + sender.phone + "<br/>" : ""}
      ${sender.email ? "Email: " + sender.email : ""}
    `;
    } else {
        preview.innerHTML = "";
    }
});

// ========== Customer Select Change ==========
document.getElementById("customerSelect").addEventListener("change", (e) => {
    const cust = customersList.find((c) => c.id === e.target.value);
    const preview = document.getElementById("customerPreview");
    if (cust) {
        preview.innerHTML = `
      <strong>${cust.name}</strong><br/>
      ${cust.company ? cust.company + "<br/>" : ""}
      ${cust.address ? cust.address + "<br/>" : ""}
      ${cust.city ? cust.city + "<br/>" : ""}
      ${cust.phone ? "Phone: " + cust.phone + "<br/>" : ""}
      ${cust.email ? "Email: " + cust.email : ""}
    `;
    } else {
        preview.innerHTML = "";
    }
});

// ========== Add Sender Modal ==========
document.getElementById("btnAddSender").addEventListener("click", () => {
    document.getElementById("senderModal").classList.add("active");
});

function closeSenderModal() {
    document.getElementById("senderModal").classList.remove("active");
    ["senderName", "senderAddress", "senderCity", "senderPhone", "senderEmailInput"].forEach(
        (id) => (document.getElementById(id).value = "")
    );
}

document.getElementById("btnSaveSender").addEventListener("click", async () => {
    const name = document.getElementById("senderName").value.trim();
    if (!name) return alert("Sender name is required.");

    try {
        const res = await fetch(`${API_BASE}/senders/add`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${currentToken}`,
            },
            body: JSON.stringify({
                name,
                address: document.getElementById("senderAddress").value.trim(),
                city: document.getElementById("senderCity").value.trim(),
                phone: document.getElementById("senderPhone").value.trim(),
                email: document.getElementById("senderEmailInput").value.trim(),
            }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error);

        closeSenderModal();
        await loadSenders();

        document.getElementById("senderSelect").value = data.id;
        document.getElementById("senderSelect").dispatchEvent(new Event("change"));
    } catch (err) {
        alert(err.message);
    }
});

// ========== Add Customer Modal ==========
document.getElementById("btnAddCustomer").addEventListener("click", () => {
    document.getElementById("customerModal").classList.add("active");
});

function closeCustomerModal() {
    document.getElementById("customerModal").classList.remove("active");
    ["custName", "custCompany", "custAddress", "custCity", "custPhone", "custEmail"].forEach(
        (id) => (document.getElementById(id).value = "")
    );
}

document.getElementById("btnSaveCustomer").addEventListener("click", async () => {
    const name = document.getElementById("custName").value.trim();
    if (!name) return alert("Customer name is required.");

    try {
        const res = await fetch(`${API_BASE}/customers/add`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${currentToken}`,
            },
            body: JSON.stringify({
                name,
                company: document.getElementById("custCompany").value.trim(),
                address: document.getElementById("custAddress").value.trim(),
                city: document.getElementById("custCity").value.trim(),
                phone: document.getElementById("custPhone").value.trim(),
                email: document.getElementById("custEmail").value.trim(),
            }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error);

        closeCustomerModal();
        await loadCustomers();

        document.getElementById("customerSelect").value = data.id;
        document.getElementById("customerSelect").dispatchEvent(new Event("change"));
    } catch (err) {
        alert(err.message);
    }
});

// ========== Line Items ==========
let rowCount = 0;

function buildProductOptions() {
    let opts = '<option value="">— Manual —</option>';
    productsList.forEach((p) => {
        const stockLabel = p.stock > 0 ? `(${p.stock} in stock)` : "(Out of stock)";
        opts += `<option value="${p.id}">${p.name} ${stockLabel}</option>`;
    });
    return opts;
}

function addItemRow() {
    rowCount++;
    const tbody = document.getElementById("itemsBody");
    const row = document.createElement("tr");
    row.id = `row-${rowCount}`;
    row.innerHTML = `
    <td>
      <select class="item-product" onchange="onProductSelect(this)">
        ${buildProductOptions()}
      </select>
    </td>
    <td><input type="text" placeholder="Item description" class="item-desc" /></td>
    <td><input type="text" placeholder="Part #" class="item-pn" /></td>
    <td><input type="text" class="item-stock" value="—" readonly style="text-align:center;color:#6b7280;background:transparent;border:none;" /></td>
    <td><input type="number" placeholder="0" class="item-qty" min="0" step="1" onchange="calcRow(this)" oninput="calcRow(this)" /></td>
    <td><input type="number" placeholder="0.00" class="item-price" min="0" step="0.01" onchange="calcRow(this)" oninput="calcRow(this)" /></td>
    <td><input type="text" value="0.00" class="amount-field item-amount" readonly /></td>
    <td><button class="btn-remove-row" onclick="removeRow('row-${rowCount}')">✕</button></td>
  `;
    tbody.appendChild(row);
}

function onProductSelect(select) {
    const row = select.closest("tr");
    const productId = select.value;

    if (!productId) {
        // Manual entry — clear auto-filled fields
        row.querySelector(".item-desc").value = "";
        row.querySelector(".item-pn").value = "";
        row.querySelector(".item-price").value = "";
        row.querySelector(".item-stock").value = "—";
        row.querySelector(".item-qty").value = "";
        row.querySelector(".item-amount").value = "0.00";
        row.querySelector(".item-desc").readOnly = false;
        row.querySelector(".item-pn").readOnly = false;
        row.querySelector(".item-price").readOnly = false;
        calcTotals();
        return;
    }

    const product = productsList.find((p) => p.id === productId);
    if (!product) return;

    // Auto-fill from product
    row.querySelector(".item-desc").value = product.name + (product.description ? ` — ${product.description}` : "");
    row.querySelector(".item-pn").value = product.productNo || "";
    row.querySelector(".item-price").value = (product.rate || 0).toFixed(2);
    row.querySelector(".item-stock").value = product.stock || 0;

    // Keep fields editable but pre-filled
    row.querySelector(".item-desc").readOnly = false;
    row.querySelector(".item-pn").readOnly = false;
    row.querySelector(".item-price").readOnly = false;

    // Set qty to 1 if empty
    const qtyInput = row.querySelector(".item-qty");
    if (!qtyInput.value || qtyInput.value === "0") {
        qtyInput.value = 1;
    }

    calcRow(qtyInput);
}

function removeRow(id) {
    const row = document.getElementById(id);
    if (row) {
        row.remove();
        calcTotals();
    }
}

function calcRow(input) {
    const row = input.closest("tr");
    const qty = parseFloat(row.querySelector(".item-qty").value) || 0;
    const price = parseFloat(row.querySelector(".item-price").value) || 0;
    const amount = qty * price;
    row.querySelector(".item-amount").value = amount.toFixed(2);

    // Warn if qty exceeds stock for a product-linked row
    const productSelect = row.querySelector(".item-product");
    if (productSelect && productSelect.value) {
        const product = productsList.find((p) => p.id === productSelect.value);
        if (product && qty > product.stock) {
            row.querySelector(".item-stock").style.color = "#f87171";
        } else {
            row.querySelector(".item-stock").style.color = "#6b7280";
        }
    }

    calcTotals();
}

function calcTotals() {
    let subtotal = 0;
    document.querySelectorAll(".item-amount").forEach((el) => {
        subtotal += parseFloat(el.value) || 0;
    });

    const discount = parseFloat(document.getElementById("discount").value) || 0;
    const taxRate = parseFloat(document.getElementById("taxRate").value) || 0;
    const shipping = parseFloat(document.getElementById("shipping").value) || 0;

    const subtotalLessDiscount = subtotal - discount;
    const taxAmount = (subtotalLessDiscount * taxRate) / 100;
    const balanceDue = subtotalLessDiscount + taxAmount + shipping;

    document.getElementById("subtotal").value = subtotal.toFixed(2);
    document.getElementById("subtotalLessDiscount").value = subtotalLessDiscount.toFixed(2);
    document.getElementById("taxAmount").value = taxAmount.toFixed(2);
    document.getElementById("balanceDue").textContent = `₹${balanceDue.toFixed(2)}`;
}

document.getElementById("btnAddRow").addEventListener("click", addItemRow);
document.getElementById("discount").addEventListener("input", calcTotals);
document.getElementById("taxRate").addEventListener("input", calcTotals);
document.getElementById("shipping").addEventListener("input", calcTotals);

// ========== Get Form Data ==========
function getInvoiceData() {
    const senderId = document.getElementById("senderSelect").value;
    const customerId2 = document.getElementById("customerSelect").value;
    const from = sendersList.find((s) => s.id === senderId) || {};
    const to = customersList.find((c) => c.id === customerId2) || {};

    const items = [];
    document.querySelectorAll("#itemsBody tr").forEach((row) => {
        const productSelect = row.querySelector(".item-product");
        const productId = productSelect ? productSelect.value : "";
        const desc = row.querySelector(".item-desc").value.trim();
        const pn = row.querySelector(".item-pn").value.trim();
        const qty = parseFloat(row.querySelector(".item-qty").value) || 0;
        const price = parseFloat(row.querySelector(".item-price").value) || 0;
        const amount = parseFloat(row.querySelector(".item-amount").value) || 0;
        if (desc || qty > 0) {
            items.push({ description: desc, partNumber: pn, qty, unitPrice: price, amount, productId: productId || null });
        }
    });

    const subtotal = parseFloat(document.getElementById("subtotal").value) || 0;
    const discount = parseFloat(document.getElementById("discount").value) || 0;
    const taxRate = parseFloat(document.getElementById("taxRate").value) || 0;
    const taxAmount = parseFloat(document.getElementById("taxAmount").value) || 0;
    const shipping = parseFloat(document.getElementById("shipping").value) || 0;
    const balanceDueText = document.getElementById("balanceDue").textContent;
    const balanceDue = parseFloat(balanceDueText.replace(/[₹,]/g, "")) || 0;

    return {
        invoiceNumber: document.getElementById("invoiceNumber").value.trim(),
        date: document.getElementById("invoiceDate").value,
        dueDate: document.getElementById("dueDate").value,
        customerId: document.getElementById("customerId").value.trim(),
        from: { name: from.name, address: from.address, city: from.city, phone: from.phone, email: from.email },
        to: { name: to.name, company: to.company, address: to.address, city: to.city, phone: to.phone, email: to.email },
        items,
        subtotal,
        discount,
        taxRate,
        taxAmount,
        shipping,
        balanceDue,
        notes: document.getElementById("notes").value.trim(),
    };
}

// ========== Save Invoice ==========
document.getElementById("btnSave").addEventListener("click", async () => {
    const data = getInvoiceData();

    if (!data.from.name) return alert("Please select a sender (From).");
    if (!data.to.name) return alert("Please select a customer (Bill To).");
    if (data.items.length === 0) return alert("Please add at least one item.");

    // Check stock warnings
    for (const item of data.items) {
        if (item.productId) {
            const product = productsList.find((p) => p.id === item.productId);
            if (product && item.qty > product.stock) {
                const proceed = confirm(`Warning: "${product.name}" only has ${product.stock} in stock, but you're adding ${item.qty}. Continue anyway?`);
                if (!proceed) return;
            }
        }
    }

    try {
        const res = await fetch(`${API_BASE}/invoices`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${currentToken}`,
            },
            body: JSON.stringify(data),
        });

        const result = await res.json();
        if (!res.ok) throw new Error(result.error);

        alert("Invoice saved successfully! Stock has been updated.");
        window.location.href = `/preview-invoice.html?id=${result.id}`;
    } catch (err) {
        alert("Error saving invoice: " + err.message);
    }
});

// ========== Preview ==========
document.getElementById("btnPreview").addEventListener("click", () => {
    const data = getInvoiceData();

    if (!data.from.name) return alert("Please select a sender (From).");
    if (!data.to.name) return alert("Please select a customer (Bill To).");

    sessionStorage.setItem("previewInvoice", JSON.stringify(data));
    window.open("/preview-invoice.html?preview=true", "_blank");
});
