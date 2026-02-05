const { db, admin } = require("../config/firebase");

// POST /api/senders/add
const addSender = async (req, res) => {
    try {
        const { name, address, city, phone, email } = req.body;

        if (!name) {
            return res.status(400).json({ error: "Company/sender name is required." });
        }

        const docRef = await db.collection("senders").add({
            name,
            address: address || "",
            city: city || "",
            phone: phone || "",
            email: email || "",
            userId: req.user.uid,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
        });

        res.status(201).json({
            message: "Sender added",
            id: docRef.id,
            sender: { id: docRef.id, name, address, city, phone, email },
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// GET /api/senders
const getSenders = async (req, res) => {
    try {
        const snapshot = await db
            .collection("senders")
            .where("userId", "==", req.user.uid)
            .get();

        const senders = [];
        snapshot.forEach((doc) => {
            senders.push({ id: doc.id, ...doc.data() });
        });

        res.status(200).json(senders);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// PUT /api/senders/:id
const updateSender = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, address, city, phone, email } = req.body;

        const docRef = db.collection("senders").doc(id);
        const doc = await docRef.get();

        if (!doc.exists) {
            return res.status(404).json({ error: "Sender not found." });
        }
        if (doc.data().userId !== req.user.uid) {
            return res.status(403).json({ error: "Access denied." });
        }
        if (!name) {
            return res.status(400).json({ error: "Company/sender name is required." });
        }

        await docRef.update({
            name,
            address: address || "",
            city: city || "",
            phone: phone || "",
            email: email || "",
            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        });

        res.status(200).json({
            message: "Sender updated",
            sender: { id, name, address, city, phone, email },
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// DELETE /api/senders/:id
const deleteSender = async (req, res) => {
    try {
        const { id } = req.params;
        const docRef = db.collection("senders").doc(id);
        const doc = await docRef.get();

        if (!doc.exists) {
            return res.status(404).json({ error: "Sender not found." });
        }
        if (doc.data().userId !== req.user.uid) {
            return res.status(403).json({ error: "Access denied." });
        }

        await docRef.delete();
        res.status(200).json({ message: "Sender deleted" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = { addSender, getSenders, updateSender, deleteSender };
