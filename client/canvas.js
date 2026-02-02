/**
 * canvas.js
 * Responsible for:
 * 1. Handling the HTML Canvas API
 * 2. Capturing mouse/touch input
 * 3. Rendering strokes (local and remote)
 */

export class CanvasManager {
    constructor() {
        this.canvas = document.getElementById("canvas");
        this.ctx = this.canvas.getContext("2d");
        
        // State
        this.isDrawing = false;
        this.prevPoint = { x: 0, y: 0 };
        this.color = "#000000";
        this.lineWidth = 5;

        // Callbacks (External code will hook into these)
        this.onDrawStroke = null; // Function to call when user draws
    }

    init() {
        this.resize();
        window.addEventListener("resize", () => this.resize());
        this.attachEventListeners();
    }

    resize() {
        // Save content before resizing (optional optimization)
        // For this assignment, simple resize is fine
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    attachEventListeners() {
        // Mouse Down
        this.canvas.addEventListener("mousedown", (e) => {
            this.isDrawing = true;
            this.prevPoint = { x: e.clientX, y: e.clientY };
        });

        // Mouse Move
        this.canvas.addEventListener("mousemove", (e) => {
            if (!this.isDrawing) return;

            const currentPoint = { x: e.clientX, y: e.clientY };

            // 1. Draw locally immediately (Latency Compensation)
            this.drawSegment(this.prevPoint, currentPoint, this.color, this.lineWidth);

            // 2. Notify the app (to send to server)
            if (this.onDrawStroke) {
                this.onDrawStroke({
                    prevPoint: this.prevPoint,
                    currentPoint: currentPoint,
                    color: this.color,
                    width: this.lineWidth
                });
            }

            this.prevPoint = currentPoint;
        });

        // Mouse Up / Leave
        this.canvas.addEventListener("mouseup", () => this.isDrawing = false);
        this.canvas.addEventListener("mouseleave", () => this.isDrawing = false);
    }

    // The Core Drawing Function (Pure Canvas API)
    drawSegment(start, end, color, width) {
        this.ctx.beginPath();
        this.ctx.lineWidth = width;
        this.ctx.lineCap = "round";
        this.ctx.lineJoin = "round";
        this.ctx.strokeStyle = color;
        this.ctx.moveTo(start.x, start.y);
        this.ctx.lineTo(end.x, end.y);
        this.ctx.stroke();
    }

    // Clear the board
    clear() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    // Setters for tool options
    setColor(color) { this.color = color; }
    setLineWidth(width) { this.lineWidth = width; }
}