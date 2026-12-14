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

## Phase 2a – differentiated training pilot

- Two training routes: `#/training/mathe-tricks` and `#/training/pythagoras`, reachable from their existing modules and the dashboard (Math-Challenge). Each has nine generator skills, three levels, six-task diagnostic, ten-task normal/mixed/review rounds and an optional five-minute limit (up to ten tasks).
- Numerical generators use independent formulas and explicit rounding. No new content replaces old tasks. Diagnostic recommendation uses two questions per level, starts at the first level with an error, and remains manually adjustable. It is not a formal placement test.
- Profile-scoped records: last 300 attempts, last 60 completed/ended sessions, skill review dates. Independent success schedules 1, 3, 7, 14 days; early practice does not advance the schedule; wrong or assisted resets to due now. Dates are skill-level recommendations, not mastery evidence. History is separate from legacy exercise progress; no double counting.
- Timed rounds are optional; ending or leaving does not mark unanswered tasks wrong. Answers are persisted immediately. Browser-only; no sync or external AI.
- Remaining Phase 2: exam planner, generic differentiated LearnBlocks per school goal, spaced review across the existing topic exercise banks and richer progress reporting.

## Phase 2b – local exam calendar and daily planner

- Profile-local exam CRUD, topic and optional goal scope, civil dates up to 180 days, shared daily budget (5–120 min) and manually entered already used time. Existing exam topics remain visible after education selection changes. No real calendar integration or notifications.
- Recomputed plans link to exact existing task IDs via the practice renderer, omit last-correct tasks, prioritize groups with recorded errors, include unfinished reading and one shortest full-topic mock only if the scope is full. Estimates: 2 min numeric/other task, 5 min open task, 3–5 min reading/recap. Mock stays indivisible. Earlier deadlines take precedence; each exam is scheduled independently within one shared capacity. No work is scheduled on or after its exam day. Unscheduled work is shown explicitly. Manual reading/recap completion counts estimated minutes today; actual exercise time must be entered by the learner. The plan is dynamic and not a fixed timetable or a competence measurement.
- Next: fächerübergreifendes Wiederholungssystem (existing exercise banks), validated curriculum mappings, richer progress reporting and Content Studio.

## Phase 2c – cross-subject learning evidence

- Ordinary practice attempts now preserve the existing ok/t fields and append evidence (independent, hint-assisted, self-assessed, wrong), due date, interval stage and last 12 attempts per task. No retroactive claim about historical correct answers. No exam or card results are converted into independent practice evidence. Open tasks remain explicitly self-assessed. Skipped questions do not create records.
- Intervals 1/3/7/14 days, advance only after a due independent success; wrong and hint-assisted answers are due immediately, self-assessed success after one day without advancing the independent streak. “Independent” means no in-app hint, not verified absence of external help.
- Review center groups existing exercise banks by topic and goal, shows seven evidence categories, provides exact batches of up to five due tasks, and links to pilot generators separately. Goals without linked exercises remain unassessed. Multiple goal links are deduplicated in topic totals. Profile storage and prior progress are preserved. No server, tracking or official mastery scores.
- Next: verified curriculum mapping, export/import, and richer reporting; review evidence for learning cards and exams can be added separately.

## Phase 3a – Curriculum Center

Curated AG Volksschule (August 2022) reference subset with 21 official competency-stage codes, source URLs and partial editorial mappings to eight existing topic packages and their stable goal IDs. Source checked 2026-12-14. Four selected reference stages remain unmapped; this is not a complete curriculum inventory. Subject/cycle filters and unmapped/planned topic lists are editorial tools, not individual competency assessments. Sek II requires separate curricula. Next: expand official reference inventory subject by subject and introduce authoring/validation of LearnBlocks; no generated or guessed official codes.

## Phase 3c – Content Studio v1

Structured browser editor for existing published topic files (not merged index metadata). Edit goals, cards, chapter text blocks, exercise questions/goal links/feedback, MC and numerical solutions, and exam title/time/notes. Append goals (except Pythagoras simulator-linked goals), cards, chapters, text blocks and MC/numerical exercises. Existing order and IDs are protected; complex blocks, media, special modules and exam tasks are retained. Drafts are local per profile and source file, including shared files. Stale source versions require explicit reset or export of the old draft. Local structure validation, JSON export, Git diff review, human approval and full CI form the publication workflow. No authentication or GitHub write credentials in the browser, no automatic publishing, no arbitrary HTML preview. New topic creation, full exercise-type editors, curriculum mapping editor and authored learning paths remain next steps. Browser validation cannot verify asset existence or subject correctness.

## Phase 3d – Learning Path Designer v1

Profile-local authored path per topic; build on existing stable LearnBlock references. Editable order, selected stations, estimated minutes, level labels (all / foundations / application / transfer), prerequisites restricted to earlier stations, optional exact exercise subset. The execution view honours prerequisites transitively and recommends the first available incomplete station. Existing progress is shared with the standard path; manual marks remain per original block. Direct topic access remains open; this is pedagogical guidance, not access control. Labels are not automatic placement or conditional branching. The automatic path stays default; published pilot paths for Pythagoras and atomic structure can be selected, and local paths saved/activated separately. JSON export/import with version/topic validation; publication by human review and CI through optional topic field lernPfad. Invalid/stale local or published references cannot execute; automatic path remains available. Existing exercise planning and review engines are unchanged. Next: richer curriculum inventory, new-package authoring, evidence-based parent view, safe profile backup.

