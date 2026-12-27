<<<<<<< HEAD
# SmartBrief AI – Intelligent Text Summarizer

SmartBrief AI is a purpose-built text summarization web application created for university assignment AI-4. It accepts articles, study notes, paragraphs, and documents, then uses Groq's fast LLM inference to produce an accurate summary in the selected length and format.

The app is not a generic chatbot. The frontend sends source text to a secure Next.js API route, and the backend sends a carefully designed summarization prompt to Groq. The response is streamed to the browser in real time.

## Features

- Large text area with a live 15,000-character limit
- Short, Medium, and Detailed summary lengths
- Paragraph and Bullet Points output formats
- Generate Summary, Clear, Copy Summary, and Load Example actions
- Live streaming output
- Loading indicator and accessible status updates
- Empty, whitespace-only, malformed, and oversized input validation
- User-friendly authentication, rate-limit, network, and server errors
- Responsive two-column desktop layout and stacked mobile layout
- Server-side API key protection
- Professional white, blue, and purple SaaS interface

## Technology stack

- Next.js 16 App Router
- React 19
- TypeScript
- Tailwind CSS 4
- Official `groq-sdk`
- Groq LLM API
- Next.js API Routes
- Web `ReadableStream`
- Vercel deployment

## Architecture

### Frontend

- `app/page.tsx` renders the navigation, hero, summarizer, and footer.
- `components/Summarizer.tsx` contains all client-side state, validation, streaming display, loading, clear, example, and copy behavior.
- `app/globals.css` provides Tailwind setup and small global design styles.

### Backend

- `app/api/summarize/route.ts` accepts `POST` requests.
- It validates JSON, text length, summary length, and summary format again on the server.
- It reads `GROQ_API_KEY` and `GROQ_MODEL` only from server environment variables.
- It calls the official Groq SDK with streaming enabled.
- It converts Groq's async stream into a Web `ReadableStream` returned to the browser.

The frontend never receives or uses the API key. Do not use a `NEXT_PUBLIC_*` variable for secrets.

## Installation

Requirements:

- Node.js 20.9 or newer
- npm
- A Groq API key

From the project directory:

```bash
npm install
```

## Environment setup

Copy the example environment file:

```bash
cp .env.example .env.local
```

On Windows PowerShell, use:

```powershell
Copy-Item .env.example .env.local
```

Edit `.env.local`:

```env
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=llama-3.3-70b-versatile
```

The example model is `llama-3.3-70b-versatile`. If Groq deprecates that model, replace `GROQ_MODEL` with a currently supported equivalent from the Groq model list. Keep the key in `.env.local`; it is ignored by Git.

## Obtain a Groq API key

1. Visit `https://console.groq.com`.
2. Sign in or create an account.
3. Open the API Keys section.
4. Create a new key.
5. Copy the key into `.env.local` as `GROQ_API_KEY`.

Never commit a real key to GitHub or place it in frontend code.

## Run locally

Start the development server:

```bash
npm run dev
```

Open `http://localhost:3000`.

For a production-style local run:

```bash
npm run build
npm start
```

## How streaming works

1. The React component sends the source text and options to `/api/summarize`.
2. The API route validates the request and calls `groq.chat.completions.create()` with `stream: true`.
3. The route loops over Groq's async stream and writes each text chunk to a Web `ReadableStream`.
4. The browser reads the response with `response.body.getReader()`.
5. React updates the summary state for each chunk, so the output appears as it is generated.

This avoids waiting for the complete response before showing output.

## Testing

Run the project checks:

```bash
npm run lint
npm run typecheck
npm run build
```

The build command validates the production Next.js application and route types.

### API validation checks without a real key

With the development server running, use PowerShell to test malformed JSON:

```powershell
Invoke-RestMethod -Uri http://localhost:3000/api/summarize -Method Post -ContentType "application/json" -Body "{"
```

Test empty input:

```powershell
Invoke-RestMethod -Uri http://localhost:3000/api/summarize -Method Post -ContentType "application/json" -Body '{"text":"   ","length":"medium","format":"paragraph"}'
```

Both requests should return HTTP 400 validation errors. Without a real key, a valid request should return a server configuration error explaining that `GROQ_API_KEY` is missing.

Live AI generation cannot be verified until a valid Groq key is added. The UI loading state, streaming reader, copy behavior, and error display should be tested in a browser after adding a key.

## Push to GitHub

From the project directory:

```bash
git init
git add .
git commit -m "Build SmartBrief AI summarizer"
git branch -M main
git remote add origin <your-github-repository-url>
git push -u origin main
```

Before pushing, confirm `.env.local` is not listed by:

```bash
git status
```

Only `.env.example` should be committed.

## Deploy to Vercel

1. Push the project to GitHub.
2. Visit `https://vercel.com/new`.
3. Import the GitHub repository.
4. Keep the framework preset as Next.js.
5. Add environment variables:
   - `GROQ_API_KEY` = your Groq API key
   - `GROQ_MODEL` = `llama-3.3-70b-versatile`
6. Deploy.

Vercel will install dependencies, run the build, and host both the frontend and `/api/summarize` route.

## Assignment requirements checklist

- [x] Next.js App Router with React and TypeScript
- [x] Tailwind CSS responsive interface
- [x] Purpose-built text summarizer
- [x] Large text input and live character counter
- [x] 15,000-character maximum
- [x] Short, Medium, and Detailed options
- [x] Paragraph and Bullet Points options
- [x] Generate, Clear, Copy, and Load Example actions
- [x] Empty and whitespace-only rejection
- [x] Generate button disabled while processing
- [x] Visible loading state
- [x] Groq streaming API integration
- [x] Web ReadableStream response
- [x] Server-only `GROQ_API_KEY`
- [x] Backend validation and option checks
- [x] Source-grounded system prompt
- [x] Meaningful HTTP and frontend errors
- [x] Responsive mobile, tablet, and desktop layout
- [x] Accessible labels, keyboard focus, and status updates
- [x] Beginner-friendly README and `.env.example`
- [x] Vercel-ready build structure
=======
# AI_webapp
An AI-powered text summarization web application built with Next.js, React, TypeScript, Tailwind CSS, and Groq API. It provides real-time streaming summaries, customizable summary lengths, and a responsive user interface.
>>>>>>> 158babf9f81752eeeef18d20850dc7b6c5febf0a
