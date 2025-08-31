# Voice Command Shopping Assistant

A minimalist, mobile-friendly web app that lets you manage a shopping list with **voice commands**, smart suggestions, and voice-activated search.

## ✨ Features
- 🎙️ **Voice input** (add/remove/clear/read/search)
- 🗣️ **Multilingual** (English US/India, Hindi)
- 🧠 **Smart suggestions** (seasonal + substitutes)
- 🧾 **Shopping list** with categories, quantities, check-off UI
- 🔎 **Voice-activated search** with price/brand filters (mock backend)
- 🔊 **Voice read-out** of your current list
- 💾 **Local persistence** via `localStorage`
- 🎨 **Clean UI/UX** with Tailwind + Framer Motion

## 🧩 Tech
- Frontend: React + Vite + Tailwind + Framer Motion
- Backend: Node + Express (no external LLM required; simple heuristic NLP parser)
- No DB required.

## 🚀 Run Locally

> Prereqs: Node 18+ and npm

### 1) Start the backend
```bash
cd backend
npm install
npm start
# Backend at http://localhost:5000
```

### 2) Start the frontend
```bash
cd frontend
npm install
npm run dev
# Frontend at http://localhost:5173
```

Open http://localhost:5173 in **Chrome** (Web Speech API recommended).

## 🗣️ Example Voice Commands
- “Add two apples”
- “I need milk”
- “Remove bread”
- “Clear my list”
- “Read my list”
- “Find rice under 200”
- “Search toothpaste below 100 by Colgate”

## 🏗️ Structure
See folders `frontend/` and `backend/`. Frontend stores items in localStorage. Backend exposes:
- `POST /nlp/parse { text }` → `{ action, items, search_criteria }`
- `POST /search { criteria }` → `{ items: [...] }`
- `GET /suggestions` → `{ seasonal, substitutes }`

## 📦 Build
```bash
cd frontend
npm run build
npm run preview
```

## 📄 Approach (≤200 words)
The app is split into a React frontend and a small Express backend. The backend exposes a heuristic NLP parser that maps free‑form speech to structured actions (add/remove/clear/read/search) without external LLMs to keep setup simple and deterministic. A mock catalog powers the search API, and seasonal/substitute suggestions are returned from the backend. On the frontend, Web Speech API (webkitSpeechRecognition) captures voice commands, while SpeechSynthesis reads the list. Items are categorized via simple keyword rules and persisted to localStorage for a smooth offline experience. The UI emphasizes clarity and touch-friendly controls: a floating mic button, large list items with status toggles, and minimal dialogs for onboarding, language selection, and search results. Tailwind and Framer Motion provide a modern aesthetic with subtle motion cues.
