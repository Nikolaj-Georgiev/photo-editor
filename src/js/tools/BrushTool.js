/**
 * Brush drawing tool
 */
export class BrushTool {
  constructor() {
    this.strokes = [];
    this.isDrawing = false;
    this.currentStroke = null;
  }

  /**
   * Start a new stroke
   * @param {number} x
   * @param {number} y
   * @param {number} size
   * @param {string} color
   */
  startStroke(x, y, size, color) {
    this.isDrawing = true;
    this.currentStroke = {
      points: [{ x, y }],
      size,
      color,
    };
    this.strokes.push(this.currentStroke);
  }

  /**
   * Add point to current stroke
   * @param {number} x
   * @param {number} y
   */
  addPoint(x, y) {
    if (this.isDrawing && this.currentStroke) {
      this.currentStroke.points.push({ x, y });
    }
  }

  /**
   * End current stroke
   */
  endStroke() {
    this.isDrawing = false;
    this.currentStroke = null;
  }

  /**
   * Draw all strokes on canvas
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} scaleX
   * @param {number} scaleY
   */
  draw(ctx, scaleX = 1, scaleY = 1) {
    this.strokes.forEach((stroke) => {
      if (stroke.points.length < 2) return;

      ctx.beginPath();
      ctx.strokeStyle = stroke.color;
      ctx.lineWidth = stroke.size * Math.max(scaleX, scaleY);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      ctx.moveTo(stroke.points[0].x * scaleX, stroke.points[0].y * scaleY);
      for (let i = 1; i < stroke.points.length; i++) {
        ctx.lineTo(stroke.points[i].x * scaleX, stroke.points[i].y * scaleY);
      }
      ctx.stroke();
    });
  }

  /**
   * Clear all strokes
   */
  clear() {
    this.strokes = [];
    this.currentStroke = null;
    this.isDrawing = false;
  }

  /**
   * Get strokes data for serialization
   * @returns {Array}
   */
  getStrokes() {
    return this.strokes;
  }

  /**
   * Set strokes from data
   * @param {Array} strokes
   */
  setStrokes(strokes) {
    this.strokes = strokes || [];
  }
}
