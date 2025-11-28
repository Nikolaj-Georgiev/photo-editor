/**
 * PhotoEditor - Main application class
 */
import { ImageProcessor } from './core/ImageProcessor.js';
import { HistoryManager } from './core/HistoryManager.js';
import { BrushTool } from './tools/BrushTool.js';
import { TextTool } from './tools/TextTool.js';
import { UIManager } from './ui/UIManager.js';
import { getCanvasCoords } from './utils/canvas.js';

export class PhotoEditor {
  constructor() {
    this.processor = new ImageProcessor();
    this.history = new HistoryManager(20);
    this.brushTool = new BrushTool();
    this.textTool = new TextTool();
    this.ui = new UIManager();

    this.currentTool = null;
    this.aspectRatio = 1;

    this.init();
  }

  /**
   * Initialize the application
   */
  init() {
    this.ui.init();
    this.ui.setCallbacks(this.getCallbacks());
    this.ui.bindEvents();

    // Initialize Lucide icons
    if (typeof lucide !== 'undefined') {
      lucide.createIcons();
    }
  }

  /**
   * Get callback functions for UI
   * @returns {Object}
   */
  getCallbacks() {
    return {
      onImageLoad: (file) => this.loadImage(file),
      onAdjustmentChange: (name, value) =>
        this.handleAdjustmentChange(name, value),
      onAdjustmentComplete: () => this.saveState(),
      onRotate: (angle) => this.handleRotate(angle),
      onFlip: (direction) => this.handleFlip(direction),
      onUndo: () => this.undo(),
      onRedo: () => this.redo(),
      onReset: () => this.reset(),
      onDownload: () => this.download(),
      onToolSelect: (tool) => this.setTool(tool),
      onAddText: () => this.addText(),
      onFilterChange: (filter) => this.handleFilterChange(filter),
      onResizeWidthChange: (width) => this.handleResizeWidthChange(width),
      onResizeHeightChange: (height) => this.handleResizeHeightChange(height),
      onApplyResize: () => this.applyResize(),
      onCanvasMouseDown: (e) => this.handleMouseDown(e),
      onCanvasMouseMove: (e) => this.handleMouseMove(e),
      onCanvasMouseUp: (e) => this.handleMouseUp(e),
    };
  }

