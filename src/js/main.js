/**
 * Application entry point
 */
import { PhotoEditor } from './PhotoEditor.js';

// Initialize the application when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  window.photoEditor = new PhotoEditor();
});
