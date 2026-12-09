# Contributing to CampusPulse AI

We welcome pull requests, UI refinements, accessibility improvements, and new document parsers!

## Development Setup

```bash
git clone https://github.com/liteshraomupparti-byte/campuspulse-ai.git
cd campuspulse-ai
npm install
cp .env.example .env
# Add at least one server-side AI key in .env
npm run dev
```

## Pull Request Checklist

- Keep all AI provider API keys strictly server-side (`.env` without `VITE_` prefixes).
- Run `npm run build` and confirm zero TypeScript errors and zero bundle warnings.
- Verify responsive layouts across mobile (`390px`), tablet (`768px`), and desktop (`1440px`).
- Follow the design tokens documented in [DESIGN.md](./DESIGN.md).