  /**
   * Load an image file
   * @param {File} file
   */
  loadImage(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        this.processor.setImage(img);
        this.processor.resetSettings();
        this.brushTool.clear();
        this.textTool.clear();
        this.history.clear();

        this.aspectRatio = img.width / img.height;
        this.setupCanvas();
        this.render();
        this.saveState();

        this.ui.showCanvas();
        this.ui.updateResizeInputs(img.width, img.height);
        this.ui.updateAdjustments(this.processor.getSettings());
        this.ui.setActiveFilter('none');
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  /**
   * Setup canvas dimensions
   */
  setupCanvas() {
    const canvas = this.ui.getCanvas();
    const image = this.processor.getImage();
    if (!image) return;

    const maxWidth = window.innerWidth - 600;
    const maxHeight = window.innerHeight - 200;

    let width = image.width;
    let height = image.height;

    if (this.processor.isRotated()) {
      [width, height] = [height, width];
    }

    if (width > maxWidth) {
      height = (height * maxWidth) / width;
      width = maxWidth;
    }
    if (height > maxHeight) {
      width = (width * maxHeight) / height;
      height = maxHeight;
    }

    canvas.width = width;
    canvas.height = height;
  }

  /**
   * Render the canvas
   */
  render() {
    const canvas = this.ui.getCanvas();
    const ctx = canvas.getContext('2d');

    this.processor.process(canvas, ctx);
    this.brushTool.draw(ctx);
    this.textTool.draw(ctx, 1, 1, this.currentTool === 'select');
  }

  /**
   * Handle adjustment slider change
   * @param {string} name
   * @param {number} value
   */
  handleAdjustmentChange(name, value) {
    this.processor.updateSettings({ [name]: value });
    this.render();
  }

  /**
   * Handle rotation
   * @param {number} angle
   */
  handleRotate(angle) {
    const settings = this.processor.getSettings();
    this.processor.updateSettings({
      rotation: (settings.rotation + angle) % 360,
    });
    this.setupCanvas();
    this.render();
    this.saveState();
  }

  /**
   * Handle flip
   * @param {string} direction
   */
  handleFlip(direction) {
    const settings = this.processor.getSettings();
    if (direction === 'h') {
      this.processor.updateSettings({ flipH: !settings.flipH });
    } else {
      this.processor.updateSettings({ flipV: !settings.flipV });
    }
    this.render();
    this.saveState();
  }

  /**
   * Handle filter change
   * @param {string} filter
   */
  handleFilterChange(filter) {
    this.processor.updateSettings({ filter });
    this.render();
    this.saveState();
  }

  /**
   * Set current tool
   * @param {string} tool
   */
  setTool(tool) {
    this.currentTool = this.currentTool === tool ? null : tool;
    this.ui.setActiveTool(this.currentTool);

    if (this.currentTool !== 'select') {
      this.textTool.deselect();
      this.render();
    }
  }

  /**
   * Add text element
   */
  addText() {
    if (!this.processor.getImage()) return;

    const settings = this.ui.getTextSettings();
    if (!settings.text) return;

    const canvas = this.ui.getCanvas();
    this.textTool.addElement(
      settings.text,
      canvas.width / 2,
      canvas.height / 2,
      settings.fontSize,
      settings.color
    );

    this.ui.clearTextInput();
    this.setTool('select');
    this.textTool.select(this.textTool.elements.length - 1);
    this.render();
    this.saveState();
  }

  /**
   * Handle mouse down on canvas
   * @param {MouseEvent} e
   */
  handleMouseDown(e) {
    if (!this.processor.getImage()) return;

    const canvas = this.ui.getCanvas();
    const coords = getCanvasCoords(canvas, e);

    if (this.currentTool === 'brush') {
      const settings = this.ui.getBrushSettings();
      this.brushTool.startStroke(
        coords.x,
        coords.y,
        settings.size,
        settings.color
      );
    } else if (this.currentTool === 'select') {
      const ctx = canvas.getContext('2d');
      const clickedIndex = this.textTool.findAtPosition(
        ctx,
        coords.x,
        coords.y
      );

      if (clickedIndex !== -1) {
        this.textTool.startDrag(clickedIndex, coords.x, coords.y);
      } else {
        this.textTool.deselect();
      }
      this.render();
    }
  }

  /**
   * Handle mouse move on canvas
   * @param {MouseEvent} e
   */
  handleMouseMove(e) {
    if (!this.processor.getImage()) return;

    const canvas = this.ui.getCanvas();
    const coords = getCanvasCoords(canvas, e);

    if (this.currentTool === 'brush' && this.brushTool.isDrawing) {
      this.brushTool.addPoint(coords.x, coords.y);
      this.render();
    } else if (this.currentTool === 'select' && this.textTool.isDragging) {
      this.textTool.drag(coords.x, coords.y);
      this.render();
    }
  }

  /**
   * Handle mouse up on canvas
   * @param {MouseEvent} e
   */
  handleMouseUp(e) {
    if (this.brushTool.isDrawing) {
      this.brushTool.endStroke();
      this.saveState();
    }
    if (this.textTool.isDragging) {
      this.textTool.endDrag();
      this.saveState();
    }
  }

  /**
   * Handle resize width change
   * @param {number} width
   */
  handleResizeWidthChange(width) {
    if (this.processor.getImage() && width) {
      const height = Math.round(width / this.aspectRatio);
      this.ui.updateResizeInputs(width, height);
    }
  }

  /**
   * Handle resize height change
   * @param {number} height
   */
  handleResizeHeightChange(height) {
    if (this.processor.getImage() && height) {
      const width = Math.round(height * this.aspectRatio);
      this.ui.updateResizeInputs(width, height);
    }
  }

  /**
   * Apply resize
   */
  async applyResize() {
    if (!this.processor.getImage()) return;

    const { width, height } = this.ui.getResizeDimensions();
    if (!width || !height || width < 1 || height < 1) return;

    await this.processor.resize(width, height);
    this.aspectRatio = width / height;
    this.setupCanvas();
    this.render();
    this.saveState();
  }

  /**
   * Save current state to history
   */
  saveState() {
    const state = {
      settings: this.processor.getSettings(),
      brushStrokes: this.brushTool.getStrokes(),
      textElements: this.textTool.getElements(),
    };
    this.history.save(state);
    this.ui.updateHistoryButtons(
      this.history.canUndo(),
      this.history.canRedo()
    );
  }

  /**
   * Restore state from history
   * @param {Object} state
   */
  restoreState(state) {
    if (!state) return;

    this.processor.setSettings(state.settings);
    this.brushTool.setStrokes(state.brushStrokes);
    this.textTool.setElements(state.textElements);

    this.ui.updateAdjustments(state.settings);
    this.ui.setActiveFilter(state.settings.filter);
    this.setupCanvas();
    this.render();
    this.ui.updateHistoryButtons(
      this.history.canUndo(),
      this.history.canRedo()
    );
  }

  /**
   * Undo last action
   */
  undo() {
    const state = this.history.undo();
    this.restoreState(state);
  }

  /**
   * Redo last undone action
   */
  redo() {
    const state = this.history.redo();
    this.restoreState(state);
  }

  /**
   * Reset to original image
   */
  reset() {
    if (!this.processor.getImage()) return;

    this.processor.resetSettings();
    this.brushTool.clear();
    this.textTool.clear();
    this.setTool(null);

    const image = this.processor.getImage();
    this.ui.updateResizeInputs(image.width, image.height);
    this.ui.updateAdjustments(this.processor.getSettings());
    this.ui.setActiveFilter('none');
    this.aspectRatio = image.width / image.height;

    this.setupCanvas();
    this.render();
    this.saveState();
  }

  /**
   * Download the edited image
   */
  download() {
    const image = this.processor.getImage();
    if (!image) return;

    const downloadCanvas = document.createElement('canvas');
    const downloadCtx = downloadCanvas.getContext('2d');

    if (this.processor.isRotated()) {
      downloadCanvas.width = image.height;
      downloadCanvas.height = image.width;
    } else {
      downloadCanvas.width = image.width;
      downloadCanvas.height = image.height;
    }

    // Process at full resolution
    this.processor.process(downloadCanvas, downloadCtx);

    // Calculate scale for overlays
    const canvas = this.ui.getCanvas();
    const scaleX = downloadCanvas.width / canvas.width;
    const scaleY = downloadCanvas.height / canvas.height;

    // Draw brush strokes
    this.brushTool.draw(downloadCtx, scaleX, scaleY);

    // Draw text (without selection box)
    this.textTool.draw(downloadCtx, scaleX, scaleY, false);

    // Download
    const link = document.createElement('a');
    link.download = 'edited-photo.png';
    link.href = downloadCanvas.toDataURL('image/png');
    link.click();
  }
}
