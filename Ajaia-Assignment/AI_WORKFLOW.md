# AI-Native Workflow Note

## Tools used

- ChatGPT for scope decomposition, implementation scaffolding, review, and documentation.
- Github Copilot completion/refactoring to fix any bugs i found during developement.
- Writin test cases.

## Where AI materially accelerated the work

I used it write TypeScript structures, To generate initial editor toolbar and make sure the CSS/Styling used throughout the project is aligned. AI was also used to draft user Oriented documents.

## Output changed or rejected

I did not accept AI output as the final design by default. I changed or rejected:

- A full authentication implementation because seeded users provide a faster, clearer sharing demonstration within the timebox.
- Real-time collaboration scaffolding because it introduced disproportionate reliability risk.
- Client-only permission checks; access control was moved into server Route Handlers.
- Overly broad upload support; the product clearly limits imports to `.txt` and `.md`.
- Manual save-only UX; autosave with a visible state was added for a more coherent editor experience.
- Excess abstraction in the API layer; the final version keeps the code easy to inspect during review.

## Verification approach

- Reviewed every requirement against `SUBMISSION.md`.
- Tested the isolated access rules with Vitest.
- Checked TypeScript contracts across API and UI DTOs.
- Designed server-side checks for unauthorized reads, edits, sharing changes, and deletion.
- Added validation and error states for document loading, creation, upload, save, and sharing.
- Kept the architecture small enough for a reviewer to understand quickly.

## Human judgment retained

AI was used for speed, not product ownership. Scope cuts, permission semantics, editor UX, persistence strategy, and the final reviewer experience were selected deliberately and manually reviewed.
