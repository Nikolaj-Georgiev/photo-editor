/**
 * Image filter definitions
 */

export const FILTERS = {
  none: (r, g, b) => [r, g, b],

  grayscale: (r, g, b) => {
    const gray = 0.2989 * r + 0.587 * g + 0.114 * b;
    return [gray, gray, gray];
  },

  sepia: (r, g, b) => [
    Math.min(255, r * 0.393 + g * 0.769 + b * 0.189),
    Math.min(255, r * 0.349 + g * 0.686 + b * 0.168),
    Math.min(255, r * 0.272 + g * 0.534 + b * 0.131),
  ],

  vintage: (r, g, b) => [r * 0.9 + 20, g * 0.85 + 10, b * 0.7],

  cold: (r, g, b) => [r * 0.9, g * 0.95, Math.min(255, b * 1.2)],

  warm: (r, g, b) => [Math.min(255, r * 1.2), g * 1.05, b * 0.9],

  dramatic: (r, g, b) => {
    const contrast = 1.3;
    return [
      (r - 128) * contrast + 128,
      (g - 128) * contrast + 128,
      (b - 128) * contrast + 128,
    ];
  },

  fade: (r, g, b) => [r * 0.9 + 25, g * 0.9 + 25, b * 0.9 + 25],

  vivid: (r, g, b) => {
    const gray = 0.2989 * r + 0.587 * g + 0.114 * b;
    const sat = 1.5;
    return [
      gray + sat * (r - gray),
      gray + sat * (g - gray),
      gray + sat * (b - gray),
    ];
  },

  noir: (r, g, b) => {
    const gray = 0.2989 * r + 0.587 * g + 0.114 * b;
    const contrast = 1.2;
    const val = (gray - 128) * contrast + 128;
    return [val, val, val];
  },

  invert: (r, g, b) => [255 - r, 255 - g, 255 - b],

  polaroid: (r, g, b) => [
    Math.min(255, r * 1.1 + 10),
    Math.min(255, g * 1.05 + 5),
    Math.min(255, b * 0.9 + 20),
  ],
};

/**
 * Apply filter to RGB values
 * @param {string} filterName
 * @param {number} r
 * @param {number} g
 * @param {number} b
 * @returns {[number, number, number]}
 */
export function applyFilter(filterName, r, g, b) {
  const filter = FILTERS[filterName] || FILTERS.none;
  return filter(r, g, b);
}
