# Learn 2.0 – Personal Learning System

## Goal
Keep the existing static GitHub Pages app and direct topic routes. Add orchestration instead of copying content.

## Phase 1 (this change)
- LearnBlock v1 generated from existing stable topic, chapter, learning-goal, exercise, card and exam IDs. Fields: id, type, title, goals, href, minutes, taskIds. The generated plan is not an official school curriculum.
- Learning path: orientation, chapters, interactive activities, flashcards, per-goal practice, games, examinations. Links retain existing renderers. Reading and exploration are explicitly self-marked. Exercise completion means all referenced exercises last answered correctly; card completion means all cards in box 3; exam completion means submitted, not passed.
- Recommendations prioritize last incorrect exercises or flashcards in box 1; otherwise first incomplete block. No claim of validated mastery.
- Dashboard filters ready topics by selected educational profile; shows latest exercise status, not an inferred grade. No fabricated learning time.
- Learner identities are browser-local aliases (not accounts). Existing data stays in legacy namespace; additional learners get separate storage for educational selection, exercises, cards, exams, Math-Tricks, drafts, migration flags and path marks. Theme remains shared. Reload on switch prevents in-flight writes from targeting another learner.
- No personal data in the repository; no external service.

## Roadmap
1. P1: release this foundation, verify on desktop/mobile and with old browser data.
2. P2: optional authored paths and prerequisites, explicit levels (guided / independent / transfer) with validated task references; pilot Pythagoras and Math-Tricks.
3. P2: dated attempt history and spaced repetition, optional daily 5-minute training and a local exam planner; prioritize understanding, not speed.
4. P3: verified Lehrplan 21 competency references with sources and explicit coverage gaps; no invented competency IDs. Content Studio with schema validation and human review.
5. P3: optional encrypted export/import of learner data and later authenticated synchronization only after a privacy/security design. No school administration features initially.

## Acceptance criteria
All old deep links, materials and topic features remain; existing local data is preserved; new profile starts empty; switching cannot mix records; planned topics do not appear as ready paths; recommendations distinguish wrong from unattempted; no progress shown as a grade or verified mastery; existing CI plus new path/profile tests pass.
