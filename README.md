# TechVerse

An interactive, visual way to learn AI and technology. Instead of reading definitions, you change inputs, run simulations and watch what happens.

**Live demo:** https://yogithakakkala.github.io/TechVerse/

## What's inside

- 100+ topics across AI, machine learning, deep learning, generative AI, backend, databases, frontend, cloud/DevOps and data
- 25 interactive simulators, including an editable neural network, tokenizer, RAG pipeline, API sandbox, SQL playground, k-means and Q-learning
- Every topic follows the same structure: understand, visualize, internals, workflow, lab, real-world use, compare, practice, check and project
- Progress tracking, bookmarks, learning paths and a JavaScript playground that runs in a Web Worker
- Mobile-first, dark UI, tested at 390px width

All simulations are labelled as simulations. No paid APIs are used.

## Tech

React, TypeScript, Vite, Tailwind CSS v4, Vitest. Optional progress API with Fastify and SQLite.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # engine, content and API checks
npm run build      # single self-contained file in dist/index.html
npm run server     # optional progress API (Node 22.13+), port 3001
```

To sync progress through the API, start it and run the app with `VITE_API_URL=http://localhost:3001`.
The API identifies a browser by a random id and has no accounts; add authentication before exposing it.

## Project layout

- `src/content/text/` lessons as plain text, `src/content/deep/` deep dives
- `src/engine/` neural network, gradient descent and other simulation logic
- `src/labs/` simulators, `src/visuals/` diagrams and the node canvas
- See `docs/ARCHITECTURE.md`

## Deploy

Pushing to `main` runs the tests, builds the app and publishes it to GitHub Pages (`.github/workflows/deploy.yml`).
