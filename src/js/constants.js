/**
 * Application constants
 */

export const APP_NAME = 'PhotoEdit Pro';
export const APP_VERSION = '1.0.0';

// Default settings
export const DEFAULT_SETTINGS = {
  brightness: 0,
  contrast: 0,
  saturation: 0,
  temperature: 0,
  exposure: 0,
  blur: 0,
  filter: 'none',
  rotation: 0,
  flipH: false,
  flipV: false
};

// Adjustment ranges
export const ADJUSTMENT_RANGES = {
  brightness: { min: -100, max: 100, default: 0 },
  contrast: { min: -100, max: 100, default: 0 },
  saturation: { min: -100, max: 100, default: 0 },
  temperature: { min: -100, max: 100, default: 0 },
  exposure: { min: -100, max: 100, default: 0 },
  blur: { min: 0, max: 20, default: 0 }
};

// Tool settings
export const BRUSH_SETTINGS = {
  minSize: 1,
  maxSize: 50,
  defaultSize: 5,
  defaultColor: '#ffffff'
};

export const TEXT_SETTINGS = {
  minFontSize: 12,
  maxFontSize: 120,
  defaultFontSize: 32,
  defaultColor: '#ffffff',
  fontFamily: 'Inter, sans-serif'
};

// History
export const MAX_HISTORY_SIZE = 20;

// Canvas
export const CANVAS_PADDING = 40;
export const SIDEBAR_WIDTH = 300;
export const FILTERS_PANEL_WIDTH = 200;
