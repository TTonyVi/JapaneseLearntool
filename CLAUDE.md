# CLAUDE.md — Japanese Vocabulary Trainer (JLPT N2)

## 1. Project goal

Build a simple, reliable vocabulary-learning app for a Vietnamese learner preparing for JLPT N2.

The user enters one or more Japanese words (including mixed kanji + hiragana words such as 染みる). The app creates a quiz for each word, asks one question at a time, explains each answer in Vietnamese, saves learning progress, and schedules reviews.

The interface should be easy to use without needing to scroll through a long chat. Prioritize correctness, clarity, maintainability, and a smooth desktop experience.

## 2. Before coding

- Inspect the existing project and its files before changing anything.
- If the folder is empty, initialize the project.
- Explain the implementation plan briefly, then implement in small, testable phases.
- Do not overwrite or delete existing user files without permission.
- Keep the app runnable after each phase.
- Use Vietnamese for the UI and explanations. Japanese examples should use natural Japanese.
- Keep code readable and modular; avoid unnecessary abstractions and dependencies.

## 3. Suggested technology

- React + TypeScript + Vite.
- Responsive web app that runs locally in a browser on Windows.
- IndexedDB for persistent local data; a small wrapper library is acceptable if it materially simplifies safe storage.
- No login, cloud backend, or paid service is required for the initial version.
- Keep the architecture ready for an optional AI content provider later.
- Do not package a Windows `.exe` until the browser version works reliably and the user asks for packaging.

## 4. Main workflow

1. User enters one or more Japanese vocabulary items.
2. Validate input, trim whitespace, and identify duplicates without silently overwriting existing records.
3. Generate five question types for each word.
4. Review generated content before saving when AI generation is enabled.
5. Mix questions from all entered words into one shuffled quiz; do not group all questions by word.
6. Display one question at a time with progress, such as `7 / 15`.
7. Do not reveal the answer before the user selects an option.
8. After the answer, show whether it is correct, then show the correct answer and the explanation.
9. Save the result and update the word's review status.
10. Allow the user to continue, quit safely, or resume an unfinished session if practical.

## 5. Five question types per vocabulary item

Create exactly five questions per word when enough reliable information is available:

1. **Vietnamese meaning** — choose the best meaning.
2. **Kanji / Hán Việt** — ask about a relevant kanji's Sino-Vietnamese reading or meaning when applicable. Do not pretend that the Hán Việt reading of one kanji is the full meaning of the Japanese word.
3. **Hiragana reading** — choose the correct reading.
4. **Fill in the blank** — complete a natural Japanese sentence using the target word.
5. **Usage and context** — choose the situation or sentence in which the word is used naturally.

Avoid creating a question whose answer depends on an ambiguous or unverified reading. If a question type is not applicable or cannot be generated reliably, explain that and let the user regenerate or skip that question rather than inventing information.

## 6. JLPT N2 focus

- The learner has passed JLPT N3 and is preparing for JLPT N2.
- Prioritize vocabulary, grammar, collocations, and expressions useful for N2 preparation.
- Use natural example sentences that are generally around N2 difficulty, including contexts such as work, daily life, news, education, society, and formal conversations.
- Use N2 grammar where it fits naturally; do not force difficult grammar into every sentence.
- Keep the target word's JLPT level separate from the difficulty of the example sentence.
- Do not claim a word or grammar pattern is N2 unless the level is reasonably supported. If uncertain, mark the level as unverified.
- Include plausible distractors that are easy to confuse with the correct answer.
- Vary the position of the correct option. Do not make the answer pattern predictable.
- Include both exam-oriented questions and natural-use questions.

Provide two learning modes:
- **JLPT N2 mode:** focuses on exam-style meaning, reading, collocation, and context.
- **Practical usage mode:** focuses on natural sentences and real-life situations that help the learner use the word in conversation.

## 7. Explanation after every answer

Every answer must trigger an explanation. Never show only “correct” or “incorrect.”

