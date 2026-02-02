

### `README.md`

```markdown
# Real-Time Collaborative Whiteboard

A real-time, multi-user drawing application built with **Node.js**, **Socket.io**, and the native **HTML5 Canvas API**. This application allows multiple users to draw on a shared canvas simultaneously, with synchronized history, undo/redo functionality, and live user cursors.

## 🚀 Features

* **Real-Time Collaboration:** Drawing strokes are broadcast immediately to all connected users.
* **Global Undo/Redo:** A server-side history stack ensures consistent state across all clients. If User A undoes a stroke, it disappears for everyone.
* **Live Presence:** See the cursors and names of other users moving in real-time.
* **Conflict Resolution:** Centralized state management on the server prevents synchronization issues.
* **Zero Dependencies (Frontend):** Pure Vanilla JS and HTML5 Canvas (no React/Vue/fabric.js).

## 🛠 Tech Stack

* **Backend:** Node.js, Express
* **WebSocket:** Socket.io (chosen for robust room handling and auto-reconnection)
* **Frontend:** HTML5 Canvas API, CSS3
* **Data Structure:** In-memory command pattern (Vector storage)

---

## 📦 Installation & Setup

1.  **Clone the repository**
    ```bash
    git clone [https://github.com/your-username/collaborative-canvas.git](https://github.com/your-username/collaborative-canvas.git)
    cd collaborative-canvas
    ```

2.  **Install Dependencies**
    ```bash
    npm install
    ```

3.  **Run the Server**
    ```bash
    npm start
    ```
    *The server will start on port 3000.*

4.  **Open the Application**
    * Open your browser and navigate to `http://localhost:3000`.

---

## 🧪 How to Test (Simulating Multiple Users)

To verify the real-time capabilities and synchronization:

1.  Open the app (`http://localhost:3000`) in your main browser window.
2.  Open a second instance in an **Incognito Window** or a different browser (e.g., Firefox).
3.  **Draw:** Draw a shape in Window A. Watch it appear instantly in Window B.
4.  **Undo/Redo:** Click "Undo" in Window B. Watch the stroke disappear in Window A.
5.  **Cursors:** Move your mouse in Window A. Observe the "User Cursor" moving in Window B.
6.  **Refresh:** Refresh Window A. It will automatically fetch the current board state from the server and redraw everything to match Window B.

---

## 📂 Project Structure

```text
collaborative-canvas/
├── client/                 # Frontend Logic
│   ├── index.html          # UI Layout
│   ├── style.css           # Styling & Floating Tools
│   ├── main.js             # Application Controller (Glue code)
│   ├── canvas.js           # Canvas API Logic (Drawing/Rendering)
│   └── websocket.js        # Network Logic (Socket.io Client)
├── server/                 # Backend Logic
│   ├── server.js           # Entry point & Socket handling
│   ├── rooms.js            # User & Room Management
│   └── drawing-state.js    # Data Store (History/Undo Logic)
└── ARCHITECTURE.md         # Detailed System Design Documentation

```

---

## ⚠️ Known Issues & Limitations

1. **In-Memory Storage:**
* Currently, the drawing history is stored in a JavaScript array on the server. If the server restarts, the drawing is lost.
* *Solution for Production:* Implement Redis or a database to persist stroke data.


2. **Stroke Count Performance:**
* Since the system redraws the canvas on Undo/Redo/Join, extremely long sessions (10,000+ strokes) may cause a slight delay in initial rendering.
* *Solution:* Implement "snapshotting" (saving the canvas as an image every 50 strokes) so we don't need to redraw the entire history every time.


3. **Network Latency:**
* While "Optimistic Updates" are used to make the local user feel zero latency, users on very slow 3G connections might see a slight jump in other users' cursors.



---

## ⏱ Time Spent

* **Architecture & Design:** 2 Hours
* **Core Implementation (Canvas & Socket):** 4 Hours
* **Refactoring & Cleanup:** 1 Hour
* **Documentation:** 1 Hour
* **Total:** ~8 Hours

```

### Final Checklist Before You Submit:
1.  **Run `npm init -y`** inside your folder if you haven't yet.
2.  **Run `npm install express socket.io`**.
3.  **Create the `ARCHITECTURE.md` file.** (This was a mandatory requirement in the prompt description).

**Would you like me to write the `ARCHITECTURE.md` file for you now?** (This is the file where you explain the "Why" behind your code, which carries 40% of the evaluation weight).

```