const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

// Configuration object for centralized settings
const CONFIG = {
    browser: {
        headless: false,
        args: ['--no-sandbox', '--disable-setuid-sandbox'],
        viewport: {
            width: 1920,
            height: 1080
        }
    },
    screenshot: {
        defaultYPosition: 60,
        width: 1920,
        height: 880,
        directory: 'screenshots'
    },
    navigation: {
        defaultUrl: 'https://example.com',
        timeout: 30000
    }
};

(async () => {
    let browser = null;
    let page = null;

    try {
        console.log('[INFO] Launching browser...');
        browser = await puppeteer.launch({
            headless: CONFIG.browser.headless,
            args: CONFIG.browser.args,
            defaultViewport: CONFIG.browser.viewport
        });

        console.log('[INFO] Creating new page...');
        page = await browser.newPage();
        
        // Create a folder for screenshots if it doesn't exist
        const screenshotDir = path.join(__dirname, CONFIG.screenshot.directory);
        if (!fs.existsSync(screenshotDir)) {
            console.log(`[INFO] Creating screenshot directory: ${screenshotDir}`);
            fs.mkdirSync(screenshotDir, { recursive: true });
        }
        
        let yPosition = CONFIG.screenshot.defaultYPosition;
        let counter = 0;

        // Expose a function to set the y position with validation
        await page.exposeFunction('setYPosition', (newY) => {
            try {
                // Input validation
                if (typeof newY !== 'number' || isNaN(newY)) {
                    console.error('[ERROR] Invalid Y position: must be a number');
                    return;
                }
                if (newY < 0 || newY > CONFIG.browser.viewport.height) {
                    console.error(`[ERROR] Y position out of bounds: ${newY}`);
                    return;
                }
                yPosition = newY;
                console.log(`[INFO] Y position updated to: ${yPosition}`);
            } catch (error) {
                console.error('[ERROR] Failed to set Y position:', error.message);
            }
        });

        // Expose a function to reset counter
        await page.exposeFunction('resetCounter', () => {
            try {
                counter = 0;
                console.log('[INFO] Counter reset to 0');
            } catch (error) {
                console.error('[ERROR] Failed to reset counter:', error.message);
            }
        });

        // Expose a function to capture screenshots
        await page.exposeFunction('captureScreenshot', async () => {
            try {
                counter++;
                const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
                const screenshotPath = path.join(screenshotDir, `${counter}.png`);
                
                await page.screenshot({ 
                    path: screenshotPath,
                    clip: {
                        x: 0,
                        y: yPosition,
                        width: CONFIG.screenshot.width,
                        height: CONFIG.screenshot.height
                    } 
                });
                
                console.log(`[SUCCESS] Screenshot ${counter} saved: ${screenshotPath}`);
            } catch (error) {
                console.error('[ERROR] Failed to capture screenshot:', error.message);
            }
        });

        // Add keyboard shortcuts and event listeners
        await page.evaluateOnNewDocument(() => {
            document.addEventListener('keydown', (event) => {
                try {
                    // Ctrl+S for screenshot
                    if (event.ctrlKey && event.key === 's') {
                        event.preventDefault();
                        window.captureScreenshot();
                    }
                    // Ctrl+R for reset counter
                    else if (event.ctrlKey && event.key === 'r') {
                        event.preventDefault();
                        window.resetCounter();
                    }
                } catch (error) {
                    console.error('[ERROR] Keyboard event handler failed:', error.message);
                }
            });

            // Keep existing click handler for backwards compatibility
            document.addEventListener('click', (event) => {
                try {
                    if (event.ctrlKey) {
                        window.captureScreenshot();
                    } else if (event.altKey) {
                        window.resetCounter();
                    }
                } catch (error) {
                    console.error('[ERROR] Click event handler failed:', error.message);
                }
            });
        });

        // Handle browser disconnect for graceful shutdown
        browser.on('disconnected', () => {
            console.log('[INFO] Browser disconnected. Shutting down gracefully...');
            process.exit(0);
        });

        // Open a page
        console.log(`[INFO] Navigating to ${CONFIG.navigation.defaultUrl}...`);
        await page.goto(CONFIG.navigation.defaultUrl, {
            waitUntil: 'networkidle2',
            timeout: CONFIG.navigation.timeout
        });

        // // Wait for the login form to be available and enter credentials
        // await page.waitForSelector('#username'); // Replace with the actual selector for the username field
        // await page.type('#username', '<username_here>'); // Replace with your actual username
        // await page.type('#password', '<password_here>'); // Replace with your actual password
        // await page.click('#login'); // Replace with the actual selector for the login button

        console.log('[SUCCESS] Puppeteer script is running...');
        console.log('[INFO] Keyboard shortcuts:');
        console.log('  - Ctrl+S: Take screenshot');
        console.log('  - Ctrl+R: Reset counter');
        console.log('  - Ctrl+Click: Take screenshot (legacy)');
        console.log('  - Alt+Click: Reset counter (legacy)');

    } catch (error) {
        console.error('[ERROR] An error occurred:', error.message);
        console.error('[ERROR] Stack trace:', error.stack);
    } finally {
        // Resource cleanup is intentionally minimal here since we want the browser to stay open
        // The browser.on('disconnected') handler will manage graceful shutdown
        if (process.env.AUTO_CLOSE === 'true' && browser) {
            console.log('[INFO] Auto-closing browser...');
            await browser.close();
        }
    }
})();
