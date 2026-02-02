
This document is arguably **more important than the code itself**. It tells the interviewer that you designed the system intentionally rather than just hacking it together. I have included text-based diagrams that render effectively in Markdown readers (like GitHub).

---

### `ARCHITECTURE.md`

```markdown
# System Architecture

## 1. High-Level Design Strategy

The Collaborative Canvas is built on a **Client-Server Architecture** using the **Command Pattern**. 

Instead of treating the canvas as a grid of pixels (raster), we treat it as a collection of vector commands (start point, end point, color, width). This decision enables:
* **Lossless Scaling:** The canvas can be resized without pixelation.
* **Global Undo/Redo:** We can manipulate the history stack.
* **State Synchronization:** New users receive the "recipe" to recreate the drawing, ensuring they see exactly what existing users see.

### Data Flow Diagram



```mermaid
sequenceDiagram
    participant UserA as User A (Client)
    participant Server as Node.js Server
    participant UserB as User B (Client)

    Note over UserA: User A draws a line
    UserA->>UserA: 1. Render immediately (Optimistic UI)
    UserA->>Server: 2. Emit "draw-line" event (Vector Data)
    
    Note over Server: 3. Server pushes stroke to History Array
    Server->>UserB: 4. Broadcast "draw-line" event
    
    Note over UserB: 5. User B receives data
    UserB->>UserB: 6. Render stroke on Canvas

```

---

## 2. WebSocket Protocol

We use **Socket.io** for real-time communication. The protocol is event-based.

### Client → Server Events

| Event Name | Payload Structure | Description |
| --- | --- | --- |
| `draw-line` | `{ prevPoint: {x,y}, currentPoint: {x,y}, color: string, width: number }` | Sends a single line segment coordinates. |
| `undo` | `null` | Requests the server to remove the last action. |
| `redo` | `null` | Requests the server to restore the last undone action. |
| `clear` | `null` | Requests a full board wipe. |
| `cursor-move` | `{ x: number, y: number }` | Sends current mouse position (throttled). |

### Server → Client Events

| Event Name | Payload Structure | Description |
| --- | --- | --- |
| `init-state` | `{ history: Array, userColor: string }` | Sent only to the user who just joined. Contains full drawing history. |
| `draw-line` | `{ prevPoint, currentPoint, color, width }` | Broadcast to all *other* clients to render a new segment. |
| `canvas-state-from-server` | `[ ...Array of Strokes ]` | Sent after Undo/Redo. Forces clients to wipe and redraw history. |
| `cursor-update` | `{ id: string, x: number, y: number, color: string }` | Updates the position of a specific user's cursor element. |

---

## 3. Core Mechanics

### A. State Synchronization (The "Source of Truth")

The server maintains the **Single Source of Truth** in memory:

```javascript
let drawingHistory = []; // The stack of all accepted strokes
let redoStack = [];      // The stack of undone strokes

```

When a user joins, they do not ask other clients for the image. They ask the Server for the `drawingHistory` and replay it locally. This prevents "state drift" where different users see different things.

### B. Undo / Redo Strategy (History Replay)

Implementing Undo on a raster canvas is difficult because pixels merge. We solved this by using a **History Replay** strategy:

1. **Action:** User clicks "Undo".
2. **Server:** Removes the last item from `drawingHistory` and moves it to `redoStack`.
3. **Broadcast:** Server sends the *entire* updated `drawingHistory` to all clients.
4. **Client:**
* Clears the Canvas (`ctx.clearRect`).
* Iterates through the new history array.
* Redraws every line segment.



**Why this approach?**
While redrawing thousands of lines sounds expensive, the HTML5 Canvas API is extremely optimized. Modern browsers can redraw 10,000+ paths in under 16ms (60fps). This ensures 100% accuracy compared to "saving state images," which consumes high memory.

### C. Conflict Handling

Concurrency issues (e.g., two users clicking "Undo" at the exact same time) are handled implicitly by the **Node.js Event Loop**.

* Node.js is single-threaded.
* If User A and User B send events simultaneously, Node processes them strictly sequentially.
* The Server is the authority. If User A clears the board, the server clears the history. If User B draws immediately after, their stroke starts on a blank history.

---

## 4. Performance Decisions & Trade-offs

### Optimistic UI Updates

**Decision:** When a user draws, we draw on their screen *immediately*, without waiting for the server to confirm.
**Reasoning:** Network latency (even 50ms) feels "laggy" when drawing. Immediate rendering creates a "native app" feel.

### Volatile Memory Storage

**Decision:** Storing history in a JavaScript variable.
**Trade-off:** If the server crashes, the drawing is lost.
**Mitigation (Future):** In a production environment, we would use a Redis store or write the history array to a MongoDB document to ensure persistence.

### Cursor Throttling (Implicit)

**Decision:** Sending cursor updates on `mousemove`.
**Trade-off:** High bandwidth usage.
**Optimization:** In a production scaling scenario, we would throttle `cursor-move` events to 100ms or use UDP (WebRTC) for cursor data, as strictly accurate cursor positions are less critical than drawing data.

---

## 5. Scalability Considerations

To scale this from 10 users to 10,000:

1. **Redis Adapter:** Use Socket.io Redis Adapter to spread users across multiple Node.js processes/servers.
2. **Snapshotting:** If drawing history exceeds 5,000 strokes, the server should flatten the first 4,000 strokes into a single Base64 image. New users load the image + the recent 1,000 strokes. This reduces the "Replay" calculation time.

```

```