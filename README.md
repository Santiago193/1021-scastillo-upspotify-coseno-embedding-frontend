# UPSpotify — Frontend

Angular frontend for **UPSpotify**, an intelligent music search and recommendation system built as a Machine Learning course project at Universidad Politécnica Salesiana.

## Features

- **Classic search** — TF-IDF + cosine similarity with BM25 scoring
- **AI search** — Gemini LLM embeddings for semantic understanding
- **Voice search** — Web Speech API for hands-free queries
- **Song player** — YouTube IFrame API for audio playback
- **Recommendations** — 3 similar songs per result, personalized by history

## Tech Stack

- Angular 22 (standalone components, signals)
- TypeScript
- YouTube IFrame API
- Web Speech API

## Getting Started

```bash
npm install
npm start
```

App runs at `http://localhost:4200`.

## Environment

Create `src/environments/environment.ts`:

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8000',
  useMock: false,
};
```

For production, update `src/environments/environment.prod.ts` with the deployed backend URL.

## Deploy

Configured for Netlify — see `netlify.toml`. Connect this repo to Netlify and it deploys automatically on every push to `main`.

## Backend

Backend repo: [UPSpotify-MachineLearning](https://github.com/NicoleParedes24/UPSpotify-MachineLearning)
