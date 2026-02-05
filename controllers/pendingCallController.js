const PendingCall = require("../models/PendingCall");

// @desc    Store a pending call (when recipient is offline)
// @route   POST /api/calls/pending
// @access  Private
exports.storePendingCall = async (req, res) => {
  try {
    const { userId, callerId, callerName } = req.body;

    if (!userId || !callerId || !callerName) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields: userId, callerId, callerName",
      });
    }

    // Delete old pending calls for this user first
    await PendingCall.deleteMany({ userId });

    // Create new pending call
    const pendingCall = new PendingCall({
      userId,
      callerId,
      callerName,
      timestamp: new Date(),
      expiresAt: new Date(Date.now() + 60 * 60 * 1000), // Expires in 1 hour
    });

    await pendingCall.save();

    console.log(`✓ Pending call stored for user ${userId} from ${callerId}`);

    res.status(201).json({
      success: true,
      message: "Pending call stored",
      data: pendingCall,
    });
  } catch (error) {
    console.error("Error storing pending call:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get pending call for a user (first/oldest)
// @route   GET /api/calls/pending/:userId
// @access  Private
exports.getPendingCall = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "userId is required",
      });
    }

    // Get oldest pending call
    const pendingCall = await PendingCall.findOne({
      userId,
      status: "pending",
    }).sort({ timestamp: 1 });

    if (!pendingCall) {
      return res.status(200).json({
        success: true,
        pendingCall: null,
      });
    }

    console.log(
      `✓ Pending call retrieved for ${userId}: ${pendingCall.callerName}`,
    );

    res.status(200).json({
      success: true,
      pendingCall: {
        from: pendingCall.callerId,
        callerName: pendingCall.callerName,
        timestamp: pendingCall.timestamp,
        _id: pendingCall._id,
      },
    });
  } catch (error) {
    console.error("Error getting pending call:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Clear pending call (answered or rejected)
// @route   DELETE /api/calls/pending/:userId/:callerId
// @access  Private
exports.clearPendingCall = async (req, res) => {
  try {
    const { userId, callerId } = req.params;

    if (!userId || !callerId) {
      return res.status(400).json({
        success: false,
        message: "userId and callerId are required",
      });
    }

    const result = await PendingCall.deleteOne({
      userId,
      callerId,
      status: "pending",
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Pending call not found",
      });
    }

    console.log(`✓ Pending call cleared for user ${userId} from ${callerId}`);

    res.status(200).json({
      success: true,
      message: "Pending call cleared",
    });
  } catch (error) {
    console.error("Error clearing pending call:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get all pending calls for a user (for history)
// @route   GET /api/calls/pending/list/:userId
// @access  Private
exports.getPendingCalls = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "userId is required",
      });
    }

    const pendingCalls = await PendingCall.find({
      userId,
      status: "pending",
    }).sort({ timestamp: -1 });

    console.log(
      `✓ Retrieved ${pendingCalls.length} pending calls for ${userId}`,
    );

    res.status(200).json({
      success: true,
      count: pendingCalls.length,
      data: pendingCalls,
    });
  } catch (error) {
    console.error("Error getting pending calls:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Mark pending call as answered
// @route   PATCH /api/calls/pending/:callId/answer
// @access  Private
exports.markAnswered = async (req, res) => {
  try {
    const { callId } = req.params;

    const call = await PendingCall.findByIdAndUpdate(
      callId,
      { status: "answered" },
      { new: true },
    );

    if (!call) {
      return res.status(404).json({
        success: false,
        message: "Call not found",
      });
    }

    console.log(`✓ Pending call marked as answered: ${callId}`);

    res.status(200).json({
      success: true,
      data: call,
    });
  } catch (error) {
    console.error("Error marking call as answered:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
