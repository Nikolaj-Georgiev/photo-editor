/**
 * Text overlay tool
 */
export class TextTool {
  constructor() {
    this.elements = [];
    this.selectedIndex = -1;
    this.isDragging = false;
    this.dragOffset = { x: 0, y: 0 };
    this.fontFamily = 'Inter, sans-serif';
  }

  /**
   * Add a new text element
   * @param {string} text
   * @param {number} x
   * @param {number} y
   * @param {number} fontSize
   * @param {string} color
   * @returns {number} Index of the new element
   */
  addElement(text, x, y, fontSize, color) {
    this.elements.push({
      text,
      x,
      y,
      fontSize,
      color,
    });
    return this.elements.length - 1;
  }

  /**
   * Get text metrics for an element
   * @param {CanvasRenderingContext2D} ctx
   * @param {Object} element
   * @returns {{width: number, height: number}}
   */
  getMetrics(ctx, element) {
    ctx.font = `${element.fontSize}px ${this.fontFamily}`;
    const metrics = ctx.measureText(element.text);
    return {
      width: metrics.width,
      height: element.fontSize,
    };
  }

  /**
   * Find text element at position
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} x
   * @param {number} y
   * @returns {number} Index or -1
   */
  findAtPosition(ctx, x, y) {
    for (let i = this.elements.length - 1; i >= 0; i--) {
      const el = this.elements[i];
      const metrics = this.getMetrics(ctx, el);

      if (
        x >= el.x &&
        x <= el.x + metrics.width &&
        y >= el.y - metrics.height &&
        y <= el.y
      ) {
        return i;
      }
    }
    return -1;
  }

  /**
   * Start dragging an element
   * @param {number} index
   * @param {number} mouseX
   * @param {number} mouseY
   */
  startDrag(index, mouseX, mouseY) {
    if (index >= 0 && index < this.elements.length) {
      this.selectedIndex = index;
      this.isDragging = true;
      const el = this.elements[index];
      this.dragOffset = {
        x: mouseX - el.x,
        y: mouseY - el.y,
      };
    }
  }

  /**
   * Update dragged element position
   * @param {number} mouseX
   * @param {number} mouseY
   */
  drag(mouseX, mouseY) {
    if (this.isDragging && this.selectedIndex >= 0) {
      this.elements[this.selectedIndex].x = mouseX - this.dragOffset.x;
      this.elements[this.selectedIndex].y = mouseY - this.dragOffset.y;
    }
  }

  /**
   * End dragging
   */
  endDrag() {
    this.isDragging = false;
  }

  /**
   * Select an element
   * @param {number} index
   */
  select(index) {
    this.selectedIndex = index;
  }

  /**
   * Deselect current element
   */
  deselect() {
    this.selectedIndex = -1;
  }

  /**
   * Draw all text elements on canvas
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} scaleX
   * @param {number} scaleY
   * @param {boolean} showSelection
   */
  draw(ctx, scaleX = 1, scaleY = 1, showSelection = true) {
    this.elements.forEach((el, index) => {
      const scaledFontSize = el.fontSize * Math.max(scaleX, scaleY);
      ctx.font = `${scaledFontSize}px ${this.fontFamily}`;
      ctx.fillStyle = el.color;
      ctx.fillText(el.text, el.x * scaleX, el.y * scaleY);

      // Draw selection box
      if (showSelection && index === this.selectedIndex) {
        const metrics = this.getMetrics(ctx, el);
        ctx.strokeStyle = '#6366f1';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.strokeRect(
          el.x * scaleX - 4,
          (el.y - metrics.height) * scaleY - 4,
          metrics.width * scaleX + 8,
          metrics.height * scaleY + 8
        );
        ctx.setLineDash([]);
      }
    });
  }

  /**
   * Clear all elements
   */
  clear() {
    this.elements = [];
    this.selectedIndex = -1;
    this.isDragging = false;
  }

  /**
   * Get elements data for serialization
   * @returns {Array}
   */
  getElements() {
    return this.elements;
  }

  /**
   * Set elements from data
   * @param {Array} elements
   */
  setElements(elements) {
    this.elements = elements || [];
  }
}
