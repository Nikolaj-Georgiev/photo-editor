/**
 * Image adjustment functions
 */

/**
 * Apply brightness adjustment
 * @param {number} value - Pixel value
 * @param {number} brightness - Brightness setting (-100 to 100)
 * @returns {number}
 */
export function applyBrightness(value, brightness) {
  return value + brightness * 2.55;
}

/**
 * Apply exposure adjustment
 * @param {number} value - Pixel value
 * @param {number} exposure - Exposure setting (-100 to 100)
 * @returns {number}
 */
export function applyExposure(value, exposure) {
  return value * (1 + exposure / 100);
}

/**
 * Apply contrast adjustment
 * @param {number} value - Pixel value
 * @param {number} contrast - Contrast setting (-100 to 100)
 * @returns {number}
 */
export function applyContrast(value, contrast) {
  const factor = contrast / 100 + 1;
  return (value - 128) * factor + 128;
}

/**
 * Apply temperature adjustment to RGB
 * @param {number} r
 * @param {number} g
 * @param {number} b
 * @param {number} temperature - Temperature setting (-100 to 100)
 * @returns {{r: number, g: number, b: number}}
 */
export function applyTemperature(r, g, b, temperature) {
  return {
    r: r + temperature * 0.5,
    g: g,
    b: b - temperature * 0.5,
  };
}

/**
 * Apply saturation adjustment to RGB
 * @param {number} r
 * @param {number} g
 * @param {number} b
 * @param {number} saturation - Saturation setting (-100 to 100)
 * @returns {{r: number, g: number, b: number}}
 */
export function applySaturation(r, g, b, saturation) {
  const factor = saturation / 100 + 1;
  const gray = 0.2989 * r + 0.587 * g + 0.114 * b;
  return {
    r: gray + factor * (r - gray),
    g: gray + factor * (g - gray),
    b: gray + factor * (b - gray),
  };
}

/**
 * Apply all adjustments to a pixel
 * @param {number} r
 * @param {number} g
 * @param {number} b
 * @param {Object} settings
 * @returns {{r: number, g: number, b: number}}
 */
export function applyAllAdjustments(r, g, b, settings) {
  // Brightness
  r = applyBrightness(r, settings.brightness);
  g = applyBrightness(g, settings.brightness);
  b = applyBrightness(b, settings.brightness);

  // Exposure
  r = applyExposure(r, settings.exposure);
  g = applyExposure(g, settings.exposure);
  b = applyExposure(b, settings.exposure);

  // Contrast
  r = applyContrast(r, settings.contrast);
  g = applyContrast(g, settings.contrast);
  b = applyContrast(b, settings.contrast);

  // Temperature
  const temp = applyTemperature(r, g, b, settings.temperature);
  r = temp.r;
  g = temp.g;
  b = temp.b;

  // Saturation
  const sat = applySaturation(r, g, b, settings.saturation);

  return { r: sat.r, g: sat.g, b: sat.b };
}

/**
 * Clamp value between 0 and 255
 * @param {number} value
 * @returns {number}
 */
export function clamp(value) {
  return Math.max(0, Math.min(255, value));
}
