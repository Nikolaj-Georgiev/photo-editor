/**
 * UI Manager - handles all DOM interactions
 */
export class UIManager {
  constructor() {
    this.elements = {};
    this.callbacks = {};
  }

  /**
   * Initialize UI elements
   */
  init() {
    // Cache DOM elements
    this.elements = {
      // Canvas
      canvas: document.getElementById('canvas'),
      canvasWrapper: document.getElementById('canvasWrapper'),
      placeholder: document.getElementById('placeholder'),

      // Upload
      uploadArea: document.getElementById('uploadArea'),
      imageInput: document.getElementById('imageInput'),

      // Header buttons
      undoBtn: document.getElementById('undoBtn'),
      redoBtn: document.getElementById('redoBtn'),
      resetBtn: document.getElementById('resetBtn'),
      downloadBtn: document.getElementById('downloadBtn'),

      // Adjustment sliders
      brightness: document.getElementById('brightness'),
      brightnessValue: document.getElementById('brightnessValue'),
      contrast: document.getElementById('contrast'),
      contrastValue: document.getElementById('contrastValue'),
      saturation: document.getElementById('saturation'),
      saturationValue: document.getElementById('saturationValue'),
      temperature: document.getElementById('temperature'),
      temperatureValue: document.getElementById('temperatureValue'),
      exposure: document.getElementById('exposure'),
      exposureValue: document.getElementById('exposureValue'),
      blur: document.getElementById('blur'),
      blurValue: document.getElementById('blurValue'),

      // Transform buttons
      rotateLeftBtn: document.getElementById('rotateLeftBtn'),
      rotateRightBtn: document.getElementById('rotateRightBtn'),
      flipHBtn: document.getElementById('flipHBtn'),
      flipVBtn: document.getElementById('flipVBtn'),

      // Draw & Text
      brushBtn: document.getElementById('brushBtn'),
      textBtn: document.getElementById('textBtn'),
      selectBtn: document.getElementById('selectBtn'),
      brushOptions: document.getElementById('brushOptions'),
      textOptions: document.getElementById('textOptions'),
      brushSize: document.getElementById('brushSize'),
      brushSizeValue: document.getElementById('brushSizeValue'),
      brushColor: document.getElementById('brushColor'),
      fontSize: document.getElementById('fontSize'),
      fontSizeValue: document.getElementById('fontSizeValue'),
      textColor: document.getElementById('textColor'),
      textInput: document.getElementById('textInput'),
      addTextBtn: document.getElementById('addTextBtn'),

      // Resize
      resizeWidth: document.getElementById('resizeWidth'),
      resizeHeight: document.getElementById('resizeHeight'),
      maintainAspect: document.getElementById('maintainAspect'),
      applyResizeBtn: document.getElementById('applyResizeBtn'),

      // Filters
      filtersGrid: document.getElementById('filtersGrid'),
    };
  }

  /**
   * Register callback functions
   * @param {Object} callbacks
   */
  setCallbacks(callbacks) {
    this.callbacks = callbacks;
  }