Show:
- Correct / incorrect status.
- Correct option and the target word.
- Vietnamese meaning.
- Hiragana reading.
- Hán Việt reading for relevant kanji, when applicable, with a short note if it does not directly represent the whole word's meaning.
- A natural Vietnamese translation of the example sentence.
- A concise explanation of nuance, collocation, grammar, or usage.
- If the answer is wrong, explain briefly why the selected option is wrong.
- Relevant N2 grammar or vocabulary notes when they appear in the sentence.

Keep explanations concise and readable. Avoid dumping a large dictionary entry after every answer.

## 8. Question randomization

- When multiple words are entered, combine all generated questions into one shuffled set.
- Example: 3 words × 5 questions = 15 questions in one mixed quiz, not three separate groups of five.
- Generate the complete set first, then shuffle it using an unbiased Fisher–Yates shuffle.
- Avoid asking about the same word in consecutive questions where possible. Ideally, do not repeat a word within a five-question window when the number of words makes this possible.
- For review sessions, mix due words and previously incorrect words rather than following vocabulary-list order.
- Save the session's question order so refreshing or resuming the session does not unexpectedly reshuffle it.
- Create a new shuffled order for a new session.
- Show progress, answered count, score, and remaining questions.

## 9. Vocabulary management

Users should be able to:
- Add one word or paste multiple words, one per line or separated by common delimiters.
- Search and filter saved words.
- Edit a word and its reading, meaning, example, and notes.
- Delete a word after confirmation.
- Mark a word as a favorite.
- See each word's status: new, learning, mastered, or due for review.
- View correct/incorrect history and the next review date.
- Avoid accidental duplicates; offer to open or update an existing entry instead of silently replacing it.

## 10. Review scheduling and statistics

- Save quiz attempts, accuracy, last reviewed date, and next review date.
- Prioritize words answered incorrectly and words whose review is due.
- Implement a simple, documented review schedule first; do not claim that it is scientifically optimal.
- Keep review scheduling deterministic and testable.
- Provide a dashboard with totals for saved words, new words, learning words, mastered words, due words, and recent accuracy.
- Allow the user to review incorrect answers and practice them again.

## 11. Persistence, backup, and privacy

- Data must persist after page reloads and browser restarts.
- Use IndexedDB or another suitable local persistent store; do not rely only on in-memory state.
- Add JSON export and import for vocabulary, quiz history, and review data.
- Validate imported JSON and show a useful error for invalid files.
- Make import behavior explicit: merge or replace, with confirmation before destructive replacement.
- Do not transmit the user's vocabulary or results anywhere unless the user explicitly enables a feature that requires it.
- Never store API keys in frontend source code, localStorage, exported vocabulary data, or Git.

## 12. Optional AI content generation

The core app must work without an AI API key. Basic quiz navigation, grading, randomization, storage, review scheduling, and statistics must work locally.

If AI generation is implemented:
- Put provider-specific code behind a small interface so providers can be changed later.
- Prefer structured JSON output and validate every field before using it.
- Generate and save content once per word, then reuse the cached content. Do not call an AI API on every quiz question.
- Provide a sample/demo mode when no API key is configured.
- Allow the user to edit generated readings, meanings, kanji notes, and example sentences before saving.
- Mark uncertain readings, JLPT levels, or Hán Việt notes as unverified instead of presenting guesses as facts.
- Do not fabricate citations or claim that AI-generated content is officially from JLPT.
- If using an API that requires a secret key, use a local backend/server-side environment variable and a `.env` file excluded by `.gitignore`. Never expose the secret key in browser code.
- Explain that Claude Code helps write the app but does not automatically grant the finished app free access to Claude or another model API. API access may have separate quotas or costs.
- Keep a manual-edit path so the app remains useful if AI is unavailable.

## 13. UI and accessibility