## Phase 4a – Family dashboard and encrypted profile backup

Read-only family overview for individual browser-local profiles, upcoming exams and shared budget conflicts (reuses planner), task-level evidence, due reviews, bounded seven-day history and recent practice exam results. No cross-child ranking, official grades, tracking, or authentication. Separate profile activation explicitly switches and reloads the app. Backup v1 includes education selection, practice/card/exam records, review history, generated trainers, exam planner and custom paths. Excludes content studio/other editorial drafts, global theme, registry and unrelated profiles. AES-256-GCM with random 96-bit nonce and 128-bit salt, PBKDF2-SHA256 (310000 iterations), authenticated format context; browser Web Crypto requires secure context. Password 12–256 characters, no recovery. Validate allowed keys, nested structures, version, size and authentication before restore. Restore creates a new profile with a fresh namespace in one storage write; never overwrites existing profiles; quota errors fail without success message. No cloud sync, access protection for local profiles, or automatic backup. Future: privacy design for authenticated synchronization, separate backup of editorial drafts, UI usability testing.

## Phase 4b – Local Personal Learning Coach

Five rule-based views using the active profile snapshot and existing review/planning engines: Daily Coach prioritizes today's exam units, fills remaining estimated capacity with exact due tasks (without repeating a task already in today's plan), and offers one short starter when no exams or due work are allocated. Exam Coach reports scoped practice evidence and allocated/unallocated minutes, never predicts grades or readiness. Error Coach detects at least two recorded wrong attempts among the last 12 for a due task, links a matching learning chapter or goal and exact task; it cannot infer the cause. Learning Coach lists due goals and separate pilot-trainer recommendations. Parent Coach gives conditional support suggestions. No personal data leaves the browser, no LLM or chat, no external AI. Time budget remains manual, chapter completion remains in the original workflow. Stale/missing scope is flagged; review work is additional to the planner and not persisted as a second schedule. Further work: validated curriculum expansion, complete authoring, manual usability checks and privacy design before cloud/AI integration.

## Learn UX 2.0 – workspaces and responsive shell

Three route-derived workspaces: Learn (default topic catalog, personal dashboard, coach, exam planner, review, training hub), Family (overview, read-only learning evidence, profile management, backup), Studio (overview, curriculum, content studio, path designer, material). Canonical legacy hashes remain unchanged; new hubs are #/family, #/redaktion, #/profile and #/trainieren. Student dashboard prioritizes learning and quick profile switching rather than administration. Profile creation/rename moves to Family; authoring moves to Studio. Active workspace, aria-current and visible subnav follow the hash including direct links and browser history. Compact touch targets, horizontal subnav scrolling, responsive card grids, existing light/dark themes and print rules. No data migration or access control. Browser smoke tests cover desktop/tablet/mobile widths and workspace navigation; not a full accessibility audit or device lab.

## Learning missions v1 – motivational, not competitive

Optional daily target (3/5/8) per active profile, backed up with the profile. Counts distinct regular tasks attempted and distinct generated training skills per module per local calendar day, regardless of answer correctness; repeated attempts on the same task/skill do not increase the count. Review count is a subset of practice count (evidence of an earlier date), not an extra point. History is derived from existing bounded records, so older activity may be incomplete; no tracking of reading, flashcards, exams or games yet. Seven-day activity view, no streak penalties or leaderboards, no compulsory targets. Suggestions reuse the coach or exact existing practice routes, without creating another schedule. Current goal settings are local and can be changed freely. No external services or notifications.

## Learning Game Engine v1

Reusable untimed game modes: match (up to five text pairs), memory (up to four pairs), quiz (up to eight existing single-correct MC questions, original distractors and explanations). Require at least three suitable items; filter image-dependent prompts, excessive text, duplicate pair sides and ambiguous MC structure. No AI-generated distractors. Topic selection defaults to profile-compatible ready topics, all topics available optionally. Existing specialist games are retained. Completed rounds recorded in games:v1 (last 100, profile-local), included in encrypted backup; missions count distinct topics with a completed round once per calendar day, separate from ordinary exercises. No change to task evidence, Leitner boxes or grades. Future modes: word construction, timeline and domain simulations with dedicated content schemas and validation.

## Learning Game Engine v2 – Word Builder and Timeline Challenge

Word mode builds questions from the existing foreign-language vocabulary packages (merge identical German prompts and listed alternatives) and suitable language cloze tasks (all indexed blanks per question; max five; text answers only). NFC, apostrophe typography and repeated whitespace normalized; case, accents and spelling retained. Exact match against source alternatives; other correct answers may need editorial additions. Timeline uses optional topic.spielChronologie with id, date (year or ISO date), title and goal reference. Reject invalid dates, duplicates and ambiguous same-year precision. Up to six shuffled events; choose earliest remaining, reveal date only after correct placement. Initial two history banks contain 24 events based on existing learning goals. Both modes use the existing bounded round history, mission counting and encrypted backup. No changes to practice evidence or grades. Existing specialist games remain intact.

