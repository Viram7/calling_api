const express = require("express");
const http = require("http");
const socketIo = require("socket.io");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const User = require("./models/User");
const PendingCall = require("./models/PendingCall");

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

// Store active users
const activeUsers = new Map();

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose
  .connect(process.env.MONGODB_URI || "mongodb://localhost:27017/fb-call", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log("MongoDB connection error:", err));

// Socket.IO Events
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // User joins the app
  socket.on("user-online", async (userId) => {
    socket.join(userId);
    activeUsers.set(userId, {
      socketId: socket.id,
      status: "online",
    });

    // Broadcast user is online
    io.emit("user-status", { userId, status: "online" });
    console.log(`✅ User ${userId}   is online`);
  });

  // Initiate call
  socket.on("call-initiate", async (data) => {
    const { to, from, callerName, callType = "audio" } = data;
    console.log(`📞 Call initiated from ${from} to ${to} (${callType})`);

    // Get caller details from database
    try {
      const caller = await User.findById(from).select("name");
      const displayName = caller?.name || callerName || "Unknown Caller";

      // Check if recipient is online
      const recipient = activeUsers.get(to);

      if (recipient && recipient.status === "online") {
        // Recipient is online - send incoming call notification
        io.to(to).emit("incoming-call", {
          from,
          caller: socket.id,
          callerName: displayName,
          callType,
        });
        console.log(`✅ Incoming call notification sent to ${to}`);
      } else {
        // Recipient is offline - store as pending call
        console.log(`⏸️ Recipient ${to} is offline, storing as pending call`);

        const pendingCall = new PendingCall({
          userId: to,
          callerId: from,
          callerName: displayName,
          timestamp: new Date(),
          expiresAt: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
        });

        await pendingCall.save();
        console.log(`✓ Pending call stored for offline user ${to}`);

        // Notify caller that recipient is offline
        socket.emit("recipient-offline", {
          to,
          reason: "offline_pending",
          message:
            "Recipient is offline. Call will be available when they come online.",
        });
      }
    } catch (error) {
      console.error("Error during call initiation:", error);
      io.to(to).emit("incoming-call", {
        from,
        caller: socket.id,
        callerName: callerName || "Unknown Caller",
        callType,
      });
    }
  });

  // Answer call
  socket.on("call-answer", (data) => {
    const { to, from } = data;
    console.log(`✅ Call answered - ${from} is answering call from ${to}`);
    console.log(`📤 Sending call-answered to ${to}`);

    io.to(to).emit("call-answered", {
      answerer: socket.id,
      from,
      answererSocketId: socket.id,
      timestamp: new Date().toISOString(),
    });
    console.log(
      `✓ Call-answered signal sent to ${to} (socket.id: ${socket.id})`,
    );
  });

  // Send WebRTC signal (offers, answers, ICE candidates)
  socket.on("signal", (data) => {
    const { to, signal } = data;
    if (!to) {
      console.error("❌ Missing recipient in signal");
      return;
    }

    // Determine signal type
    let signalType = "unknown";
    if (signal.type === "offer") signalType = "SDP offer";
    else if (signal.type === "answer") signalType = "SDP answer";
    else if (signal.candidate) signalType = "ICE candidate";

    console.log(`📡 Relaying ${signalType} from ${socket.id} to ${to}`);
    io.to(to).emit("signal", { signal, from: socket.id });
  });

  // End call
  socket.on("end-call", (data) => {
    const { to, from } = data;
    console.log(`☎️ Call ended - ${from} ended call with ${to}`);

    // Notify the other user
    if (to) {
      io.to(to).emit("call-ended", {
        from,
        reason: "user_ended",
      });
      console.log(`✓ Call-ended signal sent to ${to}`);
    }

    // Also acknowledge to sender immediately
    socket.emit("call-ended", {
      to,
      reason: "user_ended",
    });
    console.log(`✓ Call-ended signal sent back to ${from}`);
  });

  // Reject/Cancel call
  socket.on("call-reject", (data) => {
    const { to, from } = data;
    console.log(`❌ Call rejected - ${from} rejected call from ${to}`);

    // Notify caller that call was rejected
    if (to) {
      io.to(to).emit("call-rejected", {
        from,
        reason: "user_rejected",
      });
    }
  });

  // User goes offline
  socket.on("disconnect", () => {
    // Find and remove user
    for (const [userId, user] of activeUsers.entries()) {
      if (user.socketId === socket.id) {
        activeUsers.delete(userId);
        io.emit("user-status", { userId, status: "offline" });
        console.log(`❌ User ${userId} went offline`);
        break;
      }
    }
    console.log("User disconnected:", socket.id);
  });
});

// Routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/users", require("./routes/users"));
app.use("/api/calls", require("./routes/calls"));

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "Server is running" });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
