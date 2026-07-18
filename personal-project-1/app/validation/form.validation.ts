import { randomUUID } from "node:crypto";
import { AppError } from "@/app/lib/errors";
import { usernameKey } from "@/app/lib/text";
import {
  CreateFormInput,
  FormQuestion,
  FormSettings,
  FormStatus,
  QUESTION_TYPES,
  QuestionInput,
  UpdateFormInput,
} from "@/app/types/form";

const OPTION_TYPES = new Set(["multiple_choice", "checkbox", "dropdown"]);

function requiredText(value: unknown, label: string, maxLength = 200) {
  if (typeof value !== "string" || !value.trim()) {
    throw new AppError(`${label} is required.`, 400, "INVALID_INPUT");
  }

  const result = value.trim();
  if (result.length > maxLength) {
    throw new AppError(
      `${label} cannot exceed ${maxLength} characters.`,
      400,
      "INVALID_INPUT"
    );
  }

  return result;
}

function optionalText(value: unknown, maxLength: number) {
  if (value === undefined || value === null) {
    return "";
  }

  if (typeof value !== "string") {
    throw new AppError("Text fields must be strings.", 400, "INVALID_INPUT");
  }

  const result = value.trim();
  if (result.length > maxLength) {
    throw new AppError(
      `Text cannot exceed ${maxLength} characters.`,
      400,
      "INVALID_INPUT"
    );
  }

  return result;
}

export function normalizeSettings(
  input?: Partial<FormSettings>,
  current?: FormSettings
): FormSettings {
  const responseRestriction =
    input?.responseRestriction ?? current?.responseRestriction ?? "allow_multiple";

  if (!(["allow_multiple", "one_per_email"] as const).includes(responseRestriction)) {
    throw new AppError("Invalid response restriction.", 400, "INVALID_INPUT");
  }

  const collectEmail =
    responseRestriction === "one_per_email"
      ? true
      : input?.collectEmail ?? current?.collectEmail ?? true;

  return {
    collectEmail: Boolean(collectEmail),
    responseRestriction,
  };
}

export function normalizeQuestion(
  input: QuestionInput,
  order: number
): FormQuestion {
  if (!input || typeof input !== "object") {
    throw new AppError("Each question must be an object.", 400, "INVALID_INPUT");
  }

  if (!QUESTION_TYPES.includes(input.type)) {
    throw new AppError("Invalid question type.", 400, "INVALID_INPUT");
  }

  const options = OPTION_TYPES.has(input.type)
    ? (input.options ?? [])
        .filter((option): option is string => typeof option === "string")
        .map((option) => option.trim())
        .filter(Boolean)
    : [];

  if (OPTION_TYPES.has(input.type) && options.length === 0) {
    throw new AppError(
      "Choice questions require at least one option.",
      400,
      "INVALID_INPUT"
    );
  }

  return {
    id: typeof input.id === "string" && input.id.trim() ? input.id.trim() : randomUUID(),
    title: requiredText(input.title, "Question title", 500),
    description: optionalText(input.description, 1000),
    type: input.type,
    required: Boolean(input.required),
    options,
    order,
  };
}

export function normalizeCreateFormInput(input: CreateFormInput) {
  if (!input || typeof input !== "object") {
    throw new AppError("Form payload is required.", 400, "INVALID_INPUT");
  }

  const createdBy = requiredText(input.createdBy, "Creator username", 100);
  const status: FormStatus = input.status ?? "draft";

  if (!(["draft", "published"] as const).includes(status)) {
    throw new AppError("Invalid form status.", 400, "INVALID_INPUT");
  }

  return {
    title: requiredText(input.title, "Form title", 200),
    description: optionalText(input.description, 3000),
    createdBy,
    createdByKey: usernameKey(createdBy),
    sourceApp: optionalText(input.sourceApp, 100) || "form-studio",
    externalUserId: optionalText(input.externalUserId, 200),
    status,
    settings: normalizeSettings(input.settings),
    questions: (input.questions ?? []).map((question, index) =>
      normalizeQuestion(question, index)
    ),
  };
}

export function normalizeUpdateFormInput(
  input: UpdateFormInput,
  currentSettings: FormSettings
) {
  if (!input || typeof input !== "object") {
    throw new AppError("Update payload is required.", 400, "INVALID_INPUT");
  }

  requiredText(input.createdBy, "Creator username", 100);

  const update: {
    title?: string;
    description?: string;
    status?: FormStatus;
    settings?: FormSettings;
    questions?: FormQuestion[];
  } = {};

  if (Object.prototype.hasOwnProperty.call(input, "title")) {
    update.title = requiredText(input.title, "Form title", 200);
  }

  if (Object.prototype.hasOwnProperty.call(input, "description")) {
    update.description = optionalText(input.description, 3000);
  }

  if (Object.prototype.hasOwnProperty.call(input, "status")) {
    if (!input.status || !(["draft", "published"] as const).includes(input.status)) {
      throw new AppError("Invalid form status.", 400, "INVALID_INPUT");
    }
    update.status = input.status;
  }

  if (Object.prototype.hasOwnProperty.call(input, "settings")) {
    update.settings = normalizeSettings(input.settings, currentSettings);
  }

  if (Object.prototype.hasOwnProperty.call(input, "questions")) {
    update.questions = (input.questions ?? []).map((question, index) =>
      normalizeQuestion(question, index)
    );
  }

  return update;
}
