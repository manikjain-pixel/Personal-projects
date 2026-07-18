import { randomUUID } from "node:crypto";
import { AppError, isMongoDuplicateKeyError } from "@/app/lib/errors";
import { connectToDatabase } from "@/app/lib/mongodb";
import { normalizeEmail } from "@/app/lib/text";
import { findOwnedFormLean, isValidObjectId } from "@/app/repositories/form.repository";
import {
  createResponseDocument,
  listResponsesByForm,
} from "@/app/repositories/response.repository";
import { getPublishedForm } from "@/app/services/form.service";
import { SubmitFormResponseInput } from "@/app/types/form";
import { normalizeSubmission } from "@/app/validation/response.validation";
import { usernameKey } from "@/app/lib/text";

export async function submitResponse(
  formId: string,
  input: SubmitFormResponseInput
) {
  const form = await getPublishedForm(formId);
  const settings = {
    collectEmail: form.settings.collectEmail,
    responseRestriction: form.settings.responseRestriction,
  };
  const normalized = normalizeSubmission(input, settings, form.questions);

  const responseKey =
    settings.responseRestriction === "one_per_email"
      ? normalizeEmail(normalized.respondentEmail)
      : randomUUID();

  try {
    const response = await createResponseDocument({
      formId: form._id,
      respondentEmail: normalized.respondentEmail,
      responseKey,
      answers: normalized.answers,
      submittedAt: new Date(),
    });

    return response;
  } catch (error) {
    if (isMongoDuplicateKeyError(error)) {
      throw new AppError(
        "A response has already been submitted with this email.",
        409,
        "DUPLICATE_RESPONSE"
      );
    }
    throw error;
  }
}

export async function listResponses(formId: string, createdBy: string) {
  await connectToDatabase();

  if (!isValidObjectId(formId)) {
    throw new AppError("Invalid form ID.", 400, "INVALID_FORM_ID");
  }

  const form = await findOwnedFormLean(formId, usernameKey(createdBy));
  if (!form) {
    throw new AppError("Form not found.", 404, "FORM_NOT_FOUND");
  }

  const responses = await listResponsesByForm(formId);
  return { form, responses };
}
