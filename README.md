# AI-Trader

> **Archived:** this repository is read-only and no longer maintained. You can still fork it.

AI-assisted trading web app built with React, Vite and the Gemini API.

**Live demo:** https://ai-trader-beta.vercel.app

## Run locally

Prerequisites: Node.js

1. `npm install`
2. Copy `.env.example` to `.env.local` and set `GEMINI_API_KEY`
3. `npm run dev`

## Deploy on Vercel

Set `GEMINI_API_KEY` in the project's environment variables. Only the server function `api/ai.ts` reads it, so the key is never part of the website's JavaScript. The function limits requests per visitor, but the hard limit is the quota on the key, so set one in Google AI Studio.
