# Chatbot setup

The chatbot uses the Gemini REST API from a server-side endpoint; the API key
is never sent to the browser.

## Local development

1. Copy `.env.example` to `.env.local`.
2. Put a newly generated Gemini key in `.env.local`:

   ```env
   GEMINI_API_KEY=your_new_key_here
   ```

3. Run the local server with Node.js 18 or newer:

   ```bash
   node dev-server.js
   ```

4. Open `http://127.0.0.1:3000/chatbot.html`.

`.env.local` is excluded from Git. Never commit or share it.

## Vercel deployment

1. Deploy this repository to Vercel.
2. In **Project Settings → Environment Variables**, add
   `GEMINI_API_KEY` with a newly created Google AI Studio key.
3. Redeploy after saving the environment variable.

Static-only preview servers such as VS Code Live Server or
`python -m http.server` cannot run `/api/chat`; use `node dev-server.js`
locally or deploy to Vercel.

The endpoint accepts a short conversation history, limits message sizes and
applies a best-effort per-instance rate limit. For production traffic, use a
shared rate limiter and provider spending limits.

Do not put the API key in HTML, JavaScript, or a committed `.env` file.
