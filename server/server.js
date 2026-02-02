const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

// Import our modular logic
const { getRoomState, joinUser, removeUser, getUserRoom } = require("./rooms");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

app.use(express.static(path.join(__dirname, "../client")));

io.on("connection", (socket) => {
  // 1. User Joins (Auto-join "default" room for this assignment)
  const { user, roomState } = joinUser(socket.id, "default");
  socket.join(user.roomId);
  
  // Send current board state AND user info (for their cursor color)
  socket.emit("init-state", { 
    history: roomState.getState(), 
    userColor: user.color 
  });
  
  // Broadcast to others that a new user joined (optional, for UI list)
  socket.to(user.roomId).emit("user-joined", { id: socket.id, color: user.color });

  // 2. Handling Drawing
  socket.on("draw-line", (data) => {
    const roomId = getUserRoom(socket.id);
    if (!roomId) return;
    
    // Save to state
    getRoomState(roomId).addStroke(data);
    
    // Broadcast to others in the room
    socket.to(roomId).emit("draw-line", data);
  });

  // 3. Handling Cursor Movement (Real-time user indicators)
  socket.on("cursor-move", (data) => {
    const roomId = getUserRoom(socket.id);
    // Forward this user's position to everyone else
    socket.to(roomId).emit("cursor-update", { 
      id: socket.id, 
      x: data.x, 
      y: data.y,
      color: user.color 
    });
  });

  // 4. Handling Undo
  socket.on("undo", () => {
    const roomId = getUserRoom(socket.id);
    const newState = getRoomState(roomId).undo();
    if (newState) {
      io.to(roomId).emit("canvas-state-from-server", newState);
    }
  });

  // 5. Handling Redo
  socket.on("redo", () => {
    const roomId = getUserRoom(socket.id);
    const newState = getRoomState(roomId).redo();
    if (newState) {
      io.to(roomId).emit("canvas-state-from-server", newState);
    }
  });

  // 6. Handling Clear
  socket.on("clear", () => {
    const roomId = getUserRoom(socket.id);
    getRoomState(roomId).clear();
    io.to(roomId).emit("canvas-clear");
  });

  // 7. Disconnect
  socket.on("disconnect", () => {
    const leftUser = removeUser(socket.id);
    if (leftUser) {
      io.to(leftUser.roomId).emit("user-left", socket.id);
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));