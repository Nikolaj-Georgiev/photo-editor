// Photo Editor Application
class PhotoEditor {
  constructor() {
    this.canvas = document.getElementById('canvas');
    this.ctx = this.canvas.getContext('2d');
    this.originalImage = null;
    this.currentImage = null;
    this.history = [];
    this.historyIndex = -1;
    this.maxHistory = 20;

    // Current settings
    this.settings = {
      brightness: 0,
      contrast: 0,
      saturation: 0,
      temperature: 0,
      exposure: 0,
      blur: 0,
      filter: 'none',
      rotation: 0,
      flipH: false,
      flipV: false,
      resizeWidth: null,
      resizeHeight: null,
    };

    this.aspectRatio = 1;

    // Drawing and text state
    this.currentTool = null; // 'brush', 'text', 'select'
    this.isDrawing = false;
    this.brushStrokes = []; // Store brush strokes
    this.textElements = []; // Store text elements
    this.selectedTextIndex = -1;
    this.isDraggingText = false;
    this.dragOffset = { x: 0, y: 0 };

    this.init();
  }

  init() {
    this.bindEvents();
    lucide.createIcons();
  }

  bindEvents() {
    // Upload events
    const uploadArea = document.getElementById('uploadArea');
    const imageInput = document.getElementById('imageInput');

    uploadArea.addEventListener('click', () => imageInput.click());
    uploadArea.addEventListener('dragover', (e) => {
      e.preventDefault();
      uploadArea.classList.add('dragover');
    });
    uploadArea.addEventListener('dragleave', () => {
      uploadArea.classList.remove('dragover');
    });
    uploadArea.addEventListener('drop', (e) => {
      e.preventDefault();
      uploadArea.classList.remove('dragover');
      const file = e.dataTransfer.files[0];
      if (file && file.type.startsWith('image/')) {
        this.loadImage(file);
      }
    });
    imageInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        this.loadImage(file);
      }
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
      const slider = document.getElementById(adj);
      const display = document.getElementById(`${adj}Value`);

      slider.addEventListener('input', (e) => {
        this.settings[adj] = parseInt(e.target.value);
        display.textContent = e.target.value;
        this.applyEdits();
      });

