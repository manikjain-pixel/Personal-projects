# Architecture Note

## Product slice

Draftly is a lightweight shared document workspace. The implementation prioritizes a coherent end-to-end loop: choose a user, create or import a document, format content, autosave it, reopen it, share it, and verify access from another user's dashboard.

## Architecture

Browser
  ├─ Next.js dashboard and editor UI
  ├─ Tiptap rich-text document state
  └─ Seeded user switcher (mock authentication)
            │ x-user-id request header
            ▼
Next.js App Router Route Handlers
  ├─ Document CRUD
  ├─ Validation
  ├─ Owner/shared authorization
  └─ Sharing grants and removals
            │
            ▼
MongoDB Atlas through Mongoose
  └─ documents: title, HTML content, ownerId, sharedWith, timestamps

## Data model

Document {
  title: string;
  content: string;       // Tiptap-generated HTML
  ownerId: string;       // seeded user id
  sharedWith: string[];  // seeded user ids
  createdAt: Date;
  updatedAt: Date;
}

The user catalog is deliberately seeded in code because the assessment asks for a demonstrable sharing model, not production identity management.

## API surface

- `GET /api/documents`: list documents owned by or shared with the active user
- `POST /api/documents`: create or import a document
- `GET /api/documents/:id`: fetch a document after access validation
- `PATCH /api/documents/:id`: rename or save editor HTML
- `DELETE /api/documents/:id`: owner-only deletion
- `POST /api/documents/:id/share`: owner-only access grant
- `DELETE /api/documents/:id/share`: owner-only access removal

## Product priorities

1. Reliable creation, formatting, persistence, and reopen flow.
2. Sharing that can be demonstrated quickly without account setup.
3. Clear owned/shared information architecture.
4. Autosave and visible save state to make the editor feel product-ready.
5. Importing `.txt` and `.md` files as a relevant entry path.

## Deliberate scope cuts

- No production authentication or password handling.
- No real-time multi-cursor synchronization.
- No comments, suggestions, version history, or offline conflict resolution.
- Markdown is imported as readable text rather than fully parsed syntax.
- Shared access is a single editor role; the owner alone manages sharing and deletion.

These cuts keep authorization and the core document workflow dependable within the stated 4–6 hour constraint.

## Reliability and security choices

- Authorization is enforced in Route Handlers rather than only hidden in the UI.
- Document identifiers are validated before database access.
- Titles are trimmed, required, and capped at 120 characters.
- Uploads are restricted to `.txt`/`.md` and 1 MB.
- Mongoose connection caching avoids duplicate connections during development.
- The access-control policy is isolated in pure functions and covered by automated tests.

## Next 2–4 hours

1. Add real authentication using Auth.js and persist users.
2. Add view-only and edit sharing roles.
3. Parse Markdown faithfully and support `.docx` import.
4. Add version snapshots and restore.
5. Add Playwright tests covering create → share → switch user → reopen.
