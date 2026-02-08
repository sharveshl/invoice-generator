const express = require("express");
const router = express.Router();
const { addProduct, getProducts, getProductById, updateProduct, updateStock, deleteProduct } = require("../controller/productController");
const { verifyToken } = require("../middleware/authMiddleware");

router.post("/add", verifyToken, addProduct);
router.get("/", verifyToken, getProducts);
router.get("/:id", verifyToken, getProductById);
router.put("/:id", verifyToken, updateProduct);
router.patch("/:id/stock", verifyToken, updateStock);
router.delete("/:id", verifyToken, deleteProduct);

module.exports = router;