- Clean, uncluttered interface; optimize for desktop first but support mobile widths.
- Use readable Japanese fonts and ensure Japanese characters render correctly.
- One question per screen/card, with large, clear answer choices.
- Do not reveal the correct answer until an option is selected.
- After answering, provide a clear “Next question” action.
- Provide keyboard support where practical and visible focus states.
- Show confirmation before destructive actions.
- Display helpful empty states and error messages in Vietnamese.
- Do not add decorative charts or animations that make studying slower.

## 14. Testing and quality

- Add tests for scoring, question shuffling, duplicate handling, import validation, and review scheduling.
- Test that a multi-word quiz is genuinely mixed and that saved question order survives refresh/resume.
- Test that explanations appear for both correct and incorrect answers.
- Test that data remains after reload.
- Test edge cases: empty input, duplicate words, invalid import, missing optional AI configuration, and incomplete question content.
- Run lint, type checks, and tests before declaring a phase complete.
- Do not claim tests passed unless they were actually run.
- Keep a short README with setup and run commands, data-backup instructions, and known limitations.

## 15. Implementation order

Build in small phases:

1. Project scaffold and basic UI.
2. Manual vocabulary entry and local storage.
3. Quiz generation using editable sample/manual content, one question at a time.
4. Mixed randomization and answer explanations.
5. Review scheduling, history, and dashboard.
6. JSON export/import.
7. Tests, error handling, and README.
8. Optional AI content generation only after the non-AI app is stable.
9. Optional Windows executable packaging only if requested.

After each phase:
- Summarize what changed in Vietnamese.
- List the commands actually run and whether they succeeded.
- State any known limitations.
- Keep the app runnable before moving to the next phase.

## 16. Working style

- Ask a question only when a missing decision blocks progress; otherwise use sensible defaults and proceed.
- Before installing a dependency, explain briefly why it is needed if it is not obvious.
- Do not rewrite the whole project to make a small change.
- Do not hide errors or silently discard user data.
- Prefer simple, reliable solutions over premature optimization.


## 17. Gemini API integration — free-first, generate once and cache

The app should use **Google Gemini API** as the initial AI provider, with a free-first approach that accepts usage limits. Keep the provider layer modular so another provider can be added later without rewriting quiz logic.

### Architecture and security

- Do not call Gemini directly from browser/frontend code with a secret API key.
- Use a small local backend/API server as the only component that calls Gemini.
- Read the key from a server-side environment variable such as `GEMINI_API_KEY`.
- Keep `.env` out of version control using `.gitignore`; provide `.env.example` with placeholders only.
- Never print the key in logs, error messages, browser responses, screenshots, or exported data.
- Never ask the user to paste their API key into source files or commit it to Git.
- Document where the user obtains a Gemini API key and how to configure it locally. Do not assume a free quota is guaranteed; quotas, model availability, and pricing can change.
- Add basic request validation, sensible timeouts, error handling, and a limit on batch size. Avoid automatic infinite retries.
- Since the app is local-first, bind the backend to localhost by default. Do not expose it publicly without explicit user approval and additional security review.

### Generate content once and cache it

- When the user adds vocabulary, send a batch request to Gemini to generate the learning content for all newly added words where practical.
- Validate the request and response, then save approved content to the local database.
- Reuse saved content during quizzes and review sessions. **Do not call Gemini for every question or every attempt.**
- If content already exists for a word, reuse it unless the user explicitly chooses “Regenerate with AI.”
- Regeneration must show that existing content may be replaced and should preserve quiz history and review statistics.
- Allow regeneration for one word at a time as well as for a selected batch, while respecting rate limits.
- Keep cached content available offline. AI is required for generating or regenerating new content, not for taking quizzes with already saved content.

### Structured JSON output and validation

Request structured JSON from Gemini. Treat model output as untrusted input and validate it in application code before saving or rendering it.

