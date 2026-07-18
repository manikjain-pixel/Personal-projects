import { AppError } from "@/app/lib/errors";
import {
  addQuestion,
  createForm,
  publishForm,
  updateForm,
} from "@/app/services/form.service";
import { AIFormCommand, AIFormRequest } from "@/app/types/ai";
import {
  FormSettings,
  ResponseRestriction,
} from "@/app/types/form";

const SYSTEM_PROMPT = `You convert natural-language form-building requests into exactly one JSON command.

Return valid JSON only.
Do not use markdown.
Do not include explanations.

Allowed responseRestriction values:
- "allow_multiple"
- "one_per_email"

Never return:
- "allow_multiple|one_per_email"
- "allow_repeated"
- "single_response"
- any other responseRestriction value

Supported commands:

1. Create a complete form:

{
  "intent": "create_form",
  "form": {
    "title": "Customer Feedback",
    "description": "Share your feedback",
    "settings": {
      "collectEmail": true,
      "responseRestriction": "allow_multiple"
    },
    "questions": [
      {
        "title": "What is your name?",
        "description": "",
        "type": "short_text",
        "required": true,
        "options": []
      }
    ]
  }
}

2. Add one field to an existing form:

{
  "intent": "add_question",
  "formId": "optional-context-id",
  "question": {
    "title": "What is your email?",
    "description": "",
    "type": "short_text",
    "required": true,
    "options": []
  }
}

3. Update an existing form:

{
  "intent": "update_form",
  "formId": "optional-context-id",
  "changes": {
    "title": "Updated title",
    "description": "Updated description",
    "settings": {
      "collectEmail": true,
      "responseRestriction": "one_per_email"
    }
  }
}

4. Publish an existing form:

{
  "intent": "publish_form",
  "formId": "optional-context-id"
}

Question types:
- "short_text"
- "paragraph"
- "multiple_choice"
- "checkbox"
- "dropdown"

Rules:
- Choice questions must contain at least one option.
- Short-text and paragraph questions must use an empty options array.
- When only one response per email is requested, use:
  "collectEmail": true
  "responseRestriction": "one_per_email"
- When repeated responses are allowed, use:
  "responseRestriction": "allow_multiple"
- Use the supplied formId when the user refers to an existing form.
- Never invent usernames or database IDs.`;

function stripCodeFence(content: string) {
  return content
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();
}

function parseJsonCommand(content: string): AIFormCommand {
  const cleaned = stripCodeFence(content);
  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");

  if (firstBrace < 0 || lastBrace < firstBrace) {
    throw new AppError("The AI did not return a valid command.", 502, "AI_INVALID_OUTPUT");
  }

  try {
    return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1)) as AIFormCommand;
  } catch {
    throw new AppError("The AI returned invalid JSON.", 502, "AI_INVALID_OUTPUT");
  }
}

async function promptToCommand(prompt: string, formId?: string) {
  const baseUrl = process.env.AI_BASE_URL?.replace(/\/$/, "");
  const apiKey = process.env.AI_API_KEY;
  const model = process.env.AI_MODEL;

  if (!baseUrl || !apiKey || !model) {
    throw new AppError(
      "The AI layer is not configured. Add AI_BASE_URL, AI_API_KEY, and AI_MODEL.",
      503,
      "AI_NOT_CONFIGURED"
    );
  }

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.1,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: JSON.stringify({ prompt, formId: formId ?? null }),
        },
      ],
    }),
  });

  if (!response.ok) {
    const details = await response.text();
    console.error("AI provider error:", details);
    throw new AppError("The AI provider request failed.", 502, "AI_PROVIDER_ERROR");
  }

  const payload = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = payload.choices?.[0]?.message?.content;

  if (!content) {
    throw new AppError("The AI provider returned an empty result.", 502, "AI_EMPTY_OUTPUT");
  }

  return parseJsonCommand(content);
}

const RESPONSE_RESTRICTION_ALIASES: Record<
  string,
  ResponseRestriction
> = {
  allow_multiple: "allow_multiple",
  allow_repeated: "allow_multiple",
  allow_repeat: "allow_multiple",
  repeated: "allow_multiple",
  multiple: "allow_multiple",
  multiple_responses: "allow_multiple",
  allow_multiple_responses: "allow_multiple",

  one_per_email: "one_per_email",
  one_response_per_email: "one_per_email",
  single_response_per_email: "one_per_email",
  disallow_repeated: "one_per_email",
  prevent_duplicates: "one_per_email",
};

