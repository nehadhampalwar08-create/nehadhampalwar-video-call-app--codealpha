const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");

const app = express();
app.use(cors());

const server = http.createServer(app);

// Socket.IO setup
const io = new Server(server, {
  cors: {
    origin: "*"
  }
});

// When user connects
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // Join room
  socket.on("join-room", (roomId) => {
    socket.join(roomId);
    socket.roomId = roomId;

    console.log(`User ${socket.id} joined room ${roomId}`);

    // Notify others
    socket.to(roomId).emit("user-connected", socket.id);
  });

  // =========================
  // 🎥 WebRTC SIGNALING
  // =========================

  // Send offer
  socket.on("offer", ({ offer, to }) => {
    io.to(to).emit("offer", {
      offer: offer,
      from: socket.id
    });
  });

  // Send answer
  socket.on("answer", ({ answer, to }) => {
    io.to(to).emit("answer", {
      answer: answer,
      from: socket.id
    });
  });

  // ICE candidates
  socket.on("ice-candidate", ({ candidate, to }) => {
    io.to(to).emit("ice-candidate", {
      candidate: candidate,
      from: socket.id
    });
  });

  // =========================
  // 💬 CHAT SYSTEM
  // =========================

  socket.on("send-message", ({ message, roomId }) => {
    socket.to(roomId).emit("receive-message", message);
  });

  // =========================
  // ❌ DISCONNECT
  // =========================

  socket.on("disconnect", () => {
    if (socket.roomId) {
      socket.to(socket.roomId).emit("user-disconnected", socket.id);
    }
    console.log("User disconnected:", socket.id);
  });
});

// Start server
server.listen(5000, () => {
  console.log("Server running on port 5000");
});