const mongoose = require("mongoose");

const callSchema = new mongoose.Schema({
  caller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  receiver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  duration: {
    type: Number,
    default: 0, // in seconds
  },
  callType: {
    type: String,
    enum: ["audio", "video"],
    default: "audio",
  },
  status: {
    type: String,
    enum: ["completed", "missed", "rejected", "ongoing"],
    default: "completed",
  },
  startTime: {
    type: Date,
    default: Date.now,
  },
  endTime: {
    type: Date,
    default: null,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Calculate duration before saving
callSchema.pre("save", function (next) {
  if (this.endTime) {
    this.duration = Math.floor((this.endTime - this.startTime) / 1000);
  }
  next();
});

module.exports = mongoose.model("Call", callSchema);
