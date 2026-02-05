const express = require("express");
const router = express.Router();
const { addSender, getSenders, updateSender, deleteSender } = require("../controller/senderController");
const { verifyToken } = require("../middleware/authMiddleware");

router.post("/add", verifyToken, addSender);
router.get("/", verifyToken, getSenders);
router.put("/:id", verifyToken, updateSender);
router.delete("/:id", verifyToken, deleteSender);

module.exports = router;
