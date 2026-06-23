# HCCDP Practice

A mobile-first quiz app for practising the **Huawei Cloud Certified Developer Professional (HCCDP)** curriculum, built with Vite + React. Visual style adapted from the "Brain Buster" reference app, redesigned mobile-first.

## Three question banks

Pick a bank on the start screen:

- **Course Bank — 400 questions, 14 modules.** Drawn directly from the HCCDP course material (Architecture, Compute, Storage, Network, Database, Security, O&M, DR, Containers, etc.). Supports **both** Quiz and Flashcard modes.
- **Exam-Style Bank — 400 questions, 13 categories.** Original exam-style / scenario-based questions written to mirror Huawei's HCCDP format (single-answer, multiple-answer, true/false, and scenario case studies) and topic blueprint for cloud migration / solution architecture. **Flashcard-only**.
- **Services & Resources — 200 questions, 11 categories.** A harder, scenario-rich deep dive on every service and resource named across the papers — how each operates, its limits/specs, and when to choose it over alternatives. Supports **both** Quiz and Flashcard modes.

> The exam-style and services banks are authored to match the real exam's *format and topic coverage*; they do not reproduce Huawei's copyrighted live exam questions verbatim.

## Two practice modes

- **🃏 Flashcard mode** — answer one question at a time and see the correct answer **plus an explanation instantly** after each answer. No timer. Great for studying.
- **⏱️ Quiz mode** — a timed set (≈60 seconds per question, e.g. 50 min for a 50-question set). The quiz auto-submits when time runs out. You see your **score and a full answer review** at the end.

## Sets & topics

- Pick **All Topics** to get fixed sets of **50 questions** (8 sets covering all 400).
- Or pick any **single module** (e.g. *7. Cloud Security*) to practise just that topic.
- Best score per set (Quiz mode) is saved in your browser (`localStorage`).

Question types include single-answer and "select all that apply" (multiple-answer) questions. Each question shows its source module and an explanation.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
```

## Build

```bash
npm run build    # outputs to dist/
npm run preview  # preview the production build
```

## Deploy to Netlify

This folder is self-contained and ready to deploy.

**Option A — drag & drop:** run `npm run build`, then drag the generated `dist/` folder into the Netlify "Deploys" page.

**Option B — connect the repo:** push this folder to Git and point Netlify at it. The included `netlify.toml` already sets:

- Build command: `npm run build`
- Publish directory: `dist`
- SPA redirect: `/* → /index.html`

No environment variables or backend are required — all 400 questions are bundled in `src/data/questions.json`.

## Project structure

```
hccdp-practice/
├── index.html
├── netlify.toml
├── package.json
├── vite.config.js
├── public/favicon.svg
└── src/
    ├── App.jsx            # state machine (ready → active → finished)
    ├── App.css            # mobile-first theme
    ├── main.jsx
    ├── data/
    │   ├── questions.json         # Course Bank: 400 questions (14 modules)
    │   ├── examQuestions.json     # Exam-Style Bank: 400 questions (13 categories)
    │   ├── servicesQuestions.json # Services & Resources: 200 questions (11 categories)
    │   └── quizData.js            # banks, topics, set chunking, scoring helpers
    └── components/
        ├── Header.jsx
        ├── StartScreen.jsx
        ├── Progress.jsx
        ├── Question.jsx
        ├── Footer.jsx
        ├── Timer.jsx
        ├── NextQuestion.jsx
        └── Results.jsx
```
