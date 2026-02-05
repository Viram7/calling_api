const Call = require("../models/Call");

// @desc    Get call history
// @route   GET /api/calls/history
// @access  Private
exports.getCallHistory = async (req, res) => {
  try {
    const { userId } = req.query;
    const calls = await Call.find({
      $or: [{ caller: userId }, { receiver: userId }],
    })
      .populate("caller", "name email phone profilePic")
      .populate("receiver", "name email phone profilePic")
      .sort({ startTime: -1 });

    res.status(200).json({
      success: true,
      count: calls.length,
      data: calls,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get call details
// @route   GET /api/calls/:id
// @access  Private
exports.getCallDetails = async (req, res) => {
  try {
    const call = await Call.findById(req.params.id)
      .populate("caller", "name email phone profilePic")
      .populate("receiver", "name email phone profilePic");

    if (!call) {
      return res
        .status(404)
        .json({ success: false, message: "Call not found" });
    }

    res.status(200).json({
      success: true,
      data: call,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Log a call
// @route   POST /api/calls/log
// @access  Private
exports.logCall = async (req, res) => {
  try {
    const { caller, receiver, duration, callType, status } = req.body;

    const call = new Call({
      caller,
      receiver,
      duration,
      callType,
      status,
      endTime: new Date(),
    });

    await call.save();

    res.status(201).json({
      success: true,
      data: call,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete call log
// @route   DELETE /api/calls/:id
// @access  Private
exports.deleteCall = async (req, res) => {
  try {
    await Call.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Call log deleted",
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};



// @desc    Get pending/ongoing calls for a user
// @route   GET /api/calls/pending
// @access  Private
exports.getPendingCalls = async (req, res) => {
  try {
    const { userId } = req.query; // user making the request

    // Find calls where the user is the receiver and status is ongoing
    const pendingCalls = await Call.find({
      receiver: userId,
      status: "ongoing",
    })
      .populate("caller", "name email phone profilePic")
      .populate("receiver", "name email phone profilePic")
      .sort({ startTime: -1 });

    res.status(200).json({
      success: true,
      count: pendingCalls.length,
      data: pendingCalls,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