## Science Explorer v1

Standalone training route linked from the training hub and atom topic game menu. Two labs: editable schematic atom (p=1–18, n=0–24, e=0–18; Z=p, A=p+n, charge=p−e, simplified 2/8/8 filling); compact periodic table for periods 1–3 and groups 1, 2, 13–18. Free exploration and five generated tasks per lab linked to existing school goals 2, 5, 10, 11. Example isotope masses are integers, not average atomic weights. Model combinations need not be stable nuclei or typical ions. Flame colours are theoretical only. Correct completion (with retries) stores a bounded games:v1 science round, validated in encrypted backup and counted once per topic/day by missions. No changes to independent evidence or cards. Further labs: reactions, space and plants.

## Science Explorer v2 – Chemistry lab

Seven molecular composition examples and six curated symbolic reactions. Build atom counts (H/C/N/O), not molecular geometry or bonds. Reaction coefficients adjustable 1–8; compare element counts on both sides, distinguish balanced multiples from smallest integer ratios. Free exploration and five distinct sampled tasks per round; record completed rounds in games:v1 mode chemistry linked to prisma-chemische-reaktionen and integrate existing mission counts and backup. No physical experiments, synthesis instructions, or competence claims. Existing exercise banks and IDs unchanged.

## Space Explorer

Three modes with five tasks each, mapped to primary NMG Mission Weltraum goals 4, 5, 8, 11. Planet ordering is schematic; the existing solar system simulator remains linked. Moon phase fraction = (1−cos phase angle)/2 with eight discrete positions. Season geometry uses declination 0, ±23.5 degrees and theoretical sunrise/sunset without atmosphere; pole/equinox convention 12h and negative noon altitude means Sun below horizon. Four idealized seasonal positions; no current ephemeris, no eclipse simulator. Local game history mode space, bounded to 100, counted by missions and backed up. No grade or independent evidence.

## Plant Explorer

Four free exploration modes and five curated, shuffled missions each. Goal mappings: photosynthesis 7/8/10, osmosis 3, water 4/14, growth 7/9/11. Ordinal input levels 0–3; photosynthesis is a limiting-factor model, not net carbon assimilation; osmosis initial direction at equal pressure and impermeable solute; water demand/transport simplified by minima, not a hydraulic simulation; growth compares fixed high-resource reference A with adjustable B over 0–14 days, arbitrary potential points, not biomass or height. Changing conditions recalculates the entire interval. All missions refer to a resettable initial scenario, allow retries, save a completed five-task round in bounded profile-local games:v1 and backup. No change to independent evidence.

## Physics Explorer v1

Three models for existing Prisma 2 topic 15 goals 4, 6 and 7. Reflection angle equals incidence angle; refraction uses Snell's law for approximate refractive indices 1, 1.33 and 1.5 and detects total internal reflection. Sound is a normalized 10 ms temporal pressure waveform (not a spatial transverse wave); vacuum has no propagation, amplitude is relative, no audio output. Three banks of five curated missions. Profile-local game rounds and backup validation. Mechanics, lenses and electricity remain open. No changes to regular task evidence.

## Geo Explorer v1

Three modes: coordinate placement on existing equirectangular Natural Earth map, continent/ocean recognition using representative interior points (seven-continent/five-ocean convention), and UTC offset arithmetic with previous/next-day rollover. The existing civilTimeState and timeOffsetLabel functions provide example legal local times on 15 January and July 2026, not live times. Coordinate and world rounds use standalone supplementary topic geo-grundlagen; time rounds reference existing RZG goal 4 in rzg-sonnensystem-erde-9. Both use profile-local games:v1 history, mission deduplication and encrypted backup. No political boundaries, climate or regional atlas quizzes yet; no formal curriculum mapping for supplementary geography. Coordinates use a 15-degree grid; map selection snaps to grid. No independent evidence or grades.

### Geo Explorer: Klima und Vegetation

Neun redaktionelle Landschaftsbeispiele, freie Erkundung und fünf Zuordnungen pro Runde. Bestehende Natural-Earth-Karte mit repräsentativen Punkten, keine flächendeckende oder aktuelle Klimakarte. Klima- und Vegetationsgrenzen sind nicht identisch; Niederschlag, Höhenlage, Boden und Meeresströmungen beeinflussen die Vegetation. Beispiele orientiert an [Planet Schule: Vegetationszonen](https://live-origin.planet-schule.de/schwerpunkt/die-erde/luft-vegetationszonen-flora-vom-regenwald-bis-tundra-100.html) und [Diercke: Ökozonen](https://schule.diercke.de/content/erde-kozonen-978-3-14-100919-4-242-1-1). Dieselbe lokale Spielhistorie wie die Geo-Grundlagen.
