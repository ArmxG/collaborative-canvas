/**
 * rooms.js
 * Manages the users within rooms and holds the DrawingState for each room.
 */

const { DrawingState } = require('./drawing-state');

// Map to store state per room: <roomId, DrawingState>
const rooms = new Map();

// Map to store user metadata: <socketId, { roomId, color, username }>
const users = new Map();

// Helper: Generate a random bright color for user cursor
function getRandomColor() {
  const letters = '0123456789ABCDEF';
  let color = '#';
  for (let i = 0; i < 6; i++) {
    color += letters[Math.floor(Math.random() * 16)];
  }
  return color;
}

// Initialize a room if it doesn't exist
function getRoomState(roomId) {
  if (!rooms.has(roomId)) {
    rooms.set(roomId, new DrawingState());
  }
  return rooms.get(roomId);
}

// Handle a user joining
function joinUser(socketId, roomId = "default") {
  const userColor = getRandomColor();
  
  users.set(socketId, {
    roomId,
    color: userColor,
    id: socketId
  });

  // Return the room state so the server can send it to the user
  return {
    user: users.get(socketId),
    roomState: getRoomState(roomId)
  };
}

// Handle a user disconnecting
function removeUser(socketId) {
  const user = users.get(socketId);
  if (user) {
    users.delete(socketId);
  }
  return user; // Return user info so we can notify others they left
}

// Get a user's room ID
function getUserRoom(socketId) {
  const user = users.get(socketId);
  return user ? user.roomId : null;
}

module.exports = {
  getRoomState,
  joinUser,
  removeUser,
  getUserRoom
};