      slider.addEventListener('change', () => {
        this.saveToHistory();
      });
    });

    // Transform buttons
    document.getElementById('rotateLeftBtn').addEventListener('click', () => {
      this.settings.rotation = (this.settings.rotation - 90) % 360;
      this.applyEdits();
      this.saveToHistory();
    });

    document.getElementById('rotateRightBtn').addEventListener('click', () => {
      this.settings.rotation = (this.settings.rotation + 90) % 360;
      this.applyEdits();
      this.saveToHistory();
    });

    document.getElementById('flipHBtn').addEventListener('click', () => {
      this.settings.flipH = !this.settings.flipH;
      this.applyEdits();
      this.saveToHistory();
    });

    document.getElementById('flipVBtn').addEventListener('click', () => {
      this.settings.flipV = !this.settings.flipV;
      this.applyEdits();
      this.saveToHistory();
    });

    // Filter buttons
    document.querySelectorAll('.filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document
          .querySelectorAll('.filter-btn')
          .forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.settings.filter = btn.dataset.filter;
        this.applyEdits();
        this.saveToHistory();
      });
    });

    // Header buttons
    document
      .getElementById('undoBtn')
      .addEventListener('click', () => this.undo());
    document
      .getElementById('redoBtn')
      .addEventListener('click', () => this.redo());
    document
      .getElementById('resetBtn')
      .addEventListener('click', () => this.reset());
    document
      .getElementById('downloadBtn')
      .addEventListener('click', () => this.download());

    // Resize controls
    const resizeWidth = document.getElementById('resizeWidth');
    const resizeHeight = document.getElementById('resizeHeight');
    const maintainAspect = document.getElementById('maintainAspect');

    resizeWidth.addEventListener('input', () => {
      if (maintainAspect.checked && this.originalImage && resizeWidth.value) {
        const width = parseInt(resizeWidth.value);
        resizeHeight.value = Math.round(width / this.aspectRatio);
      }
    });

    resizeHeight.addEventListener('input', () => {
      if (maintainAspect.checked && this.originalImage && resizeHeight.value) {
        const height = parseInt(resizeHeight.value);
        resizeWidth.value = Math.round(height * this.aspectRatio);
      }
    });

    document.getElementById('applyResizeBtn').addEventListener('click', () => {
      this.applyResize();
    });

    // Draw & Text tool buttons
    document.getElementById('brushBtn').addEventListener('click', () => {
      this.setTool('brush');
    });

    document.getElementById('textBtn').addEventListener('click', () => {
      this.setTool('text');
    });

    document.getElementById('selectBtn').addEventListener('click', () => {
      this.setTool('select');
    });

    // Brush size slider
    const brushSize = document.getElementById('brushSize');
    const brushSizeValue = document.getElementById('brushSizeValue');
    brushSize.addEventListener('input', (e) => {
      brushSizeValue.textContent = e.target.value;
    });

    // Font size slider
    const fontSize = document.getElementById('fontSize');
    const fontSizeValue = document.getElementById('fontSizeValue');
    fontSize.addEventListener('input', (e) => {
      fontSizeValue.textContent = e.target.value;
    });

    // Add text button
    document.getElementById('addTextBtn').addEventListener('click', () => {
      this.addText();
    });

    // Canvas mouse events for drawing and text
    this.canvas.addEventListener('mousedown', (e) => this.handleMouseDown(e));
    this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
    this.canvas.addEventListener('mouseup', (e) => this.handleMouseUp(e));
    this.canvas.addEventListener('mouseleave', (e) => this.handleMouseUp(e));
  }

  loadImage(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        this.originalImage = img;
        this.resetSettings();
        this.setupCanvas();
        this.applyEdits();
        this.saveToHistory();

        // Show canvas, hide placeholder
        this.canvas.classList.add('visible');
        document.getElementById('placeholder').classList.add('hidden');

        // Update resize inputs with original dimensions
        this.aspectRatio = img.width / img.height;
        document.getElementById('resizeWidth').value = img.width;
        document.getElementById('resizeHeight').value = img.height;
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  setupCanvas() {
    const maxWidth = window.innerWidth - 600;
    const maxHeight = window.innerHeight - 200;

    let width = this.originalImage.width;
    let height = this.originalImage.height;

    // Handle rotation for canvas sizing
    const isRotated =
      Math.abs(this.settings.rotation) === 90 ||
      Math.abs(this.settings.rotation) === 270;

    if (isRotated) {
      [width, height] = [height, width];
    }

    // Scale down if needed
    if (width > maxWidth) {
      height = (height * maxWidth) / width;
      width = maxWidth;
    }
    if (height > maxHeight) {
      width = (width * maxHeight) / height;
      height = maxHeight;
    }

    this.canvas.width = width;
    this.canvas.height = height;
  }

  applyEdits() {
    if (!this.originalImage) return;

    // Create temporary canvas for processing
    const tempCanvas = document.createElement('canvas');
    const tempCtx = tempCanvas.getContext('2d');

    // Handle rotation
    const isRotated =
      Math.abs(this.settings.rotation) === 90 ||
      Math.abs(this.settings.rotation) === 270;

    if (isRotated) {
      tempCanvas.width = this.originalImage.height;
      tempCanvas.height = this.originalImage.width;
    } else {
      tempCanvas.width = this.originalImage.width;
      tempCanvas.height = this.originalImage.height;
    }

    // Apply transformations
    tempCtx.save();
    tempCtx.translate(tempCanvas.width / 2, tempCanvas.height / 2);
    tempCtx.rotate((this.settings.rotation * Math.PI) / 180);

    if (this.settings.flipH) tempCtx.scale(-1, 1);
    if (this.settings.flipV) tempCtx.scale(1, -1);

    tempCtx.drawImage(
      this.originalImage,
      -this.originalImage.width / 2,
      -this.originalImage.height / 2
    );
    tempCtx.restore();

    // Get image data for pixel manipulation
    const imageData = tempCtx.getImageData(
      0,
      0,
      tempCanvas.width,
      tempCanvas.height
    );
    const data = imageData.data;

    // Apply adjustments
    for (let i = 0; i < data.length; i += 4) {
      let r = data[i];
      let g = data[i + 1];
      let b = data[i + 2];

      // Brightness
      const brightness = this.settings.brightness * 2.55;
      r += brightness;
      g += brightness;
      b += brightness;

      // Exposure
      const exposure = 1 + this.settings.exposure / 100;
      r *= exposure;
      g *= exposure;
      b *= exposure;

      // Contrast
      const contrast = this.settings.contrast / 100 + 1;
      r = (r - 128) * contrast + 128;
      g = (g - 128) * contrast + 128;
      b = (b - 128) * contrast + 128;

      // Temperature
      if (this.settings.temperature > 0) {
        r += this.settings.temperature * 0.5;
        b -= this.settings.temperature * 0.5;
      } else {
        r += this.settings.temperature * 0.5;
        b -= this.settings.temperature * 0.5;
      }

      // Saturation
      const saturation = this.settings.saturation / 100 + 1;
      const gray = 0.2989 * r + 0.587 * g + 0.114 * b;
      r = gray + saturation * (r - gray);
      g = gray + saturation * (g - gray);
      b = gray + saturation * (b - gray);

      // Apply filter
      [r, g, b] = this.applyFilter(r, g, b);

      // Clamp values
      data[i] = Math.max(0, Math.min(255, r));
      data[i + 1] = Math.max(0, Math.min(255, g));
      data[i + 2] = Math.max(0, Math.min(255, b));
    }

    tempCtx.putImageData(imageData, 0, 0);

    // Apply blur if needed
    if (this.settings.blur > 0) {
      this.applyBlur(tempCanvas, tempCtx);
    }

    // Update canvas size based on rotation
    this.setupCanvas();

    // Draw to main canvas
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.ctx.drawImage(tempCanvas, 0, 0, this.canvas.width, this.canvas.height);
  }

  applyFilter(r, g, b) {
    switch (this.settings.filter) {
      case 'grayscale':
        const gray = 0.2989 * r + 0.587 * g + 0.114 * b;
        return [gray, gray, gray];

      case 'sepia':
        return [
          Math.min(255, r * 0.393 + g * 0.769 + b * 0.189),
          Math.min(255, r * 0.349 + g * 0.686 + b * 0.168),
          Math.min(255, r * 0.272 + g * 0.534 + b * 0.131),
        ];

      case 'vintage':
        const vintageR = r * 0.9 + 20;
        const vintageG = g * 0.85 + 10;
        const vintageB = b * 0.7;
        return [vintageR, vintageG, vintageB];

      case 'cold':
        return [r * 0.9, g * 0.95, Math.min(255, b * 1.2)];

      case 'warm':
        return [Math.min(255, r * 1.2), g * 1.05, b * 0.9];

      case 'dramatic':
        const dramGray = 0.2989 * r + 0.587 * g + 0.114 * b;
        const dramContrast = 1.3;
        return [
          (r - 128) * dramContrast + 128,
          (g - 128) * dramContrast + 128,
          (b - 128) * dramContrast + 128,
        ];

      case 'fade':
        return [r * 0.9 + 25, g * 0.9 + 25, b * 0.9 + 25];

      case 'vivid':
        const vividGray = 0.2989 * r + 0.587 * g + 0.114 * b;
        const vividSat = 1.5;
        return [
          vividGray + vividSat * (r - vividGray),
          vividGray + vividSat * (g - vividGray),
          vividGray + vividSat * (b - vividGray),
        ];

      case 'noir':
        const noirGray = 0.2989 * r + 0.587 * g + 0.114 * b;
        const noirContrast = 1.2;
        const noirVal = (noirGray - 128) * noirContrast + 128;
        return [noirVal, noirVal, noirVal];

      case 'invert':
        return [255 - r, 255 - g, 255 - b];

      case 'polaroid':
        return [
          Math.min(255, r * 1.1 + 10),
          Math.min(255, g * 1.05 + 5),
          Math.min(255, b * 0.9 + 20),
        ];

      default:
        return [r, g, b];
    }
  }

  applyBlur(canvas, ctx) {
    const blur = this.settings.blur;
    if (blur === 0) return;

    // Simple box blur
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    const width = canvas.width;
    const height = canvas.height;
    const radius = Math.floor(blur);

    const copy = new Uint8ClampedArray(data);

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        let r = 0,
          g = 0,
          b = 0,
          count = 0;

        for (let dy = -radius; dy <= radius; dy++) {
          for (let dx = -radius; dx <= radius; dx++) {
            const nx = x + dx;
            const ny = y + dy;

            if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
              const idx = (ny * width + nx) * 4;
              r += copy[idx];
              g += copy[idx + 1];
              b += copy[idx + 2];
              count++;
            }
          }
        }

        const idx = (y * width + x) * 4;
        data[idx] = r / count;
        data[idx + 1] = g / count;
        data[idx + 2] = b / count;
      }
    }

    ctx.putImageData(imageData, 0, 0);
  }

  saveToHistory() {
    // Remove any redo states
    this.history = this.history.slice(0, this.historyIndex + 1);

    // Save current state
    this.history.push(JSON.parse(JSON.stringify(this.settings)));

    // Limit history size
    if (this.history.length > this.maxHistory) {
      this.history.shift();
    } else {
      this.historyIndex++;
    }

    this.updateHistoryButtons();
  }

  undo() {
    if (this.historyIndex > 0) {
      this.historyIndex--;
      this.settings = JSON.parse(
        JSON.stringify(this.history[this.historyIndex])
      );
      this.updateUI();
      this.applyEdits();
      this.updateHistoryButtons();
    }
  }

  redo() {
    if (this.historyIndex < this.history.length - 1) {
      this.historyIndex++;
      this.settings = JSON.parse(
        JSON.stringify(this.history[this.historyIndex])
      );
      this.updateUI();
      this.applyEdits();
      this.updateHistoryButtons();
    }
  }

  updateHistoryButtons() {
    document.getElementById('undoBtn').disabled = this.historyIndex <= 0;
    document.getElementById('redoBtn').disabled =
      this.historyIndex >= this.history.length - 1;
  }

  updateUI() {
    // Update sliders
    const adjustments = [
      'brightness',
      'contrast',
      'saturation',
      'temperature',
      'exposure',
      'blur',
    ];
    adjustments.forEach((adj) => {
      document.getElementById(adj).value = this.settings[adj];
      document.getElementById(`${adj}Value`).textContent = this.settings[adj];
    });

    // Update filter buttons
    document.querySelectorAll('.filter-btn').forEach((btn) => {
      btn.classList.toggle(
        'active',
        btn.dataset.filter === this.settings.filter
      );
    });
  }

  reset() {
    if (!this.originalImage) return;

    this.resetSettings();
    this.updateUI();

    // Clear brush strokes and text elements
    this.brushStrokes = [];
    this.textElements = [];
    this.selectedTextIndex = -1;
    this.setTool(null);

    this.applyEdits();
    this.saveToHistory();

    // Reset resize inputs to current image dimensions
    document.getElementById('resizeWidth').value = this.originalImage.width;
    document.getElementById('resizeHeight').value = this.originalImage.height;
    this.aspectRatio = this.originalImage.width / this.originalImage.height;
  }

  resetSettings() {
    this.settings = {
      brightness: 0,
      contrast: 0,
      saturation: 0,
      temperature: 0,
      exposure: 0,
      blur: 0,
      filter: 'none',
      rotation: 0,
      flipH: false,
      flipV: false,
      resizeWidth: null,
      resizeHeight: null,
    };
    this.history = [];
    this.historyIndex = -1;
    this.updateUI();
    this.updateHistoryButtons();
  }

  applyResize() {
    if (!this.originalImage) return;

    const newWidth = parseInt(document.getElementById('resizeWidth').value);
    const newHeight = parseInt(document.getElementById('resizeHeight').value);

    if (!newWidth || !newHeight || newWidth < 1 || newHeight < 1) {
      return;
    }

    // Create a canvas with the new dimensions
    const resizeCanvas = document.createElement('canvas');
    const resizeCtx = resizeCanvas.getContext('2d');
    resizeCanvas.width = newWidth;
    resizeCanvas.height = newHeight;

    // Draw the original image scaled to new dimensions
    resizeCtx.drawImage(this.originalImage, 0, 0, newWidth, newHeight);

    // Create new image from resized canvas
    const resizedImage = new Image();
    resizedImage.onload = () => {
      this.originalImage = resizedImage;
      this.aspectRatio = newWidth / newHeight;
      this.setupCanvas();
      this.applyEdits();
      this.saveToHistory();
    };
    resizedImage.src = resizeCanvas.toDataURL('image/png');
  }

  // Tool management
  setTool(tool) {
    this.currentTool = this.currentTool === tool ? null : tool;

    // Update UI
    document
      .getElementById('brushBtn')
      .classList.toggle('active', this.currentTool === 'brush');
    document
      .getElementById('textBtn')
      .classList.toggle('active', this.currentTool === 'text');
    document
      .getElementById('selectBtn')
      .classList.toggle('active', this.currentTool === 'select');

    // Show/hide options
    document.getElementById('brushOptions').style.display =
      this.currentTool === 'brush' ? 'flex' : 'none';
    document.getElementById('textOptions').style.display =
      this.currentTool === 'text' ? 'flex' : 'none';

    // Update canvas cursor
    this.canvas.classList.remove('brush-cursor', 'text-cursor', 'move-cursor');
    if (this.currentTool === 'brush') {
      this.canvas.classList.add('brush-cursor');
    } else if (this.currentTool === 'text') {
      this.canvas.classList.add('text-cursor');
    } else if (this.currentTool === 'select') {
      this.canvas.classList.add('move-cursor');
    }

    // Deselect text when switching tools
    if (this.currentTool !== 'select') {
      this.selectedTextIndex = -1;
      this.renderCanvas();
    }
  }

  // Get canvas coordinates from mouse event
  getCanvasCoords(e) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.width / rect.width;
    const scaleY = this.canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }

  // Mouse event handlers
  handleMouseDown(e) {
    if (!this.originalImage) return;

    const coords = this.getCanvasCoords(e);

    if (this.currentTool === 'brush') {
      this.isDrawing = true;
      const brushSize = parseInt(document.getElementById('brushSize').value);
      const brushColor = document.getElementById('brushColor').value;

      // Start a new stroke
      this.brushStrokes.push({
        points: [coords],
        size: brushSize,
        color: brushColor,
      });
    } else if (this.currentTool === 'select') {
      // Check if clicking on a text element
      const clickedIndex = this.findTextAtPosition(coords.x, coords.y);
      if (clickedIndex !== -1) {
        this.selectedTextIndex = clickedIndex;
        this.isDraggingText = true;
        const text = this.textElements[clickedIndex];
        this.dragOffset = {
          x: coords.x - text.x,
          y: coords.y - text.y,
        };
      } else {
        this.selectedTextIndex = -1;
      }
      this.renderCanvas();
    }
  }

  handleMouseMove(e) {
    if (!this.originalImage) return;

    const coords = this.getCanvasCoords(e);

    if (this.currentTool === 'brush' && this.isDrawing) {
      // Add point to current stroke
      const currentStroke = this.brushStrokes[this.brushStrokes.length - 1];
      currentStroke.points.push(coords);
      this.renderCanvas();
    } else if (
      this.currentTool === 'select' &&
      this.isDraggingText &&
      this.selectedTextIndex !== -1
    ) {
      // Move the selected text
      this.textElements[this.selectedTextIndex].x =
        coords.x - this.dragOffset.x;
      this.textElements[this.selectedTextIndex].y =
        coords.y - this.dragOffset.y;
      this.renderCanvas();
    }
  }

  handleMouseUp(e) {
    if (this.isDrawing) {
      this.isDrawing = false;
      this.saveToHistory();
    }
    if (this.isDraggingText) {
      this.isDraggingText = false;
      this.saveToHistory();
    }
  }

  // Find text element at position
  findTextAtPosition(x, y) {
    for (let i = this.textElements.length - 1; i >= 0; i--) {
      const text = this.textElements[i];
      const metrics = this.getTextMetrics(text);

      if (
        x >= text.x &&
        x <= text.x + metrics.width &&
        y >= text.y - metrics.height &&
        y <= text.y
      ) {
        return i;
      }
    }
    return -1;
  }

  // Get text metrics
  getTextMetrics(textElement) {
    this.ctx.font = `${textElement.fontSize}px Inter, sans-serif`;
    const metrics = this.ctx.measureText(textElement.text);
    return {
      width: metrics.width,
      height: textElement.fontSize,
    };
  }

  // Add text element
  addText() {
    if (!this.originalImage) return;

    const text = document.getElementById('textInput').value.trim();
    if (!text) return;

    const fontSize = parseInt(document.getElementById('fontSize').value);
    const color = document.getElementById('textColor').value;

    this.textElements.push({
      text: text,
      x: this.canvas.width / 2,
      y: this.canvas.height / 2,
      fontSize: fontSize,
      color: color,
    });

    // Clear input
    document.getElementById('textInput').value = '';

    // Switch to select tool to allow moving
    this.setTool('select');
    this.selectedTextIndex = this.textElements.length - 1;

    this.renderCanvas();
    this.saveToHistory();
  }

  // Render canvas with all elements
  renderCanvas() {
    if (!this.originalImage) return;

    // Apply base edits first
    this.applyEdits();

    // Draw brush strokes
    this.brushStrokes.forEach((stroke) => {
      if (stroke.points.length < 2) return;

      this.ctx.beginPath();
      this.ctx.strokeStyle = stroke.color;
      this.ctx.lineWidth = stroke.size;
      this.ctx.lineCap = 'round';
      this.ctx.lineJoin = 'round';

      this.ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
      for (let i = 1; i < stroke.points.length; i++) {
        this.ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
      }
      this.ctx.stroke();
    });

    // Draw text elements
    this.textElements.forEach((textEl, index) => {
      this.ctx.font = `${textEl.fontSize}px Inter, sans-serif`;
      this.ctx.fillStyle = textEl.color;
      this.ctx.fillText(textEl.text, textEl.x, textEl.y);

      // Draw selection box if selected
      if (index === this.selectedTextIndex) {
        const metrics = this.getTextMetrics(textEl);
        this.ctx.strokeStyle = '#6366f1';
        this.ctx.lineWidth = 2;
        this.ctx.setLineDash([5, 5]);
        this.ctx.strokeRect(
          textEl.x - 4,
          textEl.y - metrics.height - 4,
          metrics.width + 8,
          metrics.height + 8
        );
        this.ctx.setLineDash([]);
      }
    });
  }

  download() {
    if (!this.originalImage) return;

    // Create full resolution canvas for download
    const downloadCanvas = document.createElement('canvas');
    const downloadCtx = downloadCanvas.getContext('2d');

    const isRotated =
      Math.abs(this.settings.rotation) === 90 ||
      Math.abs(this.settings.rotation) === 270;

    if (isRotated) {
      downloadCanvas.width = this.originalImage.height;
      downloadCanvas.height = this.originalImage.width;
    } else {
      downloadCanvas.width = this.originalImage.width;
      downloadCanvas.height = this.originalImage.height;
    }

    // Apply all edits at full resolution
    downloadCtx.save();
    downloadCtx.translate(downloadCanvas.width / 2, downloadCanvas.height / 2);
    downloadCtx.rotate((this.settings.rotation * Math.PI) / 180);

    if (this.settings.flipH) downloadCtx.scale(-1, 1);
    if (this.settings.flipV) downloadCtx.scale(1, -1);

    downloadCtx.drawImage(
      this.originalImage,
      -this.originalImage.width / 2,
      -this.originalImage.height / 2
    );
    downloadCtx.restore();

    // Apply pixel adjustments
    const imageData = downloadCtx.getImageData(
      0,
      0,
      downloadCanvas.width,
      downloadCanvas.height
    );
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
      let r = data[i];
      let g = data[i + 1];
      let b = data[i + 2];

      // Apply same adjustments as preview
      const brightness = this.settings.brightness * 2.55;
      r += brightness;
      g += brightness;
      b += brightness;

      const exposure = 1 + this.settings.exposure / 100;
      r *= exposure;
      g *= exposure;
      b *= exposure;

      const contrast = this.settings.contrast / 100 + 1;
      r = (r - 128) * contrast + 128;
      g = (g - 128) * contrast + 128;
      b = (b - 128) * contrast + 128;

      if (this.settings.temperature !== 0) {
        r += this.settings.temperature * 0.5;
        b -= this.settings.temperature * 0.5;
      }

      const saturation = this.settings.saturation / 100 + 1;
      const gray = 0.2989 * r + 0.587 * g + 0.114 * b;
      r = gray + saturation * (r - gray);
      g = gray + saturation * (g - gray);
      b = gray + saturation * (b - gray);

      [r, g, b] = this.applyFilter(r, g, b);

      data[i] = Math.max(0, Math.min(255, r));
      data[i + 1] = Math.max(0, Math.min(255, g));
      data[i + 2] = Math.max(0, Math.min(255, b));
    }

    downloadCtx.putImageData(imageData, 0, 0);

    // Apply blur if needed
    if (this.settings.blur > 0) {
      this.applyBlur(downloadCanvas, downloadCtx);
    }

    // Calculate scale factor for brush strokes and text
    const scaleX = downloadCanvas.width / this.canvas.width;
    const scaleY = downloadCanvas.height / this.canvas.height;

    // Draw brush strokes at full resolution
    this.brushStrokes.forEach((stroke) => {
      if (stroke.points.length < 2) return;

      downloadCtx.beginPath();
      downloadCtx.strokeStyle = stroke.color;
      downloadCtx.lineWidth = stroke.size * Math.max(scaleX, scaleY);
      downloadCtx.lineCap = 'round';
      downloadCtx.lineJoin = 'round';

      downloadCtx.moveTo(
        stroke.points[0].x * scaleX,
        stroke.points[0].y * scaleY
      );
      for (let i = 1; i < stroke.points.length; i++) {
        downloadCtx.lineTo(
          stroke.points[i].x * scaleX,
          stroke.points[i].y * scaleY
        );
      }
      downloadCtx.stroke();
    });

    // Draw text elements at full resolution
    this.textElements.forEach((textEl) => {
      const scaledFontSize = textEl.fontSize * Math.max(scaleX, scaleY);
      downloadCtx.font = `${scaledFontSize}px Inter, sans-serif`;
      downloadCtx.fillStyle = textEl.color;
      downloadCtx.fillText(textEl.text, textEl.x * scaleX, textEl.y * scaleY);
    });

    // Download
    const link = document.createElement('a');
    link.download = 'edited-photo.png';
    link.href = downloadCanvas.toDataURL('image/png');
    link.click();
  }
}

// Initialize the app
document.addEventListener('DOMContentLoaded', () => {
  new PhotoEditor();
});
