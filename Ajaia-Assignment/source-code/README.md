# Draftly — Collaborative Document Editor

Draftly is a lightweight, full-stack document editor inspired by Google Docs. It demonstrates document creation, rich-text editing, persistence, file import, and user-to-user sharing in a deliberately scoped product slice.

## Core features

- Create, rename, edit, save, reopen, and delete documents
- Rich text: bold, italic, underline, headings, bullets, numbered lists, undo, and redo
- Import `.txt` or `.md` files as new editable documents (maximum 1 MB)
- Seeded account switcher for Alice, Bob, and Carol
- Owner/shared distinction in the dashboard
- Owner-controlled access grants and removals
- MongoDB persistence and server-side authorization checks
- Autosave with visible save state
- Validation, loading, empty, and error states
- Automated access-control tests with Vitest

## Stack

- Next.js 16 App Router and Route Handlers
- React 19 and TypeScript
- Tiptap rich-text editor
- MongoDB Atlas with Mongoose
- Plain CSS design system (no paid dependencies)
- Vitest
- Vercel deployment target

## Local setup

1. Install Node.js 20.9 or newer and clone the repository.
2. Install dependencies:

```bash
npm install
```

3. Copy the environment example:

```bash
cp .env.example .env.local
```

4. Add a MongoDB connection string to `.env.local`:

```env
MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@CLUSTER/draftly?retryWrites=true&w=majority
```

5. Start the development server:

```bash
npm run dev
```

6. Open `http://localhost:3000`.

## Test users

No passwords are required because authentication is intentionally mocked for the assessment.

| User | Email | Purpose |
|---|---|---|
| Alice Morgan | alice@example.com | Default owner |
| Bob Chen | bob@example.com | Sharing recipient |
| Carol Singh | carol@example.com | Unauthorized/shared-state demo |

Use the top-right account switcher. Create a document as Alice, share it with Bob, then switch to Bob to verify it appears under **Shared with you**.

## Scripts

```bash
npm run dev
npm run build
npm start
npm test
npm run lint
```

## Deployment to Vercel

1. Push `source-code` to GitHub.
2. Import the repository in Vercel.
3. Add `MONGODB_URI` under Project Settings → Environment Variables.
4. Deploy.
5. Set the live URL in the root-level `SUBMISSION.md`.

## Scope and limitations

- `.txt` and `.md` are imported as readable paragraphs; Markdown syntax is not fully parsed.
- Shared users currently receive edit access. Only owners can grant/remove access or delete documents.
- Seeded account switching replaces production authentication.
- Real-time cursors, comments, version history, and offline conflict resolution were intentionally excluded.
