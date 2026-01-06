const { db, admin } = require("../config/firebase");

// POST /api/invoices
const createInvoice = async (req, res) => {
    try {
        const {
            invoiceNumber,
            date,
            dueDate,
            customerId,
            from,
            to,
            items,
            subtotal,
            discount,
            taxRate,
            taxAmount,
            shipping,
            balanceDue,
            notes,
        } = req.body;

        if (!from || !to || !items || items.length === 0) {
            return res.status(400).json({ error: "From, To, and at least one item are required." });
        }

        const invoiceData = {
            invoiceNumber: invoiceNumber || "",
            date: date || new Date().toISOString().split("T")[0],
            dueDate: dueDate || "",
            customerId: customerId || "",
            from,
            to,
            items,
            subtotal: subtotal || 0,
            discount: discount || 0,
            taxRate: taxRate || 0,
            taxAmount: taxAmount || 0,
            shipping: shipping || 0,
            balanceDue: balanceDue || 0,
            notes: notes || "",
            userId: req.user.uid,
            status: "created",
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
        };

        const docRef = await db.collection("invoices").add(invoiceData);

        // Deduct stock for items linked to products
        for (const item of items) {
            if (item.productId && item.qty > 0) {
                const productRef = db.collection("products").doc(item.productId);
                const productDoc = await productRef.get();
                if (productDoc.exists && productDoc.data().userId === req.user.uid) {
                    const currentStock = productDoc.data().stock || 0;
                    const newStock = Math.max(0, currentStock - item.qty);
                    await productRef.update({
                        stock: newStock,
                        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
                    });
                }
            }
        }

        res.status(201).json({
            message: "Invoice created",
            id: docRef.id,
            invoice: { id: docRef.id, ...invoiceData },
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// GET /api/invoices
const getInvoices = async (req, res) => {
    try {
        const snapshot = await db
            .collection("invoices")
            .where("userId", "==", req.user.uid)
            .limit(50)
            .get();

        const invoices = [];
        snapshot.forEach((doc) => {
            invoices.push({ id: doc.id, ...doc.data() });
        });

        res.status(200).json(invoices);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// GET /api/invoices/:id
const getInvoiceById = async (req, res) => {
    try {
        const doc = await db.collection("invoices").doc(req.params.id).get();

        if (!doc.exists) {
            return res.status(404).json({ error: "Invoice not found." });
        }

        const invoice = doc.data();

        // Ensure user owns this invoice
        if (invoice.userId !== req.user.uid) {
            return res.status(403).json({ error: "Access denied." });
        }

        res.status(200).json({ id: doc.id, ...invoice });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// DELETE /api/invoices/:id
const deleteInvoice = async (req, res) => {
    try {
        const { id } = req.params;
        const docRef = db.collection("invoices").doc(id);
        const doc = await docRef.get();

        if (!doc.exists) {
            return res.status(404).json({ error: "Invoice not found." });
        }

        if (doc.data().userId !== req.user.uid) {
            return res.status(403).json({ error: "Access denied." });
        }

        await docRef.delete();

        res.status(200).json({ message: "Invoice deleted" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = { createInvoice, getInvoices, getInvoiceById, deleteInvoice };
