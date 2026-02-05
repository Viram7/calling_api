const express = require("express");
const router = express.Router();
const {
  getAllUsers,
  getUserProfile,
  updateUserProfile,
  getUserContacts,
  addContact,
  removeContact,
  blockUser,
} = require("../controllers/userController");
const { protect } = require("../middleware/auth");

router.get("/", protect, getAllUsers);
router.get("/:id", protect, getUserProfile);
router.put("/:id", protect, updateUserProfile);
router.get("/:id/contacts", protect, getUserContacts);
router.post("/:id/contacts", protect, addContact);
router.delete("/:id/contacts/:contactId", protect, removeContact);
router.post("/:id/block", protect, blockUser);

module.exports = router;
