# Dolphin Local Chat

A local ChatGPT-style frontend for `dolphin-llama3` through Ollama.

## Launch

1. Start the model:

   ```bash
   ollama run dolphin-llama3
   ```

2. Double-click `Dolphin Local Chat.app`, or run:

   ```bash
   npm run dev
   ```

3. Open:

   ```text
   http://127.0.0.1:3001
   ```

## Files

- `server/index.js` proxies chat requests to Ollama.
- `public/index.html` contains the app shell.
- `public/app.js` handles the chat behavior.
- `public/styles.css` contains the visual design.
