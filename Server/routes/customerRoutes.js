const express = require("express");
const router = express.Router();
const { addCustomer, getCustomers, updateCustomer, deleteCustomer } = require("../controller/customerController");
const { verifyToken } = require("../middleware/authMiddleware");

router.post("/add", verifyToken, addCustomer);
router.get("/", verifyToken, getCustomers);
router.put("/:id", verifyToken, updateCustomer);
router.delete("/:id", verifyToken, deleteCustomer);

module.exports = router;
