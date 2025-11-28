/**
 * Undo/Redo history manager
 */
export class HistoryManager {
  constructor(maxHistory = 20) {
    this.history = [];
    this.index = -1;
    this.maxHistory = maxHistory;
  }

  /**
   * Save current state to history
   * @param {Object} state
   */
  save(state) {
    // Remove any redo states
    this.history = this.history.slice(0, this.index + 1);

    // Save current state (deep clone)
    this.history.push(JSON.parse(JSON.stringify(state)));

    // Limit history size
    if (this.history.length > this.maxHistory) {
      this.history.shift();
    } else {
      this.index++;
    }
  }

  /**
   * Undo to previous state
   * @returns {Object|null}
   */
  undo() {
    if (this.index > 0) {
      this.index--;
      return JSON.parse(JSON.stringify(this.history[this.index]));
    }
    return null;
  }

  /**
   * Redo to next state
   * @returns {Object|null}
   */
  redo() {
    if (this.index < this.history.length - 1) {
      this.index++;
      return JSON.parse(JSON.stringify(this.history[this.index]));
    }
    return null;
  }

  /**
   * Check if undo is available
   * @returns {boolean}
   */
  canUndo() {
    return this.index > 0;
  }

  /**
   * Check if redo is available
   * @returns {boolean}
   */
  canRedo() {
    return this.index < this.history.length - 1;
  }

  /**
   * Clear history
   */
  clear() {
    this.history = [];
    this.index = -1;
  }
}
