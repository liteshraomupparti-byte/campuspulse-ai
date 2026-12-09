# Security Policy

## Secret Management

- All AI provider credentials (`GROQ_API_KEY`, `GOOGLE_AI_API_KEY`, `OPENROUTER_API_KEY`) are loaded exclusively on the server (`server/aiService.ts` and Vercel Serverless Functions under `api/`).
- No API keys are ever prefixed with `VITE_` or bundled into browser JavaScript.
- Automated CI checks verify that `dist/` contains zero key patterns on every commit and pull request.

## Reporting a Vulnerability

If you discover a security vulnerability, please open a private security advisory on GitHub rather than posting credentials or exploits in public issues.
