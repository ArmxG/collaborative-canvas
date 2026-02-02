/**
 * main.js
 * The glue that connects the UI, Canvas, and WebSocket.
 */

import { CanvasManager } from './canvas.js';
import { SocketManager } from './websocket.js';

// Initialize Modules
const canvasManager = new CanvasManager();
const socketManager = new SocketManager();

// --- 1. Wiring: Canvas -> Socket (Sending Data) ---
canvasManager.onDrawStroke = (strokeData) => {
    socketManager.emitDrawing(strokeData);
};

// Send cursor position updates
document.addEventListener("mousemove", (e) => {
    socketManager.emitCursorMove(e.clientX, e.clientY);
});


// --- 2. Wiring: Socket -> Canvas (Receiving Data) ---
socketManager.onDrawReceived = (strokeData) => {
    canvasManager.drawSegment(
        strokeData.prevPoint, 
        strokeData.currentPoint, 
        strokeData.color, 
        strokeData.width
    );
};

socketManager.onClearReceived = () => {
    canvasManager.clear();
};

socketManager.onStateReceived = (historyArray) => {
    // This handles Initial Load, Undo, and Redo
    canvasManager.clear();
    // Replay the history
    historyArray.forEach(stroke => {
        canvasManager.drawSegment(
            stroke.prevPoint, 
            stroke.currentPoint, 
            stroke.color, 
            stroke.width
        );
    });
};

// --- 3. UI Interactions ---
document.getElementById("colorPicker").addEventListener("change", (e) => {
    canvasManager.setColor(e.target.value);
});

document.getElementById("lineWidth").addEventListener("input", (e) => {
    canvasManager.setLineWidth(e.target.value);
});

document.getElementById("undoBtn").addEventListener("click", () => {
    socketManager.emitUndo();
});

document.getElementById("redoBtn").addEventListener("click", () => {
    socketManager.emitRedo();
});

document.getElementById("clearBtn").addEventListener("click", () => {
    socketManager.emitClear();
});


// --- 4. User Cursor Management (Bonus Feature) ---
const cursors = new Map(); // Store cursor DOM elements: id -> HTMLElement

socketManager.onCursorUpdate = ({ id, x, y, color }) => {
    // If we haven't seen this user before, create a cursor element
    if (!cursors.has(id)) {
        const cursorEl = document.createElement("div");
        cursorEl.className = "user-cursor";
        cursorEl.innerHTML = `
            <svg class="cursor-icon" viewBox="0 0 24 24" fill="${color}">
                <path d="M5.5 3.2L18.8 16.5L11.5 16.5L14.8 23.2L11.5 24.8L8.2 18.2L3.2 23.2L3.2 3.2L5.5 3.2Z"/>
            </svg>
            <span class="cursor-name" style="background-color: ${color}">User ${id.substr(0, 4)}</span>
        `;
        document.body.appendChild(cursorEl);
        cursors.set(id, cursorEl);
    }

    // Update position
    const cursor = cursors.get(id);
    cursor.style.transform = `translate(${x}px, ${y}px)`;
};

// Handle users leaving (Optional cleanup)
// You would need to add a 'user-left' event listener here similar to cursor-update

// --- START ---
canvasManager.init();
socketManager.init();