import { AppError } from "@/app/lib/errors";
import { isValidEmail, normalizeEmail } from "@/app/lib/text";
import {
  FormAnswer,
  FormQuestion,
  FormSettings,
  SubmitFormResponseInput,
} from "@/app/types/form";

function hasValue(value: string | string[]) {
  return Array.isArray(value)
    ? value.some((item) => item.trim().length > 0)
    : value.trim().length > 0;
}

export function normalizeSubmission(
  input: SubmitFormResponseInput,
  settings: FormSettings,
  questions: FormQuestion[]
) {
  if (!input || typeof input !== "object" || !Array.isArray(input.answers)) {
    throw new AppError("Answers are required.", 400, "INVALID_RESPONSE");
  }

  const email = normalizeEmail(input.respondentEmail ?? "");

  if ((settings.collectEmail || settings.responseRestriction === "one_per_email") && !email) {
    throw new AppError("Email is required.", 400, "EMAIL_REQUIRED");
  }

  if (email && !isValidEmail(email)) {
    throw new AppError("Enter a valid email address.", 400, "INVALID_EMAIL");
  }

  const questionMap = new Map(questions.map((question) => [question.id, question]));
  const incomingMap = new Map<string, FormAnswer>();

  for (const answer of input.answers) {
    if (!answer || typeof answer.questionId !== "string") {
      throw new AppError("Invalid answer payload.", 400, "INVALID_RESPONSE");
    }

    if (!questionMap.has(answer.questionId)) {
      throw new AppError("A response contains an unknown question.", 400, "INVALID_RESPONSE");
    }

    if (typeof answer.value !== "string" && !Array.isArray(answer.value)) {
      throw new AppError("Invalid answer value.", 400, "INVALID_RESPONSE");
    }

    incomingMap.set(answer.questionId, answer);
  }

  const normalizedAnswers: FormAnswer[] = [];

  for (const question of questions) {
    const answer = incomingMap.get(question.id);
    const rawValue = answer?.value ?? (question.type === "checkbox" ? [] : "");
    const value = Array.isArray(rawValue)
      ? rawValue.filter((item): item is string => typeof item === "string").map((item) => item.trim())
      : rawValue.trim();

    if (question.required && !hasValue(value)) {
      throw new AppError(
        `“${question.title}” is required.`,
        400,
        "REQUIRED_QUESTION"
      );
    }

    if (
      ["multiple_choice", "dropdown"].includes(question.type) &&
      typeof value === "string" &&
      value &&
      !question.options.includes(value)
    ) {
      throw new AppError("Invalid choice selected.", 400, "INVALID_CHOICE");
    }

    if (question.type === "checkbox") {
      if (!Array.isArray(value) || value.some((item) => !question.options.includes(item))) {
        throw new AppError("Invalid checkbox selection.", 400, "INVALID_CHOICE");
      }
    }

    if (hasValue(value)) {
      normalizedAnswers.push({ questionId: question.id, value });
    }
  }

  return {
    respondentEmail: email,
    answers: normalizedAnswers,
  };
}