function normalizeAIResponseRestriction(
  value: unknown
): ResponseRestriction | undefined {
  if (
    value === undefined ||
    value === null ||
    value === ""
  ) {
    return undefined;
  }

  if (typeof value !== "string") {
    throw new AppError(
      "The AI returned an invalid response restriction.",
      502,
      "AI_INVALID_OUTPUT"
    );
  }

  const normalizedKey = value
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");

  const normalized =
    RESPONSE_RESTRICTION_ALIASES[
      normalizedKey
    ];

  if (!normalized) {
    throw new AppError(
      `The AI returned an unsupported response restriction: "${value}".`,
      502,
      "AI_INVALID_OUTPUT"
    );
  }

  return normalized;
}

function normalizeAISettings(
  settings:
    | Partial<FormSettings>
    | undefined
): Partial<FormSettings> | undefined {
  if (!settings) {
    return undefined;
  }

  const responseRestriction =
    normalizeAIResponseRestriction(
      (
        settings as {
          responseRestriction?: unknown;
        }
      ).responseRestriction
    );

  const collectEmail =
    responseRestriction === "one_per_email"
      ? true
      : typeof settings.collectEmail ===
          "boolean"
        ? settings.collectEmail
        : undefined;

  return {
    ...(collectEmail !== undefined
      ? { collectEmail }
      : {}),
    ...(responseRestriction
      ? { responseRestriction }
      : {}),
  };
}

function validateCommand(
  command: AIFormCommand
): AIFormCommand {
  if (
    !command ||
    typeof command !== "object" ||
    typeof command.intent !== "string"
  ) {
    throw new AppError(
      "The AI returned an invalid command.",
      502,
      "AI_INVALID_OUTPUT"
    );
  }

  if (command.intent === "create_form") {
    if (
      !command.form ||
      typeof command.form !== "object"
    ) {
      throw new AppError(
        "The AI create command is missing form data.",
        502,
        "AI_INVALID_OUTPUT"
      );
    }

    return {
      ...command,
      form: {
        ...command.form,
        settings: normalizeAISettings(
          command.form.settings
        ),
      },
    };
  }

  if (command.intent === "add_question") {
    if (
      !command.question ||
      typeof command.question !== "object"
    ) {
      throw new AppError(
        "The AI add-question command is incomplete.",
        502,
        "AI_INVALID_OUTPUT"
      );
    }

    return command;
  }

  if (command.intent === "update_form") {
    if (
      !command.changes ||
      typeof command.changes !== "object"
    ) {
      throw new AppError(
        "The AI update command is incomplete.",
        502,
        "AI_INVALID_OUTPUT"
      );
    }

    return {
      ...command,
      changes: {
        ...command.changes,
        settings: normalizeAISettings(
          command.changes.settings
        ),
      },
    };
  }

  if (
    command.intent === "publish_form"
  ) {
    return command;
  }

  throw new AppError(
    "The AI returned an unsupported command.",
    502,
    "AI_INVALID_OUTPUT"
  );
}

function commandFormId(command: AIFormCommand, request: AIFormRequest) {
  return "formId" in command && command.formId ? command.formId : request.formId;
}

export async function executeAIFormRequest(request: AIFormRequest) {
  if (!request.createdBy?.trim()) {
    throw new AppError("Creator username is required.", 400, "USERNAME_REQUIRED");
  }

  const rawCommand = request.command ??
    (request.prompt?.trim()
      ? await promptToCommand(request.prompt.trim(), request.formId)
      : null);

  if (!rawCommand) {
    throw new AppError("Provide either a prompt or a structured command.", 400, "AI_INPUT_REQUIRED");
  }

  const command = validateCommand(rawCommand);

  switch (command.intent) {
    case "create_form": {
      const form = await createForm({
        ...command.form,
        createdBy: request.createdBy,
        sourceApp: request.sourceApp ?? "ai-form-builder",
        externalUserId: request.externalUserId,
        status: "draft",
      });
      return { intent: command.intent, form };
    }

    case "add_question": {
      const formId = commandFormId(command, request);
      if (!formId) {
        throw new AppError("A form ID is required to add a question.", 400, "FORM_ID_REQUIRED");
      }
      const result = await addQuestion(formId, request.createdBy, command.question);
      return { intent: command.intent, ...result };
    }

    case "update_form": {
      const formId = commandFormId(command, request);
      if (!formId) {
        throw new AppError("A form ID is required to update a form.", 400, "FORM_ID_REQUIRED");
      }
      const form = await updateForm(formId, {
        createdBy: request.createdBy,
        ...command.changes,
      });
      return { intent: command.intent, form };
    }

    case "publish_form": {
      const formId = commandFormId(command, request);
      if (!formId) {
        throw new AppError("A form ID is required to publish a form.", 400, "FORM_ID_REQUIRED");
      }
      const form = await publishForm(formId, request.createdBy);
      return { intent: command.intent, form };
    }

    default:
      throw new AppError("Unsupported AI command.", 400, "AI_UNSUPPORTED_COMMAND");
  }
}
