const { db, admin } = require("../config/firebase");

// POST /api/products/add
const addProduct = async (req, res) => {
    try {
        const { name, productNo, rate, stock, image, description, unit } = req.body;

        if (!name) {
            return res.status(400).json({ error: "Product name is required." });
        }

        const docRef = await db.collection("products").add({
            name,
            productNo: productNo || "",
            rate: rate || 0,
            stock: stock || 0,
            image: image || "",
            description: description || "",
            unit: unit || "pcs",
            userId: req.user.uid,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
        });

        res.status(201).json({
            message: "Product added",
            id: docRef.id,
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// GET /api/products
const getProducts = async (req, res) => {
    try {
        const snapshot = await db
            .collection("products")
            .where("userId", "==", req.user.uid)
            .get();

        const products = [];
        snapshot.forEach((doc) => {
            products.push({ id: doc.id, ...doc.data() });
        });

        res.status(200).json(products);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// GET /api/products/:id
const getProductById = async (req, res) => {
    try {
        const doc = await db.collection("products").doc(req.params.id).get();

        if (!doc.exists) {
            return res.status(404).json({ error: "Product not found." });
        }
        if (doc.data().userId !== req.user.uid) {
            return res.status(403).json({ error: "Access denied." });
        }

        res.status(200).json({ id: doc.id, ...doc.data() });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// PUT /api/products/:id
const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, productNo, rate, stock, image, description, unit } = req.body;

        const docRef = db.collection("products").doc(id);
        const doc = await docRef.get();

        if (!doc.exists) {
            return res.status(404).json({ error: "Product not found." });
        }
        if (doc.data().userId !== req.user.uid) {
            return res.status(403).json({ error: "Access denied." });
        }
        if (!name) {
            return res.status(400).json({ error: "Product name is required." });
        }

        await docRef.update({
            name,
            productNo: productNo || "",
            rate: rate || 0,
            stock: stock || 0,
            image: image || "",
            description: description || "",
            unit: unit || "pcs",
            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        });

        res.status(200).json({ message: "Product updated" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// PATCH /api/products/:id/stock  — quick stock update
const updateStock = async (req, res) => {
    try {
        const { id } = req.params;
        const { stock } = req.body;

        if (stock === undefined || stock === null) {
            return res.status(400).json({ error: "Stock value is required." });
        }

        const docRef = db.collection("products").doc(id);
        const doc = await docRef.get();

        if (!doc.exists) {
            return res.status(404).json({ error: "Product not found." });
        }
        if (doc.data().userId !== req.user.uid) {
            return res.status(403).json({ error: "Access denied." });
        }

        await docRef.update({
            stock: Number(stock),
            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        });

        res.status(200).json({ message: "Stock updated", stock: Number(stock) });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// DELETE /api/products/:id
const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const docRef = db.collection("products").doc(id);
        const doc = await docRef.get();

        if (!doc.exists) {
            return res.status(404).json({ error: "Product not found." });
        }
        if (doc.data().userId !== req.user.uid) {
            return res.status(403).json({ error: "Access denied." });
        }

        await docRef.delete();
        res.status(200).json({ message: "Product deleted" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = { addProduct, getProducts, getProductById, updateProduct, updateStock, deleteProduct };