  /**
   * Bind all event listeners
   */
  bindEvents() {
    const { elements, callbacks } = this;

    // Upload events
    elements.uploadArea.addEventListener('click', () =>
      elements.imageInput.click()
    );
    elements.uploadArea.addEventListener('dragover', (e) => {
      e.preventDefault();
      elements.uploadArea.classList.add('dragover');
    });
    elements.uploadArea.addEventListener('dragleave', () => {
      elements.uploadArea.classList.remove('dragover');
    });
    elements.uploadArea.addEventListener('drop', (e) => {
      e.preventDefault();
      elements.uploadArea.classList.remove('dragover');
      const file = e.dataTransfer.files[0];
      if (file?.type.startsWith('image/')) {
        callbacks.onImageLoad?.(file);
      }
    });
    elements.imageInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) callbacks.onImageLoad?.(file);
    });

    // Adjustment sliders
    const adjustments = [
      'brightness',
      'contrast',
      'saturation',
      'temperature',
      'exposure',
      'blur',
    ];
    adjustments.forEach((adj) => {
      elements[adj].addEventListener('input', (e) => {
        const value = parseInt(e.target.value);
        elements[`${adj}Value`].textContent = value;
        callbacks.onAdjustmentChange?.(adj, value);
      });
      elements[adj].addEventListener('change', () => {
        callbacks.onAdjustmentComplete?.();
      });
    });

    // Transform buttons
    elements.rotateLeftBtn.addEventListener('click', () =>
      callbacks.onRotate?.(-90)
    );
    elements.rotateRightBtn.addEventListener('click', () =>
      callbacks.onRotate?.(90)
    );
    elements.flipHBtn.addEventListener('click', () => callbacks.onFlip?.('h'));
    elements.flipVBtn.addEventListener('click', () => callbacks.onFlip?.('v'));

    // Header buttons
    elements.undoBtn.addEventListener('click', () => callbacks.onUndo?.());
    elements.redoBtn.addEventListener('click', () => callbacks.onRedo?.());
    elements.resetBtn.addEventListener('click', () => callbacks.onReset?.());
    elements.downloadBtn.addEventListener('click', () =>
      callbacks.onDownload?.()
    );

    // Tool buttons
    elements.brushBtn.addEventListener('click', () =>
      callbacks.onToolSelect?.('brush')
    );
    elements.textBtn.addEventListener('click', () =>
      callbacks.onToolSelect?.('text')
    );
    elements.selectBtn.addEventListener('click', () =>
      callbacks.onToolSelect?.('select')
    );

    // Brush size
    elements.brushSize.addEventListener('input', (e) => {
      elements.brushSizeValue.textContent = e.target.value;
    });

    // Font size
    elements.fontSize.addEventListener('input', (e) => {
      elements.fontSizeValue.textContent = e.target.value;
    });

    // Add text button
    elements.addTextBtn.addEventListener('click', () =>
      callbacks.onAddText?.()
    );

    // Resize
    elements.resizeWidth.addEventListener('input', () => {
      if (elements.maintainAspect.checked) {
        callbacks.onResizeWidthChange?.(parseInt(elements.resizeWidth.value));
      }
    });
    elements.resizeHeight.addEventListener('input', () => {
      if (elements.maintainAspect.checked) {
        callbacks.onResizeHeightChange?.(parseInt(elements.resizeHeight.value));
      }
    });
    elements.applyResizeBtn.addEventListener('click', () =>
      callbacks.onApplyResize?.()
    );

    // Filter buttons
    elements.filtersGrid.querySelectorAll('.filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.setActiveFilter(btn.dataset.filter);
        callbacks.onFilterChange?.(btn.dataset.filter);
      });
    });

    // Canvas mouse events
    elements.canvas.addEventListener('mousedown', (e) =>
      callbacks.onCanvasMouseDown?.(e)
    );
    elements.canvas.addEventListener('mousemove', (e) =>
      callbacks.onCanvasMouseMove?.(e)
    );
    elements.canvas.addEventListener('mouseup', (e) =>
      callbacks.onCanvasMouseUp?.(e)
    );
    elements.canvas.addEventListener('mouseleave', (e) =>
      callbacks.onCanvasMouseUp?.(e)
    );
  }

  /**
   * Show the canvas and hide placeholder
   */
  showCanvas() {
    this.elements.canvas.classList.add('visible');
    this.elements.placeholder.classList.add('hidden');
  }

  /**
   * Update history button states
   * @param {boolean} canUndo
   * @param {boolean} canRedo
   */
  updateHistoryButtons(canUndo, canRedo) {
    this.elements.undoBtn.disabled = !canUndo;
    this.elements.redoBtn.disabled = !canRedo;
  }

  /**
   * Update adjustment slider values
   * @param {Object} settings
   */
  updateAdjustments(settings) {
    const adjustments = [
      'brightness',
      'contrast',
      'saturation',
      'temperature',
      'exposure',
      'blur',
    ];
    adjustments.forEach((adj) => {
      this.elements[adj].value = settings[adj];
      this.elements[`${adj}Value`].textContent = settings[adj];
    });
  }

  /**
   * Set active filter button
   * @param {string} filterName
   */
  setActiveFilter(filterName) {
    this.elements.filtersGrid.querySelectorAll('.filter-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.filter === filterName);
    });
  }

  /**
   * Set active tool
   * @param {string|null} tool
   */
  setActiveTool(tool) {
    this.elements.brushBtn.classList.toggle('active', tool === 'brush');
    this.elements.textBtn.classList.toggle('active', tool === 'text');
    this.elements.selectBtn.classList.toggle('active', tool === 'select');

    this.elements.brushOptions.style.display =
      tool === 'brush' ? 'flex' : 'none';
    this.elements.textOptions.style.display = tool === 'text' ? 'flex' : 'none';

    // Update canvas cursor
    this.elements.canvas.classList.remove(
      'brush-cursor',
      'text-cursor',
      'move-cursor'
    );
    if (tool === 'brush') {
      this.elements.canvas.classList.add('brush-cursor');
    } else if (tool === 'text') {
      this.elements.canvas.classList.add('text-cursor');
    } else if (tool === 'select') {
      this.elements.canvas.classList.add('move-cursor');
    }
  }

  /**
   * Update resize inputs
   * @param {number} width
   * @param {number} height
   */
  updateResizeInputs(width, height) {
    this.elements.resizeWidth.value = width;
    this.elements.resizeHeight.value = height;
  }

  /**
   * Get resize dimensions
   * @returns {{width: number, height: number}}
   */
  getResizeDimensions() {
    return {
      width: parseInt(this.elements.resizeWidth.value),
      height: parseInt(this.elements.resizeHeight.value),
    };
  }

  /**
   * Get brush settings
   * @returns {{size: number, color: string}}
   */
  getBrushSettings() {
    return {
      size: parseInt(this.elements.brushSize.value),
      color: this.elements.brushColor.value,
    };
  }

  /**
   * Get text settings
   * @returns {{text: string, fontSize: number, color: string}}
   */
  getTextSettings() {
    return {
      text: this.elements.textInput.value.trim(),
      fontSize: parseInt(this.elements.fontSize.value),
      color: this.elements.textColor.value,
    };
  }

  /**
   * Clear text input
   */
  clearTextInput() {
    this.elements.textInput.value = '';
  }

  /**
   * Get canvas element
   * @returns {HTMLCanvasElement}
   */
  getCanvas() {
    return this.elements.canvas;
  }
}
