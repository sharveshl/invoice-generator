const { db, admin } = require("../config/firebase");

// POST /api/customers/add
const addCustomer = async (req, res) => {
    try {
        const { name, company, address, city, phone, email } = req.body;

        if (!name) {
            return res.status(400).json({ error: "Customer name is required." });
        }

        const docRef = await db.collection("customers").add({
            name,
            company: company || "",
            address: address || "",
            city: city || "",
            phone: phone || "",
            email: email || "",
            userId: req.user.uid,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
        });

        res.status(201).json({
            message: "Customer added",
            id: docRef.id,
            customer: { id: docRef.id, name, company, address, city, phone, email },
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// GET /api/customers
const getCustomers = async (req, res) => {
    try {
        const snapshot = await db
            .collection("customers")
            .where("userId", "==", req.user.uid)
            .get();

        const customers = [];
        snapshot.forEach((doc) => {
            customers.push({ id: doc.id, ...doc.data() });
        });

        res.status(200).json(customers);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// PUT /api/customers/:id
const updateCustomer = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, company, address, city, phone, email } = req.body;

        const docRef = db.collection("customers").doc(id);
        const doc = await docRef.get();

        if (!doc.exists) {
            return res.status(404).json({ error: "Customer not found." });
        }

        if (doc.data().userId !== req.user.uid) {
            return res.status(403).json({ error: "Access denied." });
        }

        if (!name) {
            return res.status(400).json({ error: "Customer name is required." });
        }

        await docRef.update({
            name,
            company: company || "",
            address: address || "",
            city: city || "",
            phone: phone || "",
            email: email || "",
            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        });

        res.status(200).json({
            message: "Customer updated",
            customer: { id, name, company, address, city, phone, email },
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// DELETE /api/customers/:id
const deleteCustomer = async (req, res) => {
    try {
        const { id } = req.params;
        const docRef = db.collection("customers").doc(id);
        const doc = await docRef.get();

        if (!doc.exists) {
            return res.status(404).json({ error: "Customer not found." });
        }

        if (doc.data().userId !== req.user.uid) {
            return res.status(403).json({ error: "Access denied." });
        }

        await docRef.delete();

        res.status(200).json({ message: "Customer deleted" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = { addCustomer, getCustomers, updateCustomer, deleteCustomer };
