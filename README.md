# VibeCode Studio — Complete Full-Stack AI Code Editor

A full-stack, browser-based AI code editor built with **HTML5, CSS3, Vanilla JavaScript, Node.js, Express, MongoDB (optional Guest Mode), and Google Gemini API (`gemini-3.5-flash-lite`)**.

## Features
- **Split-Screen AI IDE**: AI Vibe Assistant sidebar + 3-tab Code Editor (`index.html`, `style.css`, `script.js`) + Live Sandboxed Preview (`iframe`).
- **Iterative AI Editing**: Describe new apps or ask for targeted edits to your current code.
- **Runtime Error Capture & 1-Click AI Auto-Fix**: Errors inside the preview iframe trigger an instant banner with a **Fix with AI** button connected to `/api/ai/fix`.
- **Viewport Switcher & Console Drawer**: Preview in Desktop, Tablet (768px), or Mobile (390px) and inspect `console.log` / `console.error` output.
- **Undo / Redo Version Snapshots**: Step backward or forward across manual and AI edits.
- **Zero-Dependency Export ZIP**: Download your generated app as a ready-to-run `.zip` file (`index.html`, `style.css`, `script.js`, `README.md`).
- **Guest Mode + MongoDB Cloud Mode**: Works immediately with browser `localStorage`; add `MONGO_URI` in `.env` anytime to enable JWT Sign In / Register and cloud project sync.

## Option 1: Fastest Way (Use with your ALREADY RUNNING Backend!)
If your backend is already running on `http://localhost:5000`:
1. Open the `frontend/` folder.
2. Double-click **`index.html`** (or open with VS Code **Live Server**).
3. Top-right status pill will turn **green** (`Connected • gemini-2.5-flash`). Start vibing!

## Option 2: Run the Complete Unified Stack (Frontend + Backend Together)
1. Open CMD inside `vibecode-studio-complete/backend`.
2. Copy your existing `.env` file into `backend/` (or run `copy .env.example .env` and paste your `GEMINI_API_KEY` and `JWT_SECRET`).
3. Install & run:
   ```cmd
   npm install
   npm test
   npm run dev
   ```
4. Open **`http://localhost:5000`** in Chrome/Edge — the complete VibeCode Studio frontend loads directly from Express!

## Automated Tests
Run `npm test` inside `backend/` to execute the built-in Node.js integration test suite (`tests/api.test.js`), verifying health check, frontend static serving, input validation, JSON parsing, auth protection, and 404 handling.
