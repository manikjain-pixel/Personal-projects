# Form Studio — Google Forms practice clone

This folder is a complete application overlay for an existing Next.js App Router project.
It keeps UI, API routes, validation, services, repositories, and database models separate.

## Included functionality

- Username-based form ownership without login.
- Manual form builder with short text, paragraph, multiple choice, checkbox, and dropdown questions.
- Draft and published forms.
- Public links at `/form/[id]`.
- Email collection settings.
- Allow repeated submissions or limit responses to one per email.
- Existing forms dashboard with response counts.
- Edit, publish, delete, copy-link, and response-viewing flows.
- AI-ready endpoint that can create a form or add fields to an existing form.
- Optional redirect context: `username`, `prompt`, `sourceApp`, and `externalUserId`.

## Install

Copy the `app` folder into the root of your existing Next.js project, replacing the generated demo files when prompted.
Then install Mongoose:

```bash
npm install mongoose
```

Copy the environment example:

```bash
cp .env.local.example .env.local
```

Fill in the MongoDB password. Do not keep `{}` or `<PASSWORD>` in the final URI.
The project reuses the existing Atlas cluster but writes into the `google_forms` database.

Start the app:

```bash
npm run dev
```

## Where each concern lives

- `app/components` — browser UI only. Components call HTTP endpoints and never import database models.
- `app/api` — thin route handlers for request parsing and response formatting.
- `app/services` — application use cases shared by manual UI and AI commands.
- `app/validation` — normalization and business-rule validation.
- `app/repositories` — MongoDB queries only.
- `app/models` — Mongoose schemas and indexes.
- `app/types` — shared API, form, and AI command contracts.
- `app/lib` — database connection, HTTP helpers, client fetch wrapper, and common errors.

Common future changes:

- Add a question type in `app/types/form.ts`, `app/models/Form.ts`, `app/validation/form.validation.ts`, `QuestionEditor.tsx`, and `PublicForm.tsx`.
- Change duplicate-response rules in `app/services/response.service.ts` and `app/validation/response.validation.ts`.
- Change the LLM provider or prompt in `app/services/ai-form.service.ts`.
- Add authentication by replacing the `createdBy` request value with a server-derived user ID inside the service and repository filters.

## Routes

- `/` — username entry.
- `/forms/new?username=Manik` — manual form builder.
- `/forms?username=Manik` — existing forms.
- `/forms/[id]/edit?username=Manik` — edit a form.
- `/forms/[id]/responses?username=Manik` — view responses.
- `/form/[id]` — public published form.

Future portfolio redirect example:

```text
https://your-form-domain.com/forms/new?username=Manik&prompt=Create%20a%20customer%20feedback%20form&sourceApp=portfolio&externalUserId=user-123
```

The prompt is prefilled in the AI panel. It is not automatically executed, which avoids accidental form creation during redirects.

## AI provider

The AI endpoint uses an OpenAI-compatible `/chat/completions` API. Configure:

```env
AI_BASE_URL=https://integrate.api.nvidia.com/v1
AI_API_KEY=your-key
AI_MODEL=meta/llama-3.3-70b-instruct
```

The LLM never writes to MongoDB. It produces a structured command that is validated and passed through the same form service used by the UI.

## Security note

Username ownership is intentionally suitable only for practice. Before production use, replace it with authentication and server-derived user IDs.