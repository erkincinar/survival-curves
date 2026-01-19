import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.js';

// Global Error Handler for startup issues
window.addEventListener('error', (event) => {
    const errorDisplay = document.getElementById('error-display') || document.createElement('div');
    errorDisplay.id = 'error-display';
    errorDisplay.style.cssText = 'position:fixed; top:0; left:0; width:100%; height:100%; background:white; color:red; padding:20px; z-index:9999; font-family:monospace; white-space:pre-wrap; overflow:auto;';
    errorDisplay.textContent += `Error: ${event.message}\nAt: ${event.filename}:${event.lineno}:${event.colno}\n\n`;
    document.body.appendChild(errorDisplay);
});

document.addEventListener('DOMContentLoaded', () => {
    try {
        const rootElement = document.getElementById('root');
        if (rootElement) {
            const root = createRoot(rootElement);
            // Verify React.createElement is available
            if (!React || !React.createElement) {
                throw new Error("React is not loaded correctly. React.createElement is undefined.");
            }
            root.render(React.createElement(App));
        } else {
            console.error('Root element not found');
            throw new Error("Root element with id 'root' not found in index.html");
        }
    } catch (e) {
        console.error("Mounting error:", e);
        const errorDisplay = document.getElementById('error-display') || document.createElement('div');
        errorDisplay.id = 'error-display';
        errorDisplay.style.cssText = 'position:fixed; top:0; left:0; width:100%; height:100%; background:white; color:red; padding:20px; z-index:9999; font-family:monospace; white-space:pre-wrap; overflow:auto;';
        errorDisplay.textContent = `Mounting Error: ${e.message}\n${e.stack}`;
        document.body.appendChild(errorDisplay);
    }
});
