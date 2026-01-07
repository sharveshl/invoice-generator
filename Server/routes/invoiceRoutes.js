const express = require("express");
const router = express.Router();
const { createInvoice, getInvoices, getInvoiceById, deleteInvoice } = require("../controller/invoiceController");
const { verifyToken } = require("../middleware/authMiddleware");

router.post("/", verifyToken, createInvoice);
router.get("/", verifyToken, getInvoices);
router.get("/:id", verifyToken, getInvoiceById);
router.delete("/:id", verifyToken, deleteInvoice);

module.exports = router;