For each vocabulary item, the structured content should include fields equivalent to:
- `word`
- `readingHiragana`
- `vietnameseMeaning`
- `kanjiNotes` (an array; each note identifies the kanji and gives a qualified Hán Việt reading/meaning where applicable)
- `jlptLevel` and `jlptLevelVerified` (do not imply official JLPT verification)
- `exampleSentenceJa`
- `exampleSentenceVi`
- `usageNoteVi`
- `questions` (five question objects, one per required question type)
- `generationStatus` (for example: `generated`, `needs_review`, or `manual`)

Each question object should have:
- a stable question type identifier
- question text
- answer options with stable IDs
- correct option ID
- a concise explanation in Vietnamese
- optional sentence/context and Vietnamese translation when relevant

Validation requirements:
- Parse JSON safely; never use `eval` or execute model output.
- Validate required fields, data types, option count, unique option IDs, and that the correct option ID exists.
- Ensure each expected question type appears once per word.
- Check for empty strings, duplicate options, malformed Japanese content, and inconsistent word identifiers.
- Reject invalid responses or request one bounded repair attempt; never retry indefinitely.
- Do not save a partially invalid quiz as if it were complete. If repair fails, use fallback mode and tell the user which word needs attention.
- Escape content safely when rendering it in the UI.
- Keep validation logic independent from the Gemini-specific code and cover it with tests.

### AI content editing and verification

- Before saving newly generated content, provide a review/edit screen.
- Let the user edit the reading, Vietnamese meaning, Hán Việt notes, example sentence, translation, usage note, options, correct answer, and explanation.
- Clearly mark uncertain JLPT levels, readings, and Hán Việt notes as `needs_review` rather than presenting them as facts.
- The learner's manual edits take precedence over generated content.
- Track whether content is AI-generated or manually edited, and store a content version/update timestamp.
- Do not claim generated vocabulary or questions are officially endorsed by JLPT.
- Never fabricate source citations or claim a level is certain without reliable support.

### Fallback behavior when Gemini fails

Handle missing API key, network errors, quota/rate limits, timeouts, invalid JSON, and provider errors gracefully.

- Show a clear Vietnamese message that AI generation is currently unavailable and explain the likely next step without exposing secrets or raw internal stack traces.
- Keep all previously saved vocabulary, generated questions, quiz history, and review schedules usable.
- Provide a retry action the user must initiate; avoid repeated background calls.
- Let the user enter or edit content manually.
- Provide a small sample/demo dataset so the app can be explored before API setup.
- If a batch partially succeeds, save only fully validated items and clearly identify the items that need regeneration or manual entry.
- Do not fabricate AI-generated questions as a fallback. Use saved cached content, sample content clearly labeled as demo, or a manual-entry workflow.
- Never delete cached content merely because a refresh or regeneration failed.

### Cost and rate-limit controls

- Prefer the currently suitable Gemini model available to the user's account, but keep the model name configurable rather than hard-coded across the app.
- Check current model and quota documentation during setup; do not promise unlimited or permanently free use.
- Generate in batches when appropriate, cap batch size, and show estimated/request usage where feasible.
- Cache successful results and avoid duplicate requests for identical unchanged input.
- Store provider/model metadata for debugging, but never store the API key in the database.
- Add a user-triggered “Regenerate with AI” action and avoid regeneration automatically after every edit.

### Setup and acceptance criteria

Document the exact local setup steps in the README:
1. Install project dependencies.
2. Configure a server-side `GEMINI_API_KEY` in a local `.env` file.
3. Start the local backend and frontend.
4. Verify the API key is not exposed in browser bundles or network responses.
5. Try one word, then multiple words, and confirm results are cached and reused.
6. Test missing key, quota/rate-limit error, timeout, invalid JSON, and manual fallback.

Do not declare this integration complete until tests confirm:
- valid JSON is accepted and malformed JSON is rejected safely;
- every saved word has the expected question types or is clearly marked incomplete;
- the correct option ID always points to an available option;
- repeated quiz attempts use cached content and do not call Gemini again;
- edits persist and survive reload;
- API failures never erase existing data or reveal the key;
- the app remains usable with no API key configured.
