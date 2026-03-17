# DevSwap Landing Page

## How to Run

### Method 1: Using the Batch File (Windows)
1. Double-click `start-server.bat`
2. Wait for the server to start
3. Open your browser and go to `http://localhost:3000/login.html`

### Method 2: Using Node.js
1. Open a terminal/command prompt in this directory
2. Run: `node server.js`
3. Open your browser and go to `http://localhost:3000/login.html`

### Method 3: Using npm
1. Open a terminal/command prompt in this directory
2. Run: `npm start`
3. Open your browser and go to `http://localhost:3000/login.html`

## Issues Fixed

- **CORS Error**: Fixed by running through a local server instead of opening files directly
- **Missing Functions**: Added `showFileMessage` function for notifications
- **Module Loading**: ES6 modules now work properly through the server

## Features

- Login/Signup with Firebase
- Social login (Google, GitHub)
- Multi-step signup process
- IDE-themed UI design
- Responsive layout
- Toast notifications

## Development

The server runs on port 3000 by default. Make sure this port is available before starting.

To stop the server, press `Ctrl+C` in the terminal where it's running.
