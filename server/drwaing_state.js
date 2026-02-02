/**
 * drawing-state.js
 * Encapsulates the logic for the canvas history (Undo/Redo/Storage).
 * This acts as our "In-Memory Database" for the drawing.
 */

class DrawingState {
  constructor() {
    this.history = [];   // Stores all committed strokes
    this.redoStack = []; // Stores undone strokes for potential redo
  }

  // Add a new stroke and clear redo stack (standard undo/redo behavior)
  addStroke(strokeData) {
    this.history.push(strokeData);
    this.redoStack = []; 
    return this.history;
  }

  // Remove the last action and return it (for the redo stack)
  undo() {
    if (this.history.length === 0) return null;
    
    const lastAction = this.history.pop();
    this.redoStack.push(lastAction);
    return this.history;
  }

  // Restore the last undone action
  redo() {
    if (this.redoStack.length === 0) return null;

    const actionToRestore = this.redoStack.pop();
    this.history.push(actionToRestore);
    return this.history;
  }

  // Clear everything
  clear() {
    this.history = [];
    this.redoStack = [];
    return [];
  }

  // Get current state (for new users joining)
  getState() {
    return this.history;
  }
}

module.exports = { DrawingState };