# PhotoEdit Pro

A modern, feature-rich photo editor built with vanilla JavaScript and HTML5 Canvas.

## Features

- **Image Adjustments**: Brightness, Contrast, Saturation, Temperature, Exposure, Blur
- **Filters**: 12 preset filters including Grayscale, Sepia, Vintage, Vivid, Noir, and more
- **Transform**: Rotate (90° increments), Flip Horizontal/Vertical
- **Resize**: Custom dimensions with aspect ratio lock
- **Drawing Tools**: Brush tool with customizable size and color
- **Text Overlay**: Add text with custom font size and color, drag to reposition
- **History**: Full undo/redo support
- **Export**: Download edited images at full resolution

## Project Structure

```
photo-editor/
├── src/
│   └── js/
│       ├── adjustments/     # Image adjustment functions
│       │   └── index.js
│       ├── core/            # Core application logic
│       │   ├── HistoryManager.js
│       │   └── ImageProcessor.js
│       ├── filters/         # Filter definitions
│       │   └── index.js
│       ├── tools/           # Drawing and text tools
│       │   ├── BrushTool.js
│       │   └── TextTool.js
│       ├── ui/              # UI management
│       │   └── UIManager.js
│       ├── utils/           # Utility functions
│       │   └── canvas.js
│       ├── PhotoEditor.js   # Main application class
│       └── main.js          # Entry point
├── styles.css               # Application styles
├── index.html               # Main HTML file
├── package.json             # Project configuration
├── vite.config.js           # Vite build configuration
└── README.md
```

## Getting Started

### Development

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

3. Open http://localhost:3000 in your browser

### Production Build

1. Build for production:
   ```bash
   npm run build
   ```

2. Preview the production build:
   ```bash
   npm run preview
   ```

The production build will be output to the `dist/` directory.

## Usage

1. **Upload an Image**: Click the upload area or drag and drop an image
2. **Adjust**: Use the sliders to adjust brightness, contrast, etc.
3. **Apply Filters**: Click on any filter preset in the right panel
4. **Transform**: Use rotate and flip buttons to transform the image
5. **Draw**: Select the brush tool and draw on the image
6. **Add Text**: Select the text tool, enter text, and click "Add Text"
7. **Move Text**: Use the select tool to drag text elements
8. **Resize**: Enter new dimensions and click "Apply Resize"
9. **Undo/Redo**: Use the undo/redo buttons to navigate history
10. **Download**: Click the download button to save your edited image

## Browser Support

- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

## License

MIT License
