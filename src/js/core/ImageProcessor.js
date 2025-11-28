/**
 * Core image processing engine
 */
import { applyAllAdjustments, clamp } from '../adjustments/index.js';
import { applyFilter } from '../filters/index.js';
import { applyBlur } from '../utils/canvas.js';

export class ImageProcessor {
  constructor() {
    this.originalImage = null;
    this.settings = this.getDefaultSettings();
  }

  /**
   * Get default settings
   * @returns {Object}
   */
  getDefaultSettings() {
    return {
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
    };
  }

  /**
   * Set the source image
   * @param {HTMLImageElement} image
   */
  setImage(image) {
    this.originalImage = image;
  }

  /**
   * Get the source image
   * @returns {HTMLImageElement|null}
   */
  getImage() {
    return this.originalImage;
  }

  /**
   * Update settings
   * @param {Object} newSettings
   */
  updateSettings(newSettings) {
    this.settings = { ...this.settings, ...newSettings };
  }

  /**
   * Reset settings to defaults
   */
  resetSettings() {
    this.settings = this.getDefaultSettings();
  }

  /**
   * Check if image is rotated 90 or 270 degrees
   * @returns {boolean}
   */
  isRotated() {
    return (
      Math.abs(this.settings.rotation) === 90 ||
      Math.abs(this.settings.rotation) === 270
    );
  }

  /**
   * Process image and draw to canvas
   * @param {HTMLCanvasElement} canvas
   * @param {CanvasRenderingContext2D} ctx
   * @param {Object} options
   */
  process(canvas, ctx, options = {}) {
    if (!this.originalImage) return;

    const { skipBlur = false } = options;

    // Create temporary canvas for processing
    const tempCanvas = document.createElement('canvas');
    const tempCtx = tempCanvas.getContext('2d');

    // Set dimensions based on rotation
    if (this.isRotated()) {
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

    // Apply adjustments and filter
    for (let i = 0; i < data.length; i += 4) {
      let r = data[i];
      let g = data[i + 1];
      let b = data[i + 2];

      // Apply adjustments
      const adjusted = applyAllAdjustments(r, g, b, this.settings);
      r = adjusted.r;
      g = adjusted.g;
      b = adjusted.b;

      // Apply filter
      [r, g, b] = applyFilter(this.settings.filter, r, g, b);

      // Clamp and set values
      data[i] = clamp(r);
      data[i + 1] = clamp(g);
      data[i + 2] = clamp(b);
    }

    tempCtx.putImageData(imageData, 0, 0);

    // Apply blur if needed
    if (!skipBlur && this.settings.blur > 0) {
      applyBlur(tempCanvas, tempCtx, this.settings.blur);
    }

    // Draw to main canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(tempCanvas, 0, 0, canvas.width, canvas.height);
  }

  /**
   * Resize the source image
   * @param {number} newWidth
   * @param {number} newHeight
   * @returns {Promise<void>}
   */
  resize(newWidth, newHeight) {
    return new Promise((resolve) => {
      if (!this.originalImage) {
        resolve();
        return;
      }

      const resizeCanvas = document.createElement('canvas');
      const resizeCtx = resizeCanvas.getContext('2d');
      resizeCanvas.width = newWidth;
      resizeCanvas.height = newHeight;

      resizeCtx.drawImage(this.originalImage, 0, 0, newWidth, newHeight);

      const resizedImage = new Image();
      resizedImage.onload = () => {
        this.originalImage = resizedImage;
        resolve();
      };
      resizedImage.src = resizeCanvas.toDataURL('image/png');
    });
  }

  /**
   * Get current settings
   * @returns {Object}
   */
  getSettings() {
    return { ...this.settings };
  }

  /**
   * Set settings from object
   * @param {Object} settings
   */
  setSettings(settings) {
    this.settings = { ...this.getDefaultSettings(), ...settings };
  }
}
