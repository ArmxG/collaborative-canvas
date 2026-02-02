/**
 * websocket.js
 * Responsible for:
 * 1. Connecting to the Socket.io server
 * 2. Emitting events (draw, undo, clear)
 * 3. Listening for incoming events
 */

export class SocketManager {
    constructor() {
        // Assumes socket.io script is loaded in HTML
        this.socket = io(); 
        
        // Event hooks
        this.onDrawReceived = null;
        this.onClearReceived = null;
        this.onStateReceived = null; // For History/Undo/Redo
        this.onCursorUpdate = null;  // For other users' cursors
    }

    init() {
        // Listen for incoming drawing data
        this.socket.on("draw-line", (data) => {
            if (this.onDrawReceived) this.onDrawReceived(data);
        });

        // Listen for full state sync (Undo/Redo/Init)
        this.socket.on("init-state", (stateWrapper) => {
             // Expects { history: [], userColor: "..." }
            if (this.onStateReceived) this.onStateReceived(stateWrapper.history);
        });

        this.socket.on("canvas-state-from-server", (history) => {
            if (this.onStateReceived) this.onStateReceived(history);
        });

        this.socket.on("canvas-clear", () => {
            if (this.onClearReceived) this.onClearReceived();
        });

        // Listen for other users' cursors
        this.socket.on("cursor-update", (data) => {
            if (this.onCursorUpdate) this.onCursorUpdate(data);
        });
    }

    // --- Outgoing Actions ---

    emitDrawing(data) {
        this.socket.emit("draw-line", data);
    }

    emitCursorMove(x, y) {
        // Optimization: In a real app, you might throttle this to 100ms
        this.socket.emit("cursor-move", { x, y });
    }

    emitUndo() { this.socket.emit("undo"); }
    emitRedo() { this.socket.emit("redo"); }
    emitClear() { this.socket.emit("clear"); }
}