import { AppError } from "@/app/lib/errors";
import { connectToDatabase } from "@/app/lib/mongodb";
import { usernameKey } from "@/app/lib/text";
import {
  createFormDocument,
  deleteOwnedForm,
  findOwnedFormDocument,
  findOwnedFormLean,
  findPublishedFormLean,
  isValidObjectId,
  listFormSummaries,
} from "@/app/repositories/form.repository";
import { deleteResponsesByForm } from "@/app/repositories/response.repository";
import {
  CreateFormInput,
  QuestionInput,
  UpdateFormInput,
} from "@/app/types/form";
import {
  normalizeCreateFormInput,
  normalizeQuestion,
  normalizeUpdateFormInput,
} from "@/app/validation/form.validation";

function assertFormId(formId: string) {
  if (!isValidObjectId(formId)) {
    throw new AppError("Invalid form ID.", 400, "INVALID_FORM_ID");
  }
}

export async function createForm(input: CreateFormInput) {
  await connectToDatabase();
  const normalized = normalizeCreateFormInput(input);
  return createFormDocument(normalized);
}

export async function listForms(createdBy: string) {
  await connectToDatabase();

  if (!createdBy.trim()) {
    throw new AppError("Creator username is required.", 400, "USERNAME_REQUIRED");
  }

  return listFormSummaries(usernameKey(createdBy));
}

export async function getOwnedForm(formId: string, createdBy: string) {
  await connectToDatabase();
  assertFormId(formId);

  const form = await findOwnedFormLean(formId, usernameKey(createdBy));
  if (!form) {
    throw new AppError("Form not found.", 404, "FORM_NOT_FOUND");
  }

  return form;
}

export async function getPublishedForm(formId: string) {
  await connectToDatabase();
  assertFormId(formId);

  const form = await findPublishedFormLean(formId);
  if (!form) {
    throw new AppError("Published form not found.", 404, "FORM_NOT_FOUND");
  }

  return form;
}

export async function updateForm(formId: string, input: UpdateFormInput) {
  await connectToDatabase();
  assertFormId(formId);

  const form = await findOwnedFormDocument(formId, usernameKey(input.createdBy));
  if (!form) {
    throw new AppError("Form not found.", 404, "FORM_NOT_FOUND");
  }

  const currentSettings = {
    collectEmail: form.settings.collectEmail,
    responseRestriction: form.settings.responseRestriction,
  };
  const update = normalizeUpdateFormInput(input, currentSettings);

  if (update.title !== undefined) form.title = update.title;
  if (update.description !== undefined) form.description = update.description;
  if (update.status !== undefined) form.status = update.status;
  if (update.settings !== undefined) form.set("settings", update.settings);
  if (update.questions !== undefined) form.set("questions", update.questions);

  await form.save();
  return form;
}

export async function addQuestion(
  formId: string,
  createdBy: string,
  questionInput: QuestionInput
) {
  await connectToDatabase();
  assertFormId(formId);

  const form = await findOwnedFormDocument(formId, usernameKey(createdBy));
  if (!form) {
    throw new AppError("Form not found.", 404, "FORM_NOT_FOUND");
  }

  const question = normalizeQuestion(questionInput, form.questions.length);
  form.questions.push(question);
  await form.save();

  return { form, question };
}

export async function publishForm(formId: string, createdBy: string) {
  return updateForm(formId, {
    createdBy,
    status: "published",
  });
}

export async function deleteForm(formId: string, createdBy: string) {
  await connectToDatabase();
  assertFormId(formId);

  const deleted = await deleteOwnedForm(formId, usernameKey(createdBy));
  if (!deleted) {
    throw new AppError("Form not found.", 404, "FORM_NOT_FOUND");
  }

  await deleteResponsesByForm(formId);
  return { id: formId };
}
