# Screenshot with Shortcuts Chrome

A Node.js application using Puppeteer to automate browser screenshots with convenient keyboard shortcuts.

## Features

- **Automated Screenshots**: Capture screenshots with customizable positioning and dimensions
- **Keyboard Shortcuts**: Quick access to screenshot and reset functions
  - `Ctrl+S`: Take a screenshot
  - `Ctrl+R`: Reset the screenshot counter
  - `Ctrl+Click`: Take a screenshot (legacy)
  - `Alt+Click`: Reset counter (legacy)
- **Error Handling**: Comprehensive error handling with try-catch blocks
- **Resource Management**: Graceful shutdown on browser disconnect
- **Input Validation**: Validates Y-position input to prevent errors
- **Configuration**: Centralized configuration object for easy customization
- **Logging**: Improved logging with severity levels (INFO, SUCCESS, ERROR)

## Prerequisites

- Node.js (version 14 or higher)
- npm (Node Package Manager)

## Installation

1. Clone the repository:
```bash
git clone https://github.com/lourencobt/screenshot_with_shortcuts_chrome.git
cd screenshot_with_shortcuts_chrome
```

2. Install dependencies:
```bash
npm install
```

## Usage

Run the application:
```bash
node index.js
```

The browser will launch in non-headless mode, allowing you to interact with it. Use the keyboard shortcuts to capture screenshots or reset the counter.

### Environment Variables

- `AUTO_CLOSE`: Set to `true` to automatically close the browser when the script finishes (default: `false`)

Example:
```bash
AUTO_CLOSE=true node index.js
```

## Configuration

The application uses a centralized configuration object that can be modified in `index.js`:

```javascript
const CONFIG = {
    browser: {
        headless: false,           // Run in visible mode
        args: [...],              // Browser launch arguments
        viewport: {
            width: 1920,
            height: 1080
        }
    },
    screenshot: {
        defaultYPosition: 60,     // Default Y-axis position for screenshots
        width: 1920,              // Screenshot width
        height: 880,              // Screenshot height
        directory: 'screenshots'  // Directory to save screenshots
    },
    navigation: {
        defaultUrl: 'https://example.com',
        timeout: 30000            // Page load timeout in milliseconds
    }
};
```

## Screenshots

Screenshots are saved in the `screenshots/` directory with sequential numbering (e.g., `1.png`, `2.png`, etc.).

## API Functions

The following functions are exposed to the browser context:

### `setYPosition(newY)`
Sets the Y-axis position for screenshot clipping.

**Parameters:**
- `newY` (number): The new Y position (must be between 0 and viewport height)

**Validation:**
- Checks if input is a valid number
- Ensures the position is within viewport bounds

### `resetCounter()`
Resets the screenshot counter to 0.

### `captureScreenshot()`
Captures a screenshot with the current settings and saves it to the screenshots directory.

## Error Handling

The application includes comprehensive error handling:
- Try-catch blocks around all major operations
- Input validation for exposed functions
- Graceful error messages with severity levels
- Resource cleanup on shutdown

## Graceful Shutdown

The application handles browser disconnection gracefully:
- Listens for browser disconnect events
- Logs shutdown information
- Exits cleanly

## Development

### Adding Custom Login

Uncomment and modify the login section in `index.js`:

```javascript
await page.waitForSelector('#username');
await page.type('#username', '<username_here>');
await page.type('#password', '<password_here>');
await page.click('#login');
```

### Modifying Screenshot Settings

Adjust the `CONFIG` object at the top of `index.js` to customize:
- Screenshot dimensions
- Default Y position
- Output directory
- Browser viewport size

## Troubleshooting

### Browser doesn't launch
- Ensure all dependencies are installed: `npm install`
- Check if Chrome/Chromium is properly installed
- Try running with different browser args in the configuration

### Screenshots not saving
- Verify write permissions in the screenshots directory
- Check console for error messages
- Ensure the Y position is valid

### Keyboard shortcuts not working
- Make sure the browser window has focus
- Check browser console for JavaScript errors

## License

ISC

## Author

lourencobt

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.