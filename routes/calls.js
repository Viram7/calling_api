const express = require("express");
const router = express.Router();
const {
  getCallHistory,
  getCallDetails,
  logCall,
  deleteCall,
} = require("../controllers/callController");
const {
  storePendingCall,
  getPendingCall,
  clearPendingCall,
  getPendingCalls,
  markAnswered,
} = require("../controllers/pendingCallController");
const { protect } = require("../middleware/auth");

// Call history routes
router.get("/history", protect, getCallHistory);
router.get("/:id", protect, getCallDetails);
router.post("/log", protect, logCall);
router.delete("/:id", protect, deleteCall);

// Pending call routes
router.post("/pending", storePendingCall); // Store pending call (no auth needed for offline)
router.get("/pending/:userId", getPendingCall); // Get pending call for user
router.delete("/pending/:userId/:callerId", clearPendingCall); // Clear pending call
router.get("/pending/list/:userId", getPendingCalls); // Get all pending calls (optional)
router.patch("/pending/:callId/answer", markAnswered); // Mark as answered

module.exports = router;